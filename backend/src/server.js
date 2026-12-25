require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const publicEventRoutes = require("./routes/publicEventRoutes");
const paymentRoutes = require("./routes/paymentRoutes");   
const paymentController = require("./controllers/paymentController");
const { startExpiryJob } = require('./jobs/paymentReconciliation');



const organizerRoutes = require("./routes/organizer");
const verifierRoutes = require("./routes/verifierRoutes");
const { AppError } = require("./utils/httpErrors");

const app = express();

const ALLOWED_ORIGINS = [
    "https://nitic-chi.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000"
];

const frontendCorsOptions = {
    origin(origin, callback) {
        if (!origin) {
            return callback(null, true);
        }

        const normalizedOrigin = origin.replace(/\/+$/, "");
        if (ALLOWED_ORIGINS.includes(normalizedOrigin)) {
            return callback(null, true);
        }

        return callback(null, false);
    },
    credentials: true
};

// Razorpay webhook needs the RAW body, so it must come BEFORE express.json()
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  paymentController.webhook
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Allow any origin for the embeddable widget and public registration API used by external fest websites
app.use("/widget", cors(), express.static(path.join(__dirname, "widget")));
app.use("/api/public", cors(), publicEventRoutes);

// Payment API (Razorpay), open CORS like the public API
app.use("/api/payments", cors(), paymentRoutes);

// Restrict CORS on organizer and root endpoints to allowed frontend origins
app.use(cors(frontendCorsOptions));

// Organizer Control Panel API
app.use("/api/organizer", organizerRoutes);

// Gate scanner API for volunteers holding a verifier pass (scanner page lives in the frontend)
app.use("/api/verifier", verifierRoutes);

app.get("/", (req, res) => {
    res.json({
        message: "Backend API is running!"
    });
});

// Centralized error handler for organizer and API routes
app.use((err, req, res, next) => {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            error: {
                code: err.code,
                message: err.message,
                ...(err.details ? { details: err.details } : {})
            }
        });
    }

    if (err && err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            error: {
                code: "INVALID_JSON",
                message: "Malformed JSON request body."
            }
        });
    }

    console.error("Unhandled API error:", err);
    return res.status(500).json({
        success: false,
        error: {
            code: "INTERNAL_SERVER_ERROR",
            message: "An unexpected server error occurred."
        }
    });
});

const PORT = process.env.port || process.env.PORT || 5000;

if (process.env.NODE_ENV !== "test") {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
        console.log(`Widget script available at http://localhost:${PORT}/widget/widget.js`);
        if (process.env.RUN_EXPIRY_JOB === 'true') startExpiryJob();
    });
}

module.exports = app;
