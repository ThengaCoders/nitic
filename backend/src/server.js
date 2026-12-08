require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const publicEventRoutes = require("./routes/publicEventRoutes");
const paymentRoutes = require("./routes/paymentRoutes");   // NEW
const paymentController = require("./controllers/paymentController");




const app = express();

// Enable CORS for frontend and external fest websites embedding the widget
app.use(cors());

// Razorpay webhook needs the RAW body, so it must come BEFORE express.json()
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  paymentController.webhook
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve embeddable widget static files
app.use("/widget", express.static(path.join(__dirname, "widget")));

// Public Event Registration API
app.use("/api/public", publicEventRoutes);

// Payment API (Razorpay)
app.use("/api/payments", paymentRoutes); 

app.get("/", (req, res) => {
    res.json({
        message: "Backend API is running!"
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
