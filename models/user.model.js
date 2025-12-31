const db = require("../config/db.config");
const bcrypt = require("bcrypt");
const { ROLES } = require("../constants");

const User = {};

// ------------------ Create new user ------------------
User.create = async ({ username, email, password, role }) => {
  const hash = await bcrypt.hash(password, 10);

  const names = username.trim().split(" ");
  const first_name = names[0];
  const last_name = names.length > 1 ? names.slice(1).join(" ") : "";

  const [result] = await db.query(
    "INSERT INTO users (username, first_name, last_name, email, password, role) VALUES (?, ?, ?, ?, ?, ?)",
    [username, first_name, last_name, email, hash, role || ROLES.USER]
  );
  return result.insertId;
};

// ------------------ Find user by ID ------------------
User.findById = async (id) => {
  const [rows] = await db.query(
    "SELECT id, username, first_name, last_name, email, role, created_at, updated_at FROM users WHERE id=?",
    [id]
  );
  return rows[0];
};

// ------------------ Find user profile ------------------
User.findProfileById = async (id) => {
  const [rows] = await db.query(
    "SELECT id, username, first_name, last_name, email, role, lastReviewedAt, recentReviewCount, created_at, updated_at FROM users WHERE id=?",
    [id]
  );
  return rows[0];
};

// ------------------ Find user by Email ------------------
User.findByEmail = async (email) => {
  const [rows] = await db.query("SELECT * FROM users WHERE email=?", [email]);
  return rows[0];
};

// ------------------ Update user fields ------------------
User.update = async (id, updates) => {
  // username update → set first_name & last_name automatically
  if (updates.username) {
    const names = updates.username.trim().split(" ");
    updates.first_name = names[0];
    updates.last_name = names.length > 1 ? names.slice(1).join(" ") : "";
  }

  const fields = Object.keys(updates);
  const values = Object.values(updates);

  if (!fields.length) return null;

  const setQuery = fields.map((f) => `${f}=?`).join(",");
  await db.query(`UPDATE users SET ${setQuery} WHERE id=?`, [...values, id]);

  return User.findById(id);
};

// ------------------ Delete user ------------------
User.delete = async (id) => {
  await db.query("DELETE FROM users WHERE id=?", [id]);
};

// ------------------ Update password ------------------
User.updatePassword = async (id, password) => {
  const hash = await bcrypt.hash(password, 10);
  await db.query("UPDATE users SET password=? WHERE id=?", [hash, id]);
};

// ------------------ Compare password ------------------
User.comparePassword = async (plain, hash) => {
  return await bcrypt.compare(plain, hash);
};

module.exports = { User, ROLES };
