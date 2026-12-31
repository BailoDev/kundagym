const express = require("express");
const router = express.Router();
const {
  createPayment,
  getPayments,
  deletePayment,
} = require("../controllers/payment.controller");
const { protect } = require("../middleware/auth.middleware");

router.route("/").post(protect, createPayment).get(protect, getPayments);
router.route("/:id").delete(protect, deletePayment);

module.exports = router;
