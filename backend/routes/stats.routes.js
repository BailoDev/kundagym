const express = require("express");
const router = express.Router();
const Member = require("../models/Member");
const MemberPlan = require("../models/MemberPlan");
const Payment = require("../models/Payment");
const { protect } = require("../middleware/auth.middleware");

// @desc   Dashboard statistics from real records
// @route  GET /api/stats
router.get("/stats", protect, async (req, res, next) => {
  try {
    const [totalMembers, activeMembers, expiredMembers, paymentsAgg] = await Promise.all([
      Member.countDocuments(),
      MemberPlan.countDocuments({ status: "Active", expiryDate: { $gte: new Date() } }),
      MemberPlan.countDocuments({ status: "Expired", expiryDate: { $lt: new Date() } }),
      Payment.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]),
    ]);

    res.json({
      totalMembers,
      activeMembers,
      expiredMemberships: expiredMembers,
      totalCollected: paymentsAgg.length ? paymentsAgg[0].total : 0,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
