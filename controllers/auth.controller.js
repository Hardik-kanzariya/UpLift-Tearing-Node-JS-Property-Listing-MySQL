const db = require("../config/db.config");
const bcrypt = require("bcrypt");
const { sendToken } = require("../middleware/auth.utils");
const ROLES = require("../constants").ROLES;
const {User} = require("../models/user.model");


// ----------------- Register User ----------------
exports.registerUser = async (req, res) => {
  try {
    const { username, first_name, last_name, email, password, role } = req.body;

    const [existing] = await db.query("SELECT id FROM users WHERE email=?", [email]);
    if (existing.length) {
      return res.status(400).json({ status: 400, message: "User already exists with this email" });
    }

    // Auto-split username if first_name / last_name not provided
    const names = username.trim().split(" ");
    const first_name_val = first_name || names[0];
    const last_name_val = last_name || (names.length > 1 ? names.slice(1).join(" ") : "");

    const userRole = Object.values(ROLES).includes(role) ? role : ROLES.USER;

    const hashedPassword = await bcrypt.hash(password, 12);
    const [result] = await db.query(
      "INSERT INTO users (username, first_name, last_name, email, password, role) VALUES (?, ?, ?, ?, ?, ?)",
      [username, first_name_val, last_name_val, email, hashedPassword, userRole]
    );

    const token = await sendToken(result.insertId, res);
    return res.status(200).json({ status: 200, message: "User registered successfully", token });
  } catch (error) {
    console.error("Register Error:", error);
    return res.status(500).json({ status: 500, message: "Internal Server Error" });
  }
};

// ----------------- Login User -----------------
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await db.query("SELECT * FROM users WHERE email=?", [email]);
    const user = rows[0];
    if (!user) {
      return res.status(400).json({ status: 400, message: "Invalid email or password" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ status: 400, message: "Invalid email or password" });
    }
    const token = await sendToken(user.id, res);
    return res.status(200).json({ status: 200, message: "Login successful", token });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ status: 500, message: "Internal Server Error" });
  }
};


// ----------------- Logout User -----------------
exports.logoutUser = async (req, res) => {
  try {
    res.clearCookie("token");
    return res.status(200).json({ status: 200, message: "Successfully logged out" });
  } catch (error) {
    console.error("Logout Error:", error);
    return res.status(500).json({ status: 500, message: "Internal Server Error" });
  }
};