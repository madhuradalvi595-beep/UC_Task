
const express = require("express");
const jwt = require("jsonwebtoken");
const generateOTP = require("../helpers/generateOTP.js");
const transporter = require("../config/mailer.js");
const userModels = require("../models/users.js");
const expressRouter = express.Router();
const bcrypt = require("bcrypt");
const rateLimit = require("../middleware/rateLimit.js");

// Login rate limiter
const loginLimiter = rateLimit({
    limit: 5,
    windowMs: 60 * 1000,
    keyFn: (req) => req.ip + ":" + req.body.email
});

// Resend OTP rate limiter
const resendLimiter = rateLimit({
    limit: 3,
    windowMs: 15 * 60 * 1000,
    keyFn: (req) => req.ip + ":" + req.body.email
});


// SIGNUP
expressRouter.post("/signup", async (req, res) => {

    try {

        const email = req.body.email;
        const password = req.body.password;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const check = await userModels.findOne({ email: email });

        if (check) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        // Hash the user's password
        const passwordHash = await bcrypt.hash(password, 10);

        // Generate OTP
        const otp = generateOTP();

        // Hash the OTP
        const otpHash = await bcrypt.hash(otp, 10);

        // Set OTP expiry to 10 minutes
        const expiryTime = new Date(Date.now() + 10 * 60 * 1000);

        // Create user
        const userdoc = new userModels({
            email: email,
            passwordHash: passwordHash,
            refreshTokenVersion: 0,
            createdAt: new Date(),

            emailVerified: false,
            emailVerificationCodeHash: otpHash,
            emailVerificationExpiresAt: expiryTime
        });

        await userdoc.save();

        // Send verification email
        await transporter.sendMail({

            from: process.env.EMAIL_USER,
            to: email,
            subject: "Hookshot Email Verification",
            text: `Your Hookshot verification OTP is ${otp}. It expires in 10 minutes.`

        });

        res.status(201).json({
            message: "Signup successful. Please verify your email."
        });

    }
    catch (error) {

        console.log("Signup error:", error.message);

        res.status(500).json({
            message: "Signup failed. Please try again."
        });
    }
});


// VERIFY EMAIL
expressRouter.post("/verify-email", async (req, res) => {

    try {

        const email = req.body.email;
        const enteredOtp = req.body.otp;

        // Validate email and OTP
        if (
            typeof email !== "string" ||
            typeof enteredOtp !== "string" ||
            !/^\d{6}$/.test(enteredOtp)
        ) {
            return res.status(400).json({
                message: "Enter a valid email and six-digit OTP"
            });
        }

        // Find user
        const user = await userModels.findOne({ email: email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or OTP"
            });
        }

        // Check if already verified
        if (user.emailVerified) {
            return res.status(400).json({
                message: "Email already verified"
            });
        }

        // Check whether OTP is blocked
        if (user.emailVerificationBlocked) {
            return res.status(429).json({
                message: "Too many incorrect attempts. Request a new OTP."
            });
        }

        // Check OTP expiry
        if (
            !user.emailVerificationExpiresAt ||
            Date.now() >= user.emailVerificationExpiresAt.getTime()
        ) {
            return res.status(400).json({
                message: "OTP expired. Request a new one."
            });
        }

        // Check whether an OTP hash exists
        if (!user.emailVerificationCodeHash) {
            return res.status(400).json({
                message: "No active OTP. Request a new one."
            });
        }

        // Compare entered OTP with stored hash
        const match = await bcrypt.compare(
            enteredOtp,
            user.emailVerificationCodeHash
        );

        if (!match) {

            user.emailVerificationAttempts++;

            if (user.emailVerificationAttempts >= 5) {
                user.emailVerificationBlocked = true;
            }

            await user.save();

            return res.status(400).json({
                message: "Invalid email or OTP"
            });
        }

        // Mark email as verified
        user.emailVerified = true;

        // Clear OTP information
        user.emailVerificationCodeHash = null;
        user.emailVerificationExpiresAt = null;
        user.emailVerificationAttempts = 0;
        user.emailVerificationBlocked = false;

        await user.save();

        res.json({
            message: "Email verified successfully"
        });

    }
    catch (error) {

        console.log("Email verification error:", error.message);

        res.status(500).json({
            message: "Email verification failed"
        });
    }
});


// RESEND VERIFICATION OTP
expressRouter.post("/resend-verification", resendLimiter, async (req, res) => {

    try {

        const email = req.body.email;

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                message: "Enter a valid email"
            });
        }

        // Find user
        const user = await userModels.findOne({ email: email });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Check whether already verified
        if (user.emailVerified) {
            return res.status(400).json({
                message: "Email already verified"
            });
        }

        // Generate a new OTP
        const otp = generateOTP();

        // Hash the new OTP
        const otpHash = await bcrypt.hash(otp, 10);

        // Set new expiry time
        const expiryTime = new Date(Date.now() + 10 * 60 * 1000);

        // Update user document
        user.emailVerificationCodeHash = otpHash;
        user.emailVerificationExpiresAt = expiryTime;

        // Reset attempt-related fields
        user.emailVerificationAttempts = 0;
        user.emailVerificationBlocked = false;

        await user.save();

        // Send new OTP
        await transporter.sendMail({

            from: process.env.EMAIL_USER,
            to: email,
            subject: "Hookshot Email Verification",
            text: `Your new Hookshot verification OTP is ${otp}. It expires in 10 minutes.`

        });

        res.json({
            message: "New verification OTP sent successfully"
        });

    }
    catch (error) {

        console.log("Resend OTP error:", error.message);

        res.status(500).json({
            message: "Unable to send verification email. Please try again."
        });
    }
});


// LOGIN
expressRouter.post("/login", loginLimiter, async (req, res) => {

    const email = req.body.email;
    const password = req.body.password;

    const user = await userModels.findOne({ email: email });

    if (!user) {
        return res.status(401).json({
            message: "Invalid email or password"
        });
    }

    const match = await bcrypt.compare(password, user.passwordHash);

    if (!match) {
        return res.status(401).json({
            message: "Invalid email or password"
        });
    }

    // Check whether email is verified
    if (!user.emailVerified) {
        return res.status(403).json({
            message: "Please verify your email before logging in"
        });
    }

    const token = jwt.sign(
        { id: user._id },
        process.env.jwtsecret,
        { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
        {
            id: user._id,
            version: user.refreshTokenVersion
        },
        process.env.jwtsecret,
        { expiresIn: "7d" }
    );

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
    });

    res.json({
        message: "Login successful",
        accessToken: token
    });
});


// REFRESH TOKEN
expressRouter.post("/refresh", async (req, res) => {

    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        return res.status(401).json({
            message: "Refresh token missing"
        });
    }

    try {

        const user = jwt.verify(
            refreshToken,
            process.env.jwtsecret
        );

        const userData = await userModels.findById(user.id);

        if (!userData) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        // Prevent unverified users from refreshing tokens
        if (!userData.emailVerified) {
            return res.status(403).json({
                message: "Please verify your email before logging in"
            });
        }

        if (user.version !== userData.refreshTokenVersion) {
            return res.status(401).json({
                message: "Invalid refresh token"
            });
        }

        const token = jwt.sign(
            { id: user.id },
            process.env.jwtsecret,
            { expiresIn: "15m" }
        );

        res.json({
            accessToken: token
        });

    }
    catch (error) {

        res.status(401).json({
            message: "Invalid refresh token"
        });
    }
});


// LOGOUT
expressRouter.post("/logout", async (req, res) => {

    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        return res.json({
            message: "Already logged out"
        });
    }

    try {

        const user = jwt.verify(
            refreshToken,
            process.env.jwtsecret
        );

        const userData = await userModels.findById(user.id);

        if (userData) {

            userData.refreshTokenVersion++;

            await userData.save();
        }

        res.clearCookie("refreshToken");

        res.json({
            message: "Logout successful"
        });

    }
    catch (error) {

        res.clearCookie("refreshToken");

        res.json({
            message: "Logout successful"
        });
    }
});


module.exports = expressRouter;
