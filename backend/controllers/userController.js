const asyncHandler = require("express-async-handler");
const path = require("path");
const fs = require("fs");
const User = require("../models/User");
const { parsePagination, shapePage } = require("../utils/paginate");

// GET /api/users (admin only — lists all users with optional role filter)
// Supports ?paginated=true&page=1&limit=10&sort=-createdAt
const getUsers = asyncHandler(async (req, res) => {
  const { role, q, paginated } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
    ];
  }

  if (paginated === "true") {
    const { page, limit, skip, sort } = parsePagination(req.query, {
      sortWhitelist: ["name", "email", "createdAt", "role", "experience", "fee"],
    });
    const [items, total] = await Promise.all([
      User.find(filter).sort(sort).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);
    return res.json(shapePage({ items, total, page, limit }));
  }

  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json(users);
});

// GET /api/users/doctors (public to logged-in users — for patient booking)
const getDoctors = asyncHandler(async (req, res) => {
  const { specialty, q } = req.query;
  const filter = { role: "doctor" };
  if (specialty) filter.specialty = specialty;
  if (q) filter.name = { $regex: q, $options: "i" };
  const doctors = await User.find(filter).sort({ experience: -1 });
  res.json(doctors);
});

// GET /api/users/:id
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  res.json(user);
});

// PUT /api/users/profile (current user updates own profile)
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const updatable = [
    "name",
    "phone",
    "address",
    "age",
    "gender",
    "bloodGroup",
  ];
  // Doctors can update their practice info
  if (user.role === "doctor") {
    updatable.push("specialty", "experience", "fee", "available");
  }

  updatable.forEach((field) => {
    if (req.body[field] !== undefined) user[field] = req.body[field];
  });

  if (req.body.password) user.password = req.body.password;

  const updated = await user.save();
  res.json({
    _id: updated._id,
    name: updated.name,
    email: updated.email,
    role: updated.role,
    avatar: updated.avatar,
    phone: updated.phone,
    specialty: updated.specialty,
    experience: updated.experience,
    fee: updated.fee,
    available: updated.available,
    age: updated.age,
    gender: updated.gender,
    bloodGroup: updated.bloodGroup,
    address: updated.address,
  });
});

// POST /api/users (admin only — creates doctor/patient accounts)
// Accepts optional specialty, experience, fee for doctors so the admin can set them upfront.
const createUserByAdmin = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    role,
    specialty,
    experience,
    fee,
  } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email and password are required");
  }
  if (!["doctor", "patient"].includes(role)) {
    res.status(400);
    throw new Error("Role must be 'doctor' or 'patient'");
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    res.status(409);
    throw new Error("An account with this email already exists");
  }

  const doc = {
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
    role,
  };
  if (role === "doctor") {
    if (specialty !== undefined) doc.specialty = specialty;
    if (experience !== undefined) doc.experience = Number(experience) || 0;
    if (fee !== undefined) doc.fee = Number(fee) || 0;
  }

  const user = await User.create(doc);
  const { password: _p, ...safe } = user.toObject();
  res.status(201).json(safe);
});

// DELETE /api/users/:id (admin only)
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  await user.deleteOne();
  res.json({ message: "User removed" });
});

function unlinkAvatarIfLocal(avatar) {
  if (!avatar || !avatar.startsWith("/uploads/avatars/")) return;
  const abs = path.join(__dirname, "..", avatar);
  fs.promises.unlink(abs).catch(() => {});
}

// POST /api/users/avatar (current user uploads own avatar, multipart/form-data, field: "avatar")
const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("Image file is required");
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  unlinkAvatarIfLocal(user.avatar);
  user.avatar = `/uploads/avatars/${req.file.filename}`;
  await user.save();

  res.json({
    _id: user._id,
    avatar: user.avatar,
  });
});

// DELETE /api/users/avatar (remove current user's avatar)
const removeAvatar = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  unlinkAvatarIfLocal(user.avatar);
  user.avatar = "";
  await user.save();

  res.json({
    _id: user._id,
    avatar: "",
  });
});

module.exports = {
  getUsers,
  getDoctors,
  getUserById,
  updateProfile,
  deleteUser,
  uploadAvatar,
  removeAvatar,
  createUserByAdmin,
};
