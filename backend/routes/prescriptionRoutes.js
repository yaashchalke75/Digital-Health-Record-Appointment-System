const express = require("express");
const {
  createPrescription,
  getPatientPrescriptions,
  getMyPrescriptions,
  deletePrescription,
} = require("../controllers/prescriptionController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.route("/")
  .get(protect, getMyPrescriptions)
  .post(protect, createPrescription);

router.get("/:patientId", protect, getPatientPrescriptions);
router.delete("/:id", protect, deletePrescription);

module.exports = router;
