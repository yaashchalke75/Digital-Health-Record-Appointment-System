const asyncHandler = require("express-async-handler");
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const { parsePagination, shapePage } = require("../utils/paginate");

// POST /api/appointments — patient creates
const createAppointment = asyncHandler(async (req, res) => {
  const { doctor, date, time, reason } = req.body;

  if (!doctor || !date || !time || !reason) {
    res.status(400);
    throw new Error("Doctor, date, time and reason are required");
  }

  if (req.user.role !== "patient") {
    res.status(403);
    throw new Error("Only patients can book appointments");
  }

  const doc = await User.findOne({ _id: doctor, role: "doctor" });
  if (!doc) {
    res.status(404);
    throw new Error("Doctor not found");
  }

  // Prevent double-booking the same doctor/date/time
  const clash = await Appointment.findOne({
    doctor,
    date,
    time,
    status: { $nin: ["cancelled", "rejected"] },
  });
  if (clash) {
    res.status(409);
    throw new Error("This slot was just taken — please pick another.");
  }

  const appt = await Appointment.create({
    patient: req.user._id,
    doctor,
    date,
    time,
    reason: reason.trim(),
  });

  const populated = await appt.populate([
    { path: "patient", select: "name email avatar" },
    { path: "doctor", select: "name specialty avatar" },
  ]);
  res.status(201).json(populated);
});

// GET /api/appointments — scoped by role
// admin: all; doctor: own; patient: own
// Supports ?paginated=true&page=1&limit=10&sort=-createdAt
const getAppointments = asyncHandler(async (req, res) => {
  const { status, paginated } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (req.user.role === "doctor") filter.doctor = req.user._id;
  if (req.user.role === "patient") filter.patient = req.user._id;

  if (paginated === "true") {
    const { page, limit, skip, sort } = parsePagination(req.query, {
      sortWhitelist: ["date", "time", "status", "createdAt"],
    });
    const [items, total] = await Promise.all([
      Appointment.find(filter)
        .populate("patient", "name email avatar age gender bloodGroup")
        .populate("doctor", "name specialty avatar fee")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Appointment.countDocuments(filter),
    ]);
    return res.json(shapePage({ items, total, page, limit }));
  }

  const list = await Appointment.find(filter)
    .populate("patient", "name email avatar age gender bloodGroup")
    .populate("doctor", "name specialty avatar fee")
    .sort({ createdAt: -1 });
  res.json(list);
});

// GET /api/appointments/:id
const getAppointmentById = asyncHandler(async (req, res) => {
  const appt = await Appointment.findById(req.params.id)
    .populate("patient", "name email avatar")
    .populate("doctor", "name specialty avatar");
  if (!appt) {
    res.status(404);
    throw new Error("Appointment not found");
  }

  const { role, _id } = req.user;
  const ownsPatient = String(appt.patient._id) === String(_id);
  const ownsDoctor = String(appt.doctor._id) === String(_id);
  if (role !== "admin" && !ownsPatient && !ownsDoctor) {
    res.status(403);
    throw new Error("Forbidden");
  }

  res.json(appt);
});

// PUT /api/appointments/:id — approve/reject/complete/cancel
const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status, notes } = req.body;
  const allowed = ["pending", "approved", "rejected", "completed", "cancelled"];
  if (!allowed.includes(status)) {
    res.status(400);
    throw new Error(`Status must be one of: ${allowed.join(", ")}`);
  }

  const appt = await Appointment.findById(req.params.id);
  if (!appt) {
    res.status(404);
    throw new Error("Appointment not found");
  }

  const { role, _id } = req.user;
  const ownsDoctor = String(appt.doctor) === String(_id);
  const ownsPatient = String(appt.patient) === String(_id);

  // Doctors: approve/reject/complete their own
  // Patients: cancel their own (only if pending/approved)
  // Admin: anything
  if (role === "doctor" && !ownsDoctor) {
    res.status(403);
    throw new Error("Not your appointment");
  }
  if (role === "patient") {
    if (!ownsPatient || status !== "cancelled") {
      res.status(403);
      throw new Error("Patients can only cancel their own appointments");
    }
  }

  appt.status = status;
  if (notes !== undefined) appt.notes = notes;
  await appt.save();

  const populated = await appt.populate([
    { path: "patient", select: "name email avatar" },
    { path: "doctor", select: "name specialty avatar" },
  ]);
  res.json(populated);
});

// DELETE /api/appointments/:id (admin only)
const deleteAppointment = asyncHandler(async (req, res) => {
  const appt = await Appointment.findById(req.params.id);
  if (!appt) {
    res.status(404);
    throw new Error("Appointment not found");
  }
  await appt.deleteOne();
  res.json({ message: "Appointment removed" });
});

module.exports = {
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  deleteAppointment,
};
