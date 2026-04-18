const express = require("express");
const {
  getUsers,
  getDoctors,
  getUserById,
  updateProfile,
  deleteUser,
  uploadAvatar,
  removeAvatar,
  createUserByAdmin,
} = require("../controllers/userController");
const { protect, requireRole } = require("../middleware/auth");
const avatarUpload = require("../middleware/avatarUpload");

const router = express.Router();

router.get("/doctors", protect, getDoctors);
router.put("/profile", protect, updateProfile);

// Avatar endpoints
router.post("/avatar", protect, avatarUpload.single("avatar"), uploadAvatar);
router.delete("/avatar", protect, removeAvatar);

router.get("/", protect, requireRole("admin"), getUsers);
router.post("/", protect, requireRole("admin"), createUserByAdmin);
router.get("/:id", protect, getUserById);
router.delete("/:id", protect, requireRole("admin"), deleteUser);

module.exports = router;
