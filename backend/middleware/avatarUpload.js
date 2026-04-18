const multer = require("multer");
const path = require("path");
const fs = require("fs");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads", "avatars");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".png";
    const uid = req.user?._id || "anon";
    cb(null, `${uid}_${Date.now()}${ext.toLowerCase()}`);
  },
});

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

function fileFilter(req, file, cb) {
  if (ALLOWED.includes(file.mimetype)) cb(null, true);
  else cb(new Error("Avatar must be a JPG, PNG or WEBP image"));
}

const avatarUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 3 * 1024 * 1024 }, // 3MB
});

module.exports = avatarUpload;
