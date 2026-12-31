const Member = require("../models/Member");

// @desc   Create a member
// @route  POST /api/members
exports.createMember = async (req, res, next) => {
  try {
    const { fullName, phone, email, gender, address } = req.body;
    if (!fullName || !phone || !email || !gender || !address) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const member = await Member.create({ fullName, phone, email, gender, address });
    res.status(201).json(member);
  } catch (error) {
    next(error);
  }
};

// @desc   Get all members (with optional ?search=)
// @route  GET /api/members
exports.getMembers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const filter = {};
    if (search && search.trim()) {
      const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ fullName: rx }, { email: rx }, { phone: rx }];
    }
    const members = await Member.find(filter).sort({ registrationDate: -1 });
    res.json(members);
  } catch (error) {
    next(error);
  }
};

// @desc   Get one member
// @route  GET /api/members/:id
exports.getMember = async (req, res, next) => {
  try {
    const member = await Member.findById(req.params.id);
    if (!member) return res.status(404).json({ message: "Member not found" });
    res.json(member);
  } catch (error) {
    next(error);
  }
};

// @desc   Update a member
// @route  PUT /api/members/:id
exports.updateMember = async (req, res, next) => {
  try {
    const { fullName, phone, email, gender, address } = req.body;
    const member = await Member.findByIdAndUpdate(
      req.params.id,
      { fullName, phone, email, gender, address },
      { new: true, runValidators: true }
    );
    if (!member) return res.status(404).json({ message: "Member not found" });
    res.json(member);
  } catch (error) {
    next(error);
  }
};

// @desc   Delete a member
// @route  DELETE /api/members/:id
exports.deleteMember = async (req, res, next) => {
  try {
    const member = await Member.findByIdAndDelete(req.params.id);
    if (!member) return res.status(404).json({ message: "Member not found" });
    res.json({ message: "Member deleted" });
  } catch (error) {
    next(error);
  }
};
