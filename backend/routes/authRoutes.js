const express = require("express");
const jwt = require("jsonwebtoken");
const userModels = require("../models/users.js");
const expressRouter = express.Router();
const bcrypt = require("bcrypt");
const rateLimit = require("../middleware/rateLimit.js");
const loginLimiter = rateLimit({
    limit: 5,
    windowMs: 60 * 1000,
    keyFn: (req) => req.ip + ":" + req.body.email
});
expressRouter.post("/signup", async (req, res) => {

    const email = req.body.email;
    const password = req.body.password;

    const check = await userModels.findOne({ email: email });

    if (check) {

        console.log("Email already signed up");

        return res.status(409).json({
            message: "Email already registered"
        });
    }
    else {

        const passwordHash = await bcrypt.hash(password, 10);

        const userdoc = new userModels({
            email: email,
            passwordHash: passwordHash,
            refreshTokenVersion: 0,
            createdAt: new Date()
        });

        await userdoc.save();

        res.json({
            message: "Signup successful"
        });
    }
});


expressRouter.post("/login",loginLimiter, async (req, res) => {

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
    catch {

        res.status(401).json({
            message: "Invalid refresh token"
        });
    }
});


// logout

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