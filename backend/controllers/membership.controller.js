const Membership = require("../models/Membership");
const MemberPlan = require("../models/MemberPlan");

// ---------- PLANS ----------

// @desc   Create a membership plan
// @route  POST /api/memberships
exports.createPlan = async (req, res, next) => {
  try {
    const { name, durationMonths, price, description } = req.body;
    if (!name || !durationMonths || !price) {
      return res.status(400).json({ message: "Name, duration and price are required" });
    }
    const plan = await Membership.create({ name, durationMonths, price, description });
    res.status(201).json(plan);
  } catch (error) {
    next(error);
  }
};

// @desc   Get all membership plans
// @route  GET /api/memberships
exports.getPlans = async (req, res, next) => {
  try {
    const plans = await Membership.find().sort({ durationMonths: 1 });
    res.json(plans);
  } catch (error) {
    next(error);
  }
};

// @desc   Update a plan
// @route  PUT /api/memberships/:id
exports.updatePlan = async (req, res, next) => {
  try {
    const { name, durationMonths, price, description } = req.body;
    const plan = await Membership.findByIdAndUpdate(
      req.params.id,
      { name, durationMonths, price, description },
      { new: true, runValidators: true }
    );
    if (!plan) return res.status(404).json({ message: "Plan not found" });
    res.json(plan);
  } catch (error) {
    next(error);
  }
};

// @desc   Delete a plan
// @route  DELETE /api/memberships/:id
exports.deletePlan = async (req, res, next) => {
  try {
    const plan = await Membership.findByIdAndDelete(req.params.id);
    if (!plan) return res.status(404).json({ message: "Plan not found" });
    res.json({ message: "Plan deleted" });
  } catch (error) {
    next(error);
  }
};

// ---------- MEMBER PLAN ASSIGNMENTS ----------

// @desc   Assign a plan to a member
// @route  POST /api/memberships/assign
exports.assignPlan = async (req, res, next) => {
  try {
    const { memberId, planId, startDate } = req.body;
    if (!memberId || !planId) {
      return res.status(400).json({ message: "Member and plan are required" });
    }

    const plan = await Membership.findById(planId);
    if (!plan) return res.status(404).json({ message: "Plan not found" });

    const start = startDate ? new Date(startDate) : new Date();
    const expiry = new Date(start);
    expiry.setMonth(expiry.getMonth() + plan.durationMonths);

    const memberPlan = await MemberPlan.create({
      member: memberId,
      membership: planId,
      startDate: start,
      expiryDate: expiry,
      status: "Active",
    });

    res.status(201).json(memberPlan);
  } catch (error) {
    next(error);
  }
};

// @desc   Get all member plan assignments (active/expired), updates statuses
// @route  GET /api/memberships/assigned
exports.getAssignedPlans = async (req, res, next) => {
  try {
    // Auto-mark expired ones
    await MemberPlan.updateMany(
      { status: "Active", expiryDate: { $lt: new Date() } },
      { $set: { status: "Expired" } }
    );

    const assignments = await MemberPlan.find()
      .populate("member", "fullName email phone")
      .populate("membership", "name price")
      .sort({ createdAt: -1 });
    res.json(assignments);
  } catch (error) {
    next(error);
  }
};

// @desc   Delete a plan assignment
// @route  DELETE /api/memberships/assigned/:id
exports.deleteAssignment = async (req, res, next) => {
  try {
    const assignment = await MemberPlan.findByIdAndDelete(req.params.id);
    if (!assignment) return res.status(404).json({ message: "Assignment not found" });
    res.json({ message: "Assignment deleted" });
  } catch (error) {
    next(error);
  }
};
