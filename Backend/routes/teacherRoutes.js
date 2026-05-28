const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const {getAllTeachers} = require("../controllers/teacherController")
const router = express.Router();

// protected teacher route

router.get("/",authMiddleware,getAllTeachers)

router.get("/dashboard", authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome Teacher",
    user: req.user,
  });
});


module.exports = router;