const Appointment = require("../models/appointment");
const Teacher = require("../models/teacher");
const Student = require("../models/student");
const Availability = require("../models/availability");
const Chat = require("../models/chat");

// CREATE APPOINTMENT
const createAppointment = async (req, res) => {
  try {
    const { teacherId, date, timeSlot } = req.body;
    console.log(req.body); // debugging log
    console.log(req.user); // debugging log

    // check student role
    if (!req.user.role.includes("student")) {
      return res.status(403).json({
        success: false,
        message: "Only students can schedule appointments",
      });
    }

    // find student profile
    const student = await Student.findOne({
      user: req.user._id,
    });
    console.log(student); // debugging log

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    // find teacher
    const teacher = await Teacher.findById(teacherId);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found",
      });
    }

    // check availability
    const availability = await Availability.findOne({
      teacher: teacherId,
      slots: timeSlot,
    });

    if (!availability) {
      return res.status(400).json({
        success: false,
        message: "Selected slot not available",
      });
    }

    // prevent duplicate booking
    const existingAppointment = await Appointment.findOne({
      teacher: teacherId,
      date,
      timeSlot,
      status: {
        $in: ["pending", "approved"],
      },
    });

    if (existingAppointment) {
      return res.status(400).json({
        success: false,
        message: "Slot already booked",
      });
    }

    // create appointment
    const appointment = await Appointment.create({
      student: student._id,

      teacher: teacherId,

      date,

      timeSlot,

      status: "pending",
    });

    res.status(201).json({
      success: true,
      message: "Appointment scheduled successfully",
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//GET STUDENT APPOINTMENTS

const getStudentAppointments = async (req, res) => {
  try {
    const student = await Student.findOne({
      user: req.user._id,
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    const appointments = await Appointment.find({
      student: student._id,
    })

      .populate({
        path: "teacher",
        populate: {
          path: "user",
          select: "name email",
        },
      });

    res.status(200).json({
      success: true,
      appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET TEACHER APPOINTMENTS
const getTeacherAppointments = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({
      user: req.user._id,
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher profile not found",
      });
    }

    const appointments = await Appointment.find({
      teacher: teacher._id,
    }).populate({
      path: "student",
      populate: {
        path: "user",
        select: "name email",
      },
    });

    res.status(200).json({
      success: true,
      appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// APPROVE APPOINTMENT
const approveAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;

    // checking appointment existence
    const appointment = await Appointment.findById(appointmentId)
      .populate("teacher")
      .populate("student");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // checking logged in user
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    // checking if logged in user is teacher
    if (req.user.role !== "teacher") {
      return res.status(403).json({
        success: false,
        message: "Only teachers can approve appointments",
      });
    }

    // finding teacher profile
    const teacherProfile = await Teacher.findOne({
      user: req.user._id,
    });

    if (!teacherProfile) {
      return res.status(404).json({
        success: false,
        message: "Teacher profile not found",
      });
    }

    // checking ownership
    if (appointment.teacher._id.toString() !== teacherProfile._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized for this appointment",
      });
    }

    // checking appointment status
    if (appointment.status === "approved") {
      return res.status(400).json({
        success: false,
        message: "Appointment already approved",
      });
    }

    if (appointment.status === "rejected") {
      return res.status(400).json({
        success: false,
        message: "Rejected appointment cannot be approved",
      });
    }

    // approving appointment
    appointment.status = "approved";

    await appointment.save();

    // Auto-create chat for this appointment
    try {
      const studentUser = appointment.student.user;
      const teacherUser = appointment.teacher.user;

      if (studentUser && teacherUser) {
        // Check if chat already exists
        const existingChat = await Chat.findOne({ appointment: appointment._id });
        if (!existingChat) {
          await Chat.create({
            appointment: appointment._id,
            participants: [studentUser, teacherUser],
          });
          console.log(`Auto-created chat room for approved appointment: ${appointment._id}`);
        }
      }
    } catch (chatError) {
      console.error("Failed to auto-create chat for approved appointment:", chatError.message);
    }

    res.status(200).json({
      success: true,
      message: "Appointment approved successfully",
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// REJECT APPOINTMENT
const rejectAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;

    // checking appointment existence
    const appointment = await Appointment.findById(appointmentId)
      .populate("teacher")
      .populate("student");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // checking logged in user
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    // checking role
    if (req.user.role !== "teacher") {
      return res.status(403).json({
        success: false,
        message: "Only teachers can reject appointments",
      });
    }

    // finding teacher profile
    const teacherProfile = await Teacher.findOne({
      user: req.user._id,
    });

    if (!teacherProfile) {
      return res.status(404).json({
        success: false,
        message: "Teacher profile not found",
      });
    }

    // checking ownership
    if (appointment.teacher._id.toString() !== teacherProfile._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized for this appointment",
      });
    }

    // checking current status
    if (appointment.status === "rejected") {
      return res.status(400).json({
        success: false,
        message: "Appointment already rejected",
      });
    }

    if (appointment.status === "approved") {
      return res.status(400).json({
        success: false,
        message: "Approved appointment cannot be rejected",
      });
    }

    // rejecting appointment
    appointment.status = "rejected";

    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Appointment rejected successfully",
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const completeAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Verify ownership
    const studentProfile = await Student.findOne({ user: req.user._id });
    const teacherProfile = await Teacher.findOne({ user: req.user._id });

    const isStudent = studentProfile && appointment.student.toString() === studentProfile._id.toString();
    const isTeacher = teacherProfile && appointment.teacher.toString() === teacherProfile._id.toString();

    if (!isStudent && !isTeacher) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized for this appointment",
      });
    }

    if (appointment.status === "completed") {
      return res.status(400).json({
        success: false,
        message: "Appointment is already completed",
      });
    }

    if (appointment.status !== "approved") {
      return res.status(400).json({
        success: false,
        message: "Only approved appointments can be marked as completed",
      });
    }

    appointment.status = "completed";
    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Appointment marked as completed successfully",
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createAppointment,
  approveAppointment,
  rejectAppointment,
  getTeacherAppointments,
  getStudentAppointments,
  completeAppointment,
};
