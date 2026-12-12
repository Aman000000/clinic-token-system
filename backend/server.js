require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const patientRoutes = require("./routes/patientRoutes");
const authRoutes = require("./routes/authRoutes");

// Initialize Express
const app = express();

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
}

const frontendOrigin =
    process.env.FRONTEND_ORIGIN || "http://localhost:5173";

// Middleware
app.use(cors({
    origin: frontendOrigin,
    credentials: true
}));

app.use(express.json());

app.use(cookieParser());

// CSRF Protection
app.use((req, res, next) => {

    const safeMethods = ["GET", "HEAD", "OPTIONS"];

    if (
        !safeMethods.includes(req.method) &&
        req.get("Origin") !== frontendOrigin
    ) {
        return res.status(403).json({
            message: "Untrusted request origin"
        });
    }

    next();
});

// Prevent caching of sensitive API responses
app.use(["/auth", "/patients"], (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

// API Routes
app.use("/auth", authRoutes);
app.use("/patients", patientRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Clinic Server is Running");
});

// Server Port
const PORT = process.env.PORT || 8000;

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {

        console.log("MongoDB Connected Successfully");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    })
    .catch((error) => {
        console.error("MongoDB Connection Error:", error.message);
    });