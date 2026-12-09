const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const publicEventRoutes = require("./routes/publicEventRoutes");
const organizerRoutes = require("./routes/organizer");
const { AppError } = require("./utils/httpErrors");

const app = express();

// Enable CORS for frontend and external fest websites embedding the widget
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve embeddable widget static files
app.use("/widget", express.static(path.join(__dirname, "widget")));

// Public Event Registration API
app.use("/api/public", publicEventRoutes);

// Organizer Control Panel API
app.use("/api/organizer", organizerRoutes);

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
    });
}

module.exports = app;
