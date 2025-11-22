const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const authMiddleware = require("../middleware/auth");
require("dotenv").config();

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

// ---------------------------------------
// LOGIN
// ---------------------------------------
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.json({ message: "Invalid email" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.json({ message: "Invalid password" });

    user.tokenVersion += 1;
    await user.save();

    const token = jwt.sign(
      { userId: user._id, tokenVersion: user.tokenVersion },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ---------------------------------------
// ✔ CREATE USER (no admin middleware)
// ---------------------------------------
router.post("/admin/create-user", authMiddleware, async (req, res) => {
  try {
    const { name, email, password, isActive } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email exists" });

    const passwordHash = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      passwordHash,
      isActive: !!isActive,
      expiresAt: isActive
        ? new Date(Date.now() + 28 * 24 * 60 * 60 * 1000)
        : null,
    });

    await user.save();
    res.json({ message: "User created", user });
  } catch (err) {
    res.status(500).json({ message: "Error creating user" });
  }
});

// ---------------------------------------
// ✔ UPDATE USER (no admin middleware)
// ---------------------------------------
router.put("/admin/update-user/:id", authMiddleware, async (req, res) => {
  try {
    const { name, email, isActive } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) return res.json({ message: "Not found" });

    if (name) user.name = name;
    if (email) user.email = email;

    if (typeof isActive !== "undefined") {
      user.isActive = isActive;
      user.expiresAt = isActive
        ? new Date(Date.now() + 28 * 24 * 60 * 60 * 1000)
        : null;
    }

    await user.save();
    res.json({ message: "Updated", user });
  } catch (err) {
    res.status(500).json({ message: "Error updating user" });
  }
});

// ---------------------------------------
// ✔ DELETE USER (no admin middleware)
// ---------------------------------------
router.delete("/admin/delete-user/:id", authMiddleware, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting user" });
  }
});

// ---------------------------------------
// ✔ GET ALL USERS (no admin middleware)
// ---------------------------------------
router.get("/admin/users", authMiddleware, async (req, res) => {
  try {
    const users = await User.find().select("-passwordHash");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Error loading users" });
  }
});

// ---------------------------------------
// ✔ TOGGLE ACTIVE (no admin middleware)
// ---------------------------------------
router.post("/toggle-active", authMiddleware, async (req, res) => {
  try {
    const { userId } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.json({ message: "Not found" });

    user.isActive = !user.isActive;
    user.expiresAt = user.isActive
      ? new Date(Date.now() + 28 * 24 * 60 * 60 * 1000)
      : null;

    await user.save();
    res.json({ message: "Toggled", user });
  } catch (err) {
    res.status(500).json({ message: "Toggle error" });
  }
});

module.exports = router;
