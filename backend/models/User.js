const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email"],
    },
    password: { type: String, required: true, minlength: 6, select: false },
    role: {
      type: String,
      enum: ["admin", "doctor", "patient"],
      default: "patient",
    },
    phone: { type: String, default: "" },
    avatar: { type: String, default: "" },

    // Doctor-only fields
    specialty: { type: String, default: "" },
    experience: { type: Number, default: 0 },
    fee: { type: Number, default: 0 },
    available: { type: Boolean, default: true },

    // Patient-only fields
    age: { type: Number, default: null },
    gender: { type: String, enum: ["", "Male", "Female", "Other"], default: "" },
    bloodGroup: { type: String, default: "" },
    address: { type: String, default: "" },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model("User", userSchema);
