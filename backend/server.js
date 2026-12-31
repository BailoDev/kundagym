require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");

const authRoutes = require("./routes/auth.routes");
const memberRoutes = require("./routes/member.routes");
const membershipRoutes = require("./routes/membership.routes");
const paymentRoutes = require("./routes/payment.routes");
const statsRoutes = require("./routes/stats.routes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve the frontend folder statically (optional convenience for local testing)
app.use(express.static(path.join(__dirname, "..", "frontend")));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/memberships", membershipRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api", statsRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Gym Management System API is running" });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
