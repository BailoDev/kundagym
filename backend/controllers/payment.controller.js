const Payment = require("../models/Payment");

// @desc   Record a payment
// @route  POST /api/payments
exports.createPayment = async (req, res, next) => {
  try {
    const { member, amount, paymentDate, paymentMethod, notes } = req.body;
    if (!member || !amount || !paymentMethod) {
      return res.status(400).json({ message: "Member, amount and payment method are required" });
    }
    const payment = await Payment.create({
      member,
      amount,
      paymentDate: paymentDate || Date.now(),
      paymentMethod,
      notes,
    });
    res.status(201).json(payment);
  } catch (error) {
    next(error);
  }
};

// @desc   Get payment history (newest first)
// @route  GET /api/payments
exports.getPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate("member", "fullName email")
      .sort({ paymentDate: -1 });
    res.json(payments);
  } catch (error) {
    next(error);
  }
};

// @desc   Delete a payment record
// @route  DELETE /api/payments/:id
exports.deletePayment = async (req, res, next) => {
  try {
    const payment = await Payment.findByIdAndDelete(req.params.id);
    if (!payment) return res.status(404).json({ message: "Payment not found" });
    res.json({ message: "Payment deleted" });
  } catch (error) {
    next(error);
  }
};
