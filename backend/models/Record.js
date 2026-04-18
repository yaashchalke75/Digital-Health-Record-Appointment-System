const mongoose = require("mongoose");

const recordSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true, trim: true },
    fileUrl: { type: String, required: true },
    fileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, default: 0 }, // bytes
    category: {
      type: String,
      enum: ["Lab", "Scan", "Prescription", "Report", "Other"],
      default: "Other",
    },
  },
  { timestamps: true }
);

recordSchema.index({ patient: 1, createdAt: -1 });

module.exports = mongoose.model("Record", recordSchema);
