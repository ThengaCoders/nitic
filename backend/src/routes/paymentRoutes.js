const express = require("express");
const rateLimit = require("express-rate-limit");

const {
    createOrder,
    verifyPayment
} = require("../controllers/paymentController");

const router = express.Router();

const paymentLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false
});

router.post("/create-order", paymentLimiter, createOrder);
router.post("/verify", paymentLimiter, verifyPayment);


// Webhook is registered in server.js, before express.json(), without the rate limiter

module.exports = router;
