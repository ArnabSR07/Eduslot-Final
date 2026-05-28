const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");

const {
  getTeacherAvailability,
  createAvailability,
  getMyAvailability
} = require("../controllers/availabilityController");

// GET TEACHER AVAILABILITY
router.get("/:teacherId", authMiddleware, getTeacherAvailability);

// TEACHERS CAN VIEW THEIR AVAILABILITY

router.get("/my-availability", authMiddleware, getMyAvailability);

// CREATE AVAILABILITY
router.post("/", authMiddleware, createAvailability);

module.exports = router;
