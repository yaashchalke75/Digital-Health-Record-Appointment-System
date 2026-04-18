const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Prescription = require("../models/Prescription");

// GET /api/search?q=foo  — role-scoped global search
// Admin: doctors, patients, appointments, prescriptions
// Doctor: patients (from own appointments), own appointments, own prescriptions
// Patient: doctors, own appointments, own prescriptions
const search = asyncHandler(async (req, res) => {
  const q = (req.query.q || "").trim();
  if (q.length < 2) {
    return res.json({
      doctors: [],
      patients: [],
      appointments: [],
      prescriptions: [],
    });
  }
  const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  const { role, _id } = req.user;

  const tasks = {};

  // Doctors — admin & patient can look them up
  if (role === "admin" || role === "patient") {
    tasks.doctors = User.find({
      role: "doctor",
      $or: [{ name: rx }, { email: rx }, { specialty: rx }],
    })
      .select("name email avatar specialty fee experience available")
      .limit(6);
  }

  // Patients
  if (role === "admin") {
    tasks.patients = User.find({
      role: "patient",
      $or: [{ name: rx }, { email: rx }],
    })
      .select("name email avatar age gender")
      .limit(6);
  } else if (role === "doctor") {
    const myAppts = await Appointment.find({ doctor: _id })
      .distinct("patient");
    tasks.patients = User.find({
      _id: { $in: myAppts },
      $or: [{ name: rx }, { email: rx }],
    })
      .select("name email avatar age gender")
      .limit(6);
  }

  // Appointments (match by reason, status, date prefix)
  const apptFilter = { $or: [{ reason: rx }, { date: rx }, { status: rx }] };
  if (role === "doctor") apptFilter.doctor = _id;
  if (role === "patient") apptFilter.patient = _id;
  tasks.appointments = Appointment.find(apptFilter)
    .populate("patient", "name avatar")
    .populate("doctor", "name specialty avatar")
    .sort({ createdAt: -1 })
    .limit(6);

  // Prescriptions (match by diagnosis)
  const rxFilter = { diagnosis: rx };
  if (role === "doctor") rxFilter.doctor = _id;
  if (role === "patient") rxFilter.patient = _id;
  tasks.prescriptions = Prescription.find(rxFilter)
    .populate("patient", "name avatar")
    .populate("doctor", "name specialty avatar")
    .sort({ createdAt: -1 })
    .limit(6);

  const keys = Object.keys(tasks);
  const values = await Promise.all(keys.map((k) => tasks[k]));
  const out = Object.fromEntries(keys.map((k, i) => [k, values[i]]));

  res.json({
    doctors: out.doctors || [],
    patients: out.patients || [],
    appointments: out.appointments || [],
    prescriptions: out.prescriptions || [],
  });
});

module.exports = { search };
