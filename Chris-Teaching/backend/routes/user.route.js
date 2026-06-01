import express from "express";
const userRouter = express.Router();
import userModel from "../models/user.models.js";
import mongoose from "mongoose";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Create user (Signup)
// localhost:5000/api/user/signup
userRouter.post('/signup', async (req, res) => {
    try {
        const { name, email, password, phone, role } = req.body;

        if (!email || !password || !name) {
            return res.status(400).json({ "Error": "name, email, and password are required" });
        }

        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ "Error": "Email already exists" });
        }

        const hashedPassword = await bcryptjs.hash(password, 10);

        const user = await userModel.create({
            name,
            email,
            password: hashedPassword,
            phone,
            role: role || "driver"
        });

        const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });

        res.status(201).json({ 
            "message": "User created successfully",
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
            token 
        });
    } catch (err) {
        res.status(500).json({ "Error": err.message });
    }
});

// Login
// localhost:5000/api/user/login
userRouter.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ "Error": "email and password are required" });
        }

        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(401).json({ "Error": "Invalid email or password" });
        }

        const isPasswordValid = await bcryptjs.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ "Error": "Invalid email or password" });
        }

        const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });

        res.status(200).json({ 
            "message": "Login successful",
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
            token 
        });
    } catch (err) {
        res.status(500).json({ "Error": err.message });
    }
});

// Get all users
// localhost:5000/api/user/all
userRouter.get("/all", async (req, res) => {
    try {
        const users = await userModel.find().select("-password");

        if (users.length == 0) {
            res.status(404).json({ "message": "There are no users here" });
        } else {
            res.status(200).json({ users });
        }
    } catch (err) {
        res.status(500).json({ "Error": err.message });
    }
});

// Get user by ID
// localhost:5000/api/user/:id
userRouter.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ "Error": "Invalid user ID" });
        }

        const user = await userModel.findById(id).select("-password");

        if (!user) {
            res.status(404).json({ "message": "User not found" });
        } else {
            res.status(200).json({ user });
        }
    } catch (err) {
        res.status(500).json({ "Error": err.message });
    }
});

// Update user
// localhost:5000/api/user/update/:id
userRouter.put("/update/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { name, phone, role, isActive } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ "Error": "Invalid user ID" });
        }

        const user = await userModel.findByIdAndUpdate(
            id,
            { name, phone, role, isActive },
            { new: true }
        ).select("-password");

        if (!user) {
            res.status(404).json({ "message": "User not found" });
        } else {
            res.status(200).json({ "message": "User updated", user });
        }
    } catch (err) {
        res.status(500).json({ "Error": err.message });
    }
});

// Delete user
// localhost:5000/api/user/delete/:id
userRouter.delete("/delete/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ "Error": "Invalid user ID" });
        }

        const user = await userModel.findByIdAndDelete(id);

        if (!user) {
            res.status(404).json({ "message": "User not found" });
        } else {
            res.status(200).json({ "message": "User deleted", user });
        }
    } catch (err) {
        res.status(500).json({ "Error": err.message });
    }
});

export default userRouter;
