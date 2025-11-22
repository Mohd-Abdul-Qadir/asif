const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  passwordHash: String,

  tokenVersion: { type: Number, default: 0 },

  isActive: { type: Boolean, default: false },
  expiresAt: { type: Date, default: null },

  role: { type: String, enum: ["user", "admin"], default: "user" },
});

module.exports = mongoose.model("User", userSchema);
