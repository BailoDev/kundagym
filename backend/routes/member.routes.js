const express = require("express");
const router = express.Router();
const {
  createMember,
  getMembers,
  getMember,
  updateMember,
  deleteMember,
} = require("../controllers/member.controller");
const { protect } = require("../middleware/auth.middleware");

router.route("/").post(protect, createMember).get(protect, getMembers);
router
  .route("/:id")
  .get(protect, getMember)
  .put(protect, updateMember)
  .delete(protect, deleteMember);

module.exports = router;
