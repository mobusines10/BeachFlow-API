const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");
const QRCode = require("qrcode");

// Temporary in-memory bookings array
let bookings = [];

// ====================== 1️⃣ Create a new booking ======================
router.post("/", authMiddleware, (req, res) => {
  try {
    const { beachName, date, slots, paymentToken } = req.body;

    if (!beachName || !date || !slots) {
      return res.status(400).json({ message: "Missing booking info" });
    }

    const booking = {
      id: bookings.length + 1,
      user: req.user?.email || "unknown",
      beachName,
      date,
      slots,
      paymentToken: paymentToken || null,
      status: "Pending Payment",
      createdAt: new Date(),
    };

    bookings.push(booking);

    res.status(201).json({
      message: "Booking created",
      booking,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ====================== 2️⃣ Get all bookings for the logged-in user ======================
router.get("/", authMiddleware, (req, res) => {
  try {
    const userBookings = bookings.filter(b => b.user === req.user?.email);
    res.status(200).json({
      message: "Your bookings",
      bookings: userBookings
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ====================== 3️⃣ Delete a booking by ID ======================
router.delete("/:id", authMiddleware, (req, res) => {
  try {
    const bookingId = parseInt(req.params.id);
    const index = bookings.findIndex(
      b => b.id === bookingId && b.user === req.user?.email
    );

    if (index === -1) return res.status(404).json({ message: "Booking not found" });

    const deletedBooking = bookings.splice(index, 1);
    res.status(200).json({
      message: "Booking cancelled",
      booking: deletedBooking[0]
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ====================== 4️⃣ Filter bookings by beach or date ======================
router.get("/filter", authMiddleware, (req, res) => {
  try {
    const { beachName, date } = req.query;
    let filtered = bookings.filter(b => b.user === req.user?.email);

    if (beachName) filtered = filtered.filter(b => b.beachName === beachName);
    if (date) filtered = filtered.filter(b => b.date === date);

    res.status(200).json({
      message: "Filtered bookings",
      bookings: filtered
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ====================== 5️⃣ Generate QR code for booking ======================
router.get("/:id/qr", authMiddleware, async (req, res) => {
  try {
    const bookingId = parseInt(req.params.id);
    const booking = bookings.find(
      b => b.id === bookingId && b.user === req.user?.email
    );

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const qrData = `Booking ID: ${booking.id}\nUser: ${booking.user}\nBeach: ${booking.beachName}\nDate: ${booking.date}\nSlots: ${booking.slots}\nStatus: ${booking.status}`;

    const qrCodeImage = await QRCode.toDataURL(qrData);

    res.status(200).json({
      message: "QR Code generated",
      qrCode: qrCodeImage
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to generate QR Code", error: err.message });
  }
});

// ====================== 6️⃣ Update booking payment status ======================
router.post("/update-payment", authMiddleware, (req, res) => {
  try {
    const { bookingId, status } = req.body; // status = "Paid"
    const booking = bookings.find(
      b => b.id === Number(bookingId) && b.user === req.user?.email
    );

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    booking.status = status;
    res.json({ message: "Booking payment updated", booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;