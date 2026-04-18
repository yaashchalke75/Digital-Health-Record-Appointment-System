const express = require("express");
const {
  uploadRecord,
  getPatientRecords,
  deleteRecord,
} = require("../controllers/recordController");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

router.post("/", protect, upload.single("file"), uploadRecord);
router.get("/:patientId", protect, getPatientRecords);
router.delete("/:id", protect, deleteRecord);

module.exports = router;
