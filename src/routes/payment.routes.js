const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/payment.controller");

router.post("/paymob/create-order", paymentController.createPaymobOrder);
router.post("/webhook", paymentController.handleWebhook);

module.exports = router;