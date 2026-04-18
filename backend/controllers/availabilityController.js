const asyncHandler = require("express-async-handler");
const Availability = require("../models/Availability");
const Appointment = require("../models/Appointment");
const User = require("../models/User");

const EMPTY_WEEK = {
  0: [],
  1: [],
  2: [],
  3: [],
  4: [],
  5: [],
  6: [],
};

function toPlainWeek(mapOrObj) {
  if (!mapOrObj) return { ...EMPTY_WEEK };
  if (mapOrObj instanceof Map) {
    const out = { ...EMPTY_WEEK };
    for (const [k, v] of mapOrObj.entries()) out[k] = v || [];
    return out;
  }
  return { ...EMPTY_WEEK, ...mapOrObj };
}

// GET /api/availability/:doctorId — weeklySlots for a doctor (public to logged-in users)
const getAvailability = asyncHandler(async (req, res) => {
  const { doctorId } = req.params;
  const doc = await User.findOne({ _id: doctorId, role: "doctor" });
  if (!doc) {
    res.status(404);
    throw new Error("Doctor not found");
  }
  const avail = await Availability.findOne({ doctor: doctorId });
  res.json({
    doctor: doctorId,
    weeklySlots: toPlainWeek(avail?.weeklySlots),
  });
});

// PUT /api/availability — the current doctor upserts their weeklySlots
const upsertMyAvailability = asyncHandler(async (req, res) => {
  if (req.user.role !== "doctor") {
    res.status(403);
    throw new Error("Only doctors can update availability");
  }
  const { weeklySlots } = req.body;
  if (!weeklySlots || typeof weeklySlots !== "object") {
    res.status(400);
    throw new Error("weeklySlots object is required");
  }

  // Coerce keys to strings and values to string arrays of max 50 entries.
  const cleaned = new Map();
  for (const key of ["0", "1", "2", "3", "4", "5", "6"]) {
    const val = weeklySlots[key] ?? weeklySlots[Number(key)] ?? [];
    cleaned.set(
      key,
      Array.isArray(val)
        ? [...new Set(val.filter((v) => typeof v === "string"))].slice(0, 50)
        : []
    );
  }

  const doc = await Availability.findOneAndUpdate(
    { doctor: req.user._id },
    { doctor: req.user._id, weeklySlots: cleaned },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  res.json({
    doctor: req.user._id,
    weeklySlots: toPlainWeek(doc.weeklySlots),
  });
});

// GET /api/availability/:doctorId/slots?date=YYYY-MM-DD
// Returns the doctor's slots for that date minus those already booked (non-cancelled).
const getSlotsForDate = asyncHandler(async (req, res) => {
  const { doctorId } = req.params;
  const { date } = req.query;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    res.status(400);
    throw new Error("date (YYYY-MM-DD) is required");
  }
  const weekday = new Date(date + "T00:00:00").getDay();

  const [avail, booked] = await Promise.all([
    Availability.findOne({ doctor: doctorId }),
    Appointment.find({
      doctor: doctorId,
      date,
      status: { $nin: ["cancelled", "rejected"] },
    }).select("time"),
  ]);

  const week = toPlainWeek(avail?.weeklySlots);
  const all = week[String(weekday)] || [];
  const bookedTimes = new Set(booked.map((b) => b.time));
  const available = all.filter((t) => !bookedTimes.has(t));

  res.json({ date, weekday, all, booked: [...bookedTimes], available });
});

module.exports = {
  getAvailability,
  upsertMyAvailability,
  getSlotsForDate,
};
