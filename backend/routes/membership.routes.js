const express = require("express");
const router = express.Router();
const {
  createPlan,
  getPlans,
  updatePlan,
  deletePlan,
  assignPlan,
  getAssignedPlans,
  deleteAssignment,
} = require("../controllers/membership.controller");
const { protect } = require("../middleware/auth.middleware");

router.route("/").post(protect, createPlan).get(protect, getPlans);
router.post("/assign", protect, assignPlan);
router.get("/assigned", protect, getAssignedPlans);
router.delete("/assigned/:id", protect, deleteAssignment);
router
  .route("/:id")
  .put(protect, updatePlan)
  .delete(protect, deletePlan);

module.exports = router;
