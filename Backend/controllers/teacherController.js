const Teacher = require("../models/teacher");
const getAllTeachers = async (req, res) => {
  try {
    const teachers = await Teacher.find().populate({
      path: "user",
      select: "name email role isActive",
    });

    // filtering inactive users
    const activeTeachers = teachers.filter((teacher) => teacher.user?.isActive);

    res.status(200).json({
      success: true,
      count: activeTeachers.length,
      teachers: activeTeachers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
    getAllTeachers
}
