const express = require("express");
const {
  getAvailability,
  upsertMyAvailability,
  getSlotsForDate,
} = require("../controllers/availabilityController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.put("/", protect, upsertMyAvailability);
router.get("/:doctorId/slots", protect, getSlotsForDate);
router.get("/:doctorId", protect, getAvailability);

module.exports = router;
