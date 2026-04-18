const asyncHandler = require("express-async-handler");
const path = require("path");
const fs = require("fs");
const Record = require("../models/Record");

// POST /api/records — multipart/form-data (file + title + category + patient?)
const uploadRecord = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("File is required");
  }

  const { title, category, patient } = req.body;
  if (!title) {
    res.status(400);
    throw new Error("Title is required");
  }

  // Patients upload for themselves; doctors/admins may upload for a specified patient.
  let patientId = req.user._id;
  if (req.user.role !== "patient") {
    if (!patient) {
      res.status(400);
      throw new Error("Patient id is required when uploading as doctor/admin");
    }
    patientId = patient;
  }

  const fileUrl = `/uploads/${req.file.filename}`;

  const record = await Record.create({
    patient: patientId,
    uploadedBy: req.user._id,
    title: title.trim(),
    fileUrl,
    fileName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    category: category || "Other",
  });

  res.status(201).json(record);
});

// GET /api/records/:patientId — list records for a patient
const getPatientRecords = asyncHandler(async (req, res) => {
  const { patientId } = req.params;

  // Patients can only read their own
  if (
    req.user.role === "patient" &&
    String(req.user._id) !== String(patientId)
  ) {
    res.status(403);
    throw new Error("Forbidden");
  }

  const records = await Record.find({ patient: patientId })
    .populate("uploadedBy", "name role")
    .sort({ createdAt: -1 });
  res.json(records);
});

// DELETE /api/records/:id
const deleteRecord = asyncHandler(async (req, res) => {
  const record = await Record.findById(req.params.id);
  if (!record) {
    res.status(404);
    throw new Error("Record not found");
  }

  const isOwner = String(record.patient) === String(req.user._id);
  const isUploader = String(record.uploadedBy) === String(req.user._id);
  if (req.user.role !== "admin" && !isOwner && !isUploader) {
    res.status(403);
    throw new Error("Forbidden");
  }

  // Remove file from disk best-effort
  const absPath = path.join(__dirname, "..", record.fileUrl);
  fs.promises.unlink(absPath).catch(() => {});

  await record.deleteOne();
  res.json({ message: "Record deleted" });
});

module.exports = { uploadRecord, getPatientRecords, deleteRecord };
