const asyncHandler = require("express-async-handler");
const Prescription = require("../models/Prescription");

// POST /api/prescriptions — doctor creates
const createPrescription = asyncHandler(async (req, res) => {
  if (req.user.role !== "doctor" && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Only doctors can issue prescriptions");
  }

  const { patient, diagnosis, medicines, notes, appointment } = req.body;

  if (!patient || !diagnosis) {
    res.status(400);
    throw new Error("Patient and diagnosis are required");
  }

  const rx = await Prescription.create({
    patient,
    doctor: req.user._id,
    appointment: appointment || null,
    diagnosis: diagnosis.trim(),
    medicines: Array.isArray(medicines) ? medicines : [],
    notes: notes || "",
  });

  const populated = await rx.populate([
    { path: "patient", select: "name email avatar" },
    { path: "doctor", select: "name specialty avatar" },
  ]);
  res.status(201).json(populated);
});

// GET /api/prescriptions/:patientId
const getPatientPrescriptions = asyncHandler(async (req, res) => {
  const { patientId } = req.params;

  if (
    req.user.role === "patient" &&
    String(req.user._id) !== String(patientId)
  ) {
    res.status(403);
    throw new Error("Forbidden");
  }

  const list = await Prescription.find({ patient: patientId })
    .populate("doctor", "name specialty avatar")
    .sort({ createdAt: -1 });
  res.json(list);
});

// GET /api/prescriptions — current user (doctor: issued; patient: received; admin: all)
const getMyPrescriptions = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === "doctor") filter.doctor = req.user._id;
  if (req.user.role === "patient") filter.patient = req.user._id;

  const list = await Prescription.find(filter)
    .populate("patient", "name email avatar")
    .populate("doctor", "name specialty avatar")
    .sort({ createdAt: -1 });
  res.json(list);
});

// DELETE /api/prescriptions/:id
const deletePrescription = asyncHandler(async (req, res) => {
  const rx = await Prescription.findById(req.params.id);
  if (!rx) {
    res.status(404);
    throw new Error("Prescription not found");
  }
  const isDoctor = String(rx.doctor) === String(req.user._id);
  if (req.user.role !== "admin" && !isDoctor) {
    res.status(403);
    throw new Error("Forbidden");
  }
  await rx.deleteOne();
  res.json({ message: "Prescription deleted" });
});

module.exports = {
  createPrescription,
  getPatientPrescriptions,
  getMyPrescriptions,
  deletePrescription,
};
