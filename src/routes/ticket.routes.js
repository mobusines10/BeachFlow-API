const express = require("express");
const { book, all, buyTicket } = require("../controllers/ticket.controller");
const authMiddleware = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/admin.middleware");

const router = express.Router();

// admin only - إضافة تذكرة
router.post("/book", authMiddleware, adminMiddleware, book);

// للكل - عرض التذاكر
router.get("/", all);

// user - شراء تذكرة
router.post("/buy/:id", authMiddleware, buyTicket);

module.exports = router;