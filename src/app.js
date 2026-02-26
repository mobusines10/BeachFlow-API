const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");


dotenv.config();

const app = express();   //  لازم قبل أي app.use

// Middlewares
app.use(cors());
app.use(express.json());

// Auth Routes
const authRoutes = require("./routes/auth.routes");
app.use("/api/auth", authRoutes);

const userRoutes = require("./routes/user.routes");
app.use("/api/user", userRoutes);

//protected routes
const protectedRoutes = require("./routes/protected.routes");
app.use("/api/protected", protectedRoutes);

//booking routes
const bookingRoutes = require("./routes/booking.routes");
app.use("/api/booking", bookingRoutes);

//ticket routes
const ticketRoutes = require("./routes/ticket.routes");
app.use("/api/ticket", ticketRoutes);

//Beach Routes
const beachRoutes = require("./routes/beach.routes");
app.use("/api/beach", beachRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("🌊 BeachFlow API is running");
});

app.use("/api/payment", require("./routes/payment.routes"));

//error handler
const errorHandler = require("./middleware/error.middleware");
app.use(errorHandler);

module.exports = app;