const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { rateLimit } = require("express-rate-limit");

const User = require("../models/user");

const router = express.Router();

const { authenticate } =
    require("../middleware/authMiddleware");

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/"
};

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {
        message: "Too many login attempts. Try again later."
    }
});

router.post("/login", loginLimiter, async (req, res) => {

    try {

        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password) > 72
        ) {
            return res.status(400).json({
                message: "Valid email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: user._id.toString(),
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                algorithm: "HS256",
                expiresIn: "1h"
            }
        );

        res.cookie("clinic_token", token, {
            ...cookieOptions,
            maxAge: 60 * 60 * 1000
        });

        res.set("Cache-Control", "no-store");

        res.status(200).json({

            message: "Login successful",

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }

        });

    } catch (error) {

        res.status(500).json({
            message: "Login failed"
        });

    }
});

// Restore logged-in user session
router.get("/me", authenticate, async (req, res) => {

    try {

        const user = await User.findById(req.user.id)
            .select("name email role");

        if (!user) {

            return res.status(401).json({
                message: "User not found"
            });

        }

        res.status(200).json({

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }

        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to restore session"
        });

    }
});

// Logout user
router.post("/logout", (req, res) => {

    res.clearCookie("clinic_token", cookieOptions);

    res.status(200).json({
        message: "Logout successful"
    });

});

module.exports = router;