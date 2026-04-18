const express = require("express");
const {
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  deleteAppointment,
} = require("../controllers/appointmentController");
const { protect, requireRole } = require("../middleware/auth");

const router = express.Router();

router.route("/")
  .get(protect, getAppointments)
  .post(protect, createAppointment);

router.route("/:id")
  .get(protect, getAppointmentById)
  .put(protect, updateAppointmentStatus)
  .delete(protect, requireRole("admin"), deleteAppointment);

module.exports = router;
