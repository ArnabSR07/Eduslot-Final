const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");

const {
  createAppointment,
  approveAppointment,
  rejectAppointment,
  getTeacherAppointments,
  getStudentAppointments,
} = require(
  "../controllers/appointmentController"
);

// CREATE APPOINTMENT
router.post(
  "/",
  authMiddleware,
  createAppointment
);

// GET STUDENT APPOINTMENTS
router.get(
  "/student",
  authMiddleware,
  getStudentAppointments
);

// GET TEACHER APPOINTMENTS
router.get(
  "/teacher",
  authMiddleware,
  getTeacherAppointments
);

// APPROVE APPOINTMENT
router.put(
  "/approve/:appointmentId",
  authMiddleware,
  approveAppointment
);

// REJECT APPOINTMENT
router.put(
  "/reject/:appointmentId",
  authMiddleware,
  rejectAppointment
);

module.exports = router;