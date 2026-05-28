require("dotenv").config();

const bcrypt = require("bcrypt");

const connectDB = require("../config/database");

const User = require("../models/user");
const Student = require("../models/student");
const Teacher = require("../models/teacher");
const Availability = require("../models/availability");
const Appointment = require("../models/appointment");
const Chat = require("../models/chat");
const Message = require("../models/message");

const seed = async () => {

  try {

    await connectDB();

    // clearing collections
    await Promise.all([
      User.deleteMany(),
      Student.deleteMany(),
      Teacher.deleteMany(),
      Availability.deleteMany(),
      Appointment.deleteMany(),
      Chat.deleteMany(),
      Message.deleteMany(),
    ]);

    // hashing passwords
    const studentPassword = await bcrypt.hash("student123", 10);

    const teacherPassword = await bcrypt.hash("teacher123", 10);

    // STUDENT USER
    const studentUser = await User.create({
      name: "Test Student",
      email: "student@test.com",
      password: studentPassword,
      role: "student",
    });

    const student = await Student.create({
      user: studentUser._id,
      roll: "22101106015",
    });

    // TEACHER USER
    const teacherUser = await User.create({
      name: "Test Teacher",
      email: "teacher@test.com",
      password: teacherPassword,
      role: "teacher",
    });

    const teacher = await Teacher.create({
      user: teacherUser._id,
      subjects: ["DBMS"],
      department: "IT",
    });

    // AVAILABILITY
    await Availability.create({
      teacher: teacher._id,
      day: "Monday",
      slots: ["10:00 - 10:30"],
    });

    // APPOINTMENT
    const appointment = await Appointment.create({
      student: student._id,
      teacher: teacher._id,
      date: new Date(),
      timeSlot: "10:00 - 10:30",
      status: "approved",
    });

    // CHAT
    const chat = await Chat.create({
      appointment: appointment._id,
      participants: [studentUser._id, teacherUser._id],
    });

    // MESSAGE
    await Message.create({
      chat: chat._id,
      sender: studentUser._id,
      text: "Hello Sir",
    });

    console.log("All collections seeded successfully");

    process.exit(0);

  } catch (error) {

    console.error("Seeding failed:", error);

    process.exit(1);

  }

};

seed();