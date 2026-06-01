const mongoose = require("mongoose");
const axios = require("axios");
const dotenv = require("dotenv");
const jwt = require("jsonwebtoken");

dotenv.config();

const connectDB = require("./config/database");
const User = require("./models/user");
const Teacher = require("./models/teacher");

async function run() {
  await connectDB();
  console.log("Connected to DB");

  const studentUser = await User.findOne({ email: "arnabcric07@gmail.com" });
  if (!studentUser) {
    console.error("Student user not found");
    mongoose.connection.close();
    return;
  }

  const token = jwt.sign(
    { id: studentUser._id, role: studentUser.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );

  console.log("Generated Token:", token);

  const teacher = await Teacher.findOne().populate("user");
  // Find Aritra Baksi specifically
  const aritra = await Teacher.findOne({
    _id: new mongoose.Types.ObjectId("6a1445aab9733d6588cf5a27"),
  });

  if (!aritra) {
    console.error("Aritra Baksi not found");
    mongoose.connection.close();
    return;
  }

  console.log("Scheduling appointment with Aritra Baksi ID:", aritra._id);

  try {
    const res = await axios.post(
      "https://eduslot-final.onrender.com/api/appointments",
      {
        teacherId: aritra._id.toString(),
        date: "2026-06-03",
        timeSlot: "10:00-12:00",
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    console.log("SUCCESS Response:", res.data);
  } catch (error) {
    console.error("ERROR Status:", error.response?.status);
    console.error("ERROR Response Data:", error.response?.data);
  }

  mongoose.connection.close();
}

run().catch((err) => {
  console.error("Script error:", err);
  mongoose.connection.close();
});
