const Availability = require("../models/availability");

const Teacher = require("../models/teacher");

//TEACHERS CAN CHECK THEIR OWN AVAILABILITY

const getMyAvailability = async (req, res) => {
  try {
    // find teacher profile
    const teacher = await Teacher.findOne({
      user: req.user._id,
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher profile not found",
      });
    }

    // fetch availability
    const availability = await Availability.find({
      teacher: teacher._id,
    });

    res.status(200).json({
      success: true,
      availability,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET TEACHER AVAILABILITY FOR STUDENT
const getTeacherAvailability = async (req, res) => {
  try {
    const { teacherId } = req.params;

    const availability = await Availability.find({
      teacher: teacherId,
    });

    res.status(200).json({
      success: true,
      availability,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE AVAILABILITY
const createAvailability = async (req, res) => {
  try {
    const { day, slots } = req.body;

    // role check
    if (req.user.role !== "teacher") {
      return res.status(403).json({
        success: false,
        message: "Only teachers can create availability",
      });
    }

    // teacher profile
    const teacher = await Teacher.findOne({
      user: req.user._id,
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher profile not found",
      });
    }

    // check existing availability
    let availability = await Availability.findOne({
      teacher: teacher._id,
      day,
    });

    // IF EXISTS -> append slots
    if (availability) {
      // remove duplicates
      const mergedSlots = [...new Set([...availability.slots, ...slots])];

      availability.slots = mergedSlots;

      await availability.save();

      return res.status(200).json({
        success: true,
        message: "Availability updated successfully",
        availability,
      });
    }

    // CREATE NEW
    availability = await Availability.create({
      teacher: teacher._id,
      day,
      slots,
    });

    res.status(201).json({
      success: true,
      message: "Availability created successfully",
      availability,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getTeacherAvailability,
  createAvailability,
  getMyAvailability,
};
