const User = require("../models/User");
const { sendOtpEmail } = require("../utils/email");
const OTP = require('../models/OTP');
const bcrypt = require('bcryptjs');

exports.registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        // Check if user already exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists",
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'user',
            isVerified: true

        });

        const otp = Math.floor(Math.random() * 1000000).toString();
        console.log(`OTP for ${name}: ${otp}`);

        await OTP.create({ email, otp, action: "account_verification" });

        await sendOtpEmail(email, otp, "account_verification");

        res.status(201).json({
            message: "User registered successfully. Please check your email for verification.",
            email: user.email
        });

    } catch (error) {
        res.status(500).json({
            error: error.message,
        });
    }
};

exports.loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({error: "Invalid credentials, Please Sign up first" });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(400).json({ error: "Invalid email or password" });
        }

        if (!user.isVerified && user.role === 'user') {
            const otp = Math.floor(Math.random() * 1000000).toString();
            console.log(`OTP for ${user.name}: ${otp}`);
            await OTP.deleteMany({ email, action: "account_verification" }); // Remove old OTPs
            await OTP.create({ email: user.email, otp, action: "account_verification" });
            await sendOtpEmail(user.email, otp, "account_verification");

            return res.status(403).json({
                error: "Account not verified. Please check your email for verification."
            });
        }


        const jwt = require("jsonwebtoken");
        const generateToken = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.status(200).json({
            message: "Login successful",
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.verifyOtp = async (req, res) => {
    const { email, otp } = req.body;

    try {
        const otpRecord = await OTP.findOne({
            email,
            otp,
            action: "account_verification",
        });

        if (!otpRecord) {
            return res.status(400).json({ error: "Invalid or expired OTP" });
        }

        const user = await User.findOneAndUpdate(
            { email },
            { isVerified: true },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        await OTP.deleteMany({ email, action: "account_verification" });

        const jwt = require("jsonwebtoken");
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            message: "Account verified successfully. You can now log in.",
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token,
        });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};
