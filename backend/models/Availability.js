const mongoose = require("mongoose");

// One document per doctor.
// weeklySlots: per weekday (0=Sun ... 6=Sat), an array of time strings ("10:30 AM").
const availabilitySchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    weeklySlots: {
      type: Map,
      of: [String],
      default: () => new Map([
        ["0", []],
        ["1", []],
        ["2", []],
        ["3", []],
        ["4", []],
        ["5", []],
        ["6", []],
      ]),
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Availability", availabilitySchema);
