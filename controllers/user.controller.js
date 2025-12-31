require("dotenv").config();
const db = require("../config/db.config");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { sendMail } = require("../utils/sendMali");
const { isInvalidIds } = require("../utils/idvalidation");
const { User } = require("../models/user.model");


// Utility to generate 6-digit OTP
const generateOtp = () => Math.floor(100000 + Math.random() * 900000);


// -------------------- Get Logged-in User --------------------
exports.getUser = (req, res) => {
  res.status(200).json({ status: 200, message: "User fetched successfully", user: req.user });
};

// -------------------- Get User Profile with review stats --------------------
exports.getUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findProfileById(userId);
    if (!user) return res.status(404).json({ status: 404, message: "User not found" });

    // Fallback for old users without first_name/last_name
    if (!user.first_name || !user.last_name) {
      const names = user.username.trim().split(" ");
      user.first_name = names[0];
      user.last_name = names.slice(1).join(" ") || "";
    }

    const [[{ totalReviews }]] = await db.query(
      "SELECT COUNT(*) as totalReviews FROM reviews WHERE reviewerId=?",
      [userId]
    );

    const [[{ uniqueProperties }]] = await db.query(
      "SELECT COUNT(DISTINCT propertyId) as uniqueProperties FROM reviews WHERE reviewerId=?",
      [userId]
    );

    const twelveHoursAgo = new Date(Date.now() - 12 * 60 * 60 * 1000);
    const [[{ reviewsLast12Hours }]] = await db.query(
      "SELECT COUNT(*) as reviewsLast12Hours FROM reviews WHERE reviewerId=? AND created_at >= ?",
      [userId, twelveHoursAgo]
    );

    res.status(200).json({
      status: 200,
      message: "Profile fetched successfully",
      data: {
        ...user,
        fullName: `${user.first_name} ${user.last_name}`.trim(),
        totalReviews,
        propertiesReviewed: uniqueProperties,
        reviewsLast12Hours,
      },
    });
  } catch (err) {
    console.error("getUserProfile error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Get All Users (Admin with pagination) --------------------
exports.getAllUsers = async (req, res) => {
  try {
    let { search = "", role, page = 1, limit = 10 } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);
    const offset = (page - 1) * limit;

    let filterQuery = "WHERE 1=1";
    const params = [];

    if (search) {
      filterQuery += " AND (username LIKE ? OR email LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }
    if (role) {
      filterQuery += " AND role=?";
      params.push(role);
    }

    const [users] = await db.query(
      `SELECT id, username, first_name, last_name, email, role, created_at, updated_at 
       FROM users ${filterQuery} LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        if (!user.first_name || !user.last_name) {
          const names = user.username.trim().split(" ");
          user.first_name = names[0];
          user.last_name = names.slice(1).join(" ") || "";
        }

        const [[{ totalReviews }]] = await db.query(
          "SELECT COUNT(*) as totalReviews FROM reviews WHERE reviewerId=?",
          [user.id]
        );

        const [[{ uniqueProperties }]] = await db.query(
          "SELECT COUNT(DISTINCT propertyId) as uniqueProperties FROM reviews WHERE reviewerId=?",
          [user.id]
        );

        return {
          ...user,
          fullName: `${user.first_name} ${user.last_name}`.trim(),
          totalReviews,
          propertiesReviewed: uniqueProperties,
        };
      })
    );

    const [[{ totalCount }]] = await db.query(
      `SELECT COUNT(*) as totalCount FROM users ${filterQuery}`,
      params
    );

    res.status(200).json({
      status: 200,
      message: "Users fetched successfully",
      page,
      limit,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
      users: usersWithStats,
    });
  } catch (err) {
    console.error("getAllUsers error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Get User by ID --------------------
exports.getUserById = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isInvalidIds([id]))
      return res.status(400).json({ status: 400, message: "Invalid user ID" });

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ status: 404, message: "User not found" });

    if (!user.first_name || !user.last_name) {
      const names = user.username.trim().split(" ");
      user.first_name = names[0];
      user.last_name = names.slice(1).join(" ") || "";
    }

    res.status(200).json({
      status: 200,
      message: "User fetched successfully",
      user: { ...user, fullName: `${user.first_name} ${user.last_name}`.trim() },
    });
  } catch (err) {
    console.error("getUserById error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};


// -------------------- Update User --------------------
exports.updateUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isInvalidIds([id]))
      return res.status(400).json({ status: 400, message: "Invalid user ID" });

    if (!Object.keys(req.body).length)
      return res.status(400).json({ status: 400, message: "No updates provided" });

    // If username is updated, also split into first_name & last_name
    if (req.body.username) {
      const names = req.body.username.trim().split(" ");
      req.body.first_name = names[0];
      req.body.last_name = names.slice(1).join(" ") || "";
    }
    const updatedUser = await User.update(id, req.body);
    const fullName = `${updatedUser.first_name} ${updatedUser.last_name}`.trim();
    
    res.status(200).json({
      status: 200,
      message: "User updated successfully",
      data: { ...updatedUser, fullName },
    });
  } catch (err) {
    console.error("updateUser error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Delete User --------------------
exports.deleteUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isInvalidIds([id]))
      return res.status(400).json({ status: 400, message: "Invalid user ID" });

    await User.delete(id);
    res.status(200).json({ status: 200, message: "User deleted successfully" });
  } catch (err) {
    console.error("deleteUser error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Send Email OTP --------------------
exports.sendEmailOtp = async (req, res) => {
  try {
    const { id: userId, email } = req.user;
    if (!email) return res.status(400).json({ status: 400, message: "User email missing" });

    const otp = generateOtp();
    await db.query(
      "INSERT INTO otp (userId, email, otp, purpose, created_at) VALUES (?, ?, ?, 'emailVerification', NOW()) ON DUPLICATE KEY UPDATE otp=?, created_at=NOW()",
      [userId, email, otp, otp]
    );

    const sent = await sendMail(email, `Your OTP is: ${otp}`, "Email Verification");
    if (!sent) return res.status(500).json({ status: 500, message: "Failed to send OTP" });

    res.status(200).json({ status: 200, message: "OTP sent to email" });
  } catch (err) {
    console.error("sendEmailOtp error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};


// -------------------- Verify Email OTP --------------------
exports.verifyEmail = async (req, res) => {
  try {
    const userId = req.user.id;
    const otp = Number(req.body.otp);

    const [records] = await db.query(
      "SELECT * FROM otp WHERE userId=? AND purpose='emailVerification' LIMIT 1",
      [userId]
    );

    if (!records.length || records[0].otp !== otp)
      return res.status(400).json({ status: 400, message: "Invalid or expired OTP" });

    await db.query("UPDATE users SET emailVerified=1 WHERE id=?", [userId]);
    await db.query("DELETE FROM otp WHERE userId=? AND purpose='emailVerification'", [userId]);

    res.status(200).json({ status: 200, message: "Email verified successfully" });
  } catch (err) {
    console.error("verifyEmail error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Send Reset Password Email --------------------
exports.sendResetPasswordEmail = async (req, res) => {
  try {
    const { id: userId, email } = req.user;
    if (!email) return res.status(400).json({ status: 400, message: "User email missing" });

    const token = generateOtp();
    await db.query(
      "INSERT INTO otp (userId, email, otp, purpose, created_at) VALUES (?, ?, ?, 'resetPassword', NOW())",
      [userId, email, token]
    );

    const link = `${process.env.CLIENT_BASE_URL}/reset-password?token=${token}`;
    const sent = await sendMail(email, `Reset password link: ${link}`, "Reset Password");

    if (!sent) return res.status(500).json({ status: 500, message: "Failed to send reset email" });

    res.status(200).json({ status: 200, message: "Reset password email sent" });
  } catch (err) {
    console.error("sendResetPasswordEmail error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Reset Password --------------------
exports.resetPassword = async (req, res) => {
  try {
    const userId = req.user.id;
    let { token, password } = req.body;

    token = Number(token);
    if (!token || isNaN(token) || !password)
      return res.status(400).json({ status: 400, message: "Invalid input" });

    const [records] = await db.query(
      "SELECT * FROM otp WHERE userId=? AND purpose='resetPassword' LIMIT 1",
      [userId]
    );

    if (!records.length || records[0].otp !== token)
      return res.status(400).json({ status: 400, message: "Invalid or expired token" });

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.query("UPDATE users SET password=? WHERE id=?", [hashedPassword, userId]);
    await db.query("DELETE FROM otp WHERE userId=? AND purpose='resetPassword'", [userId]);

    res.status(200).json({ status: 200, message: "Password updated successfully" });
  } catch (err) {
    console.error("resetPassword error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};