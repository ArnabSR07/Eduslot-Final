const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const connectDB = require("./config/database");
const User = require("./models/user");
const Teacher = require("./models/teacher");
const Student = require("./models/student");
const Availability = require("./models/availability");
const Appointment = require("./models/appointment");

async function test() {
  await connectDB();
  console.log("Connected to DB");

  const users = await User.find();
  console.log("\n--- Users ---");
  users.forEach(u => console.log(`${u._id} | ${u.name} | ${u.email} | ${u.role}`));

  const teachers = await Teacher.find().populate("user");
  console.log("\n--- Teachers ---");
  teachers.forEach(t => console.log(`${t._id} | User: ${t.user?._id} | Name: ${t.user?.name} | Subjects: ${t.subjects}`));

  const students = await Student.find().populate("user");
  console.log("\n--- Students ---");
  students.forEach(s => console.log(`${s._id} | User: ${s.user?._id} | Name: ${s.user?.name}`));

  const availabilities = await Availability.find().populate({
    path: "teacher",
    populate: { path: "user" }
  });
  console.log("\n--- Availabilities ---");
  availabilities.forEach(a => console.log(`${a._id} | Teacher Name: ${a.teacher?.user?.name} | Day: ${a.day} | Slots: ${a.slots}`));

  const appointments = await Appointment.find();
  console.log("\n--- Appointments ---");
  appointments.forEach(ap => console.log(`${ap._id} | Student: ${ap.student} | Teacher: ${ap.teacher} | Date: ${ap.date} | Slot: ${ap.timeSlot} | Status: ${ap.status}`));

  mongoose.connection.close();
}

test().catch(err => {
  console.error(err);
  mongoose.connection.close();
});
