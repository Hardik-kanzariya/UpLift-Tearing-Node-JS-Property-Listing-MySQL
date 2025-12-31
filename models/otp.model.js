const db = require("../config/db.config");

const OTP = {};

//  -------------------- Create or update OTP  --------------------

OTP.createOrUpdate = async ({ userId, email, otp, purpose }) => {
  await db.query(
    "INSERT INTO otp (userId, email, otp, purpose, created_at) VALUES (?, ?, ?, ?, NOW()) ON DUPLICATE KEY UPDATE otp=?, created_at=NOW()",
    [userId, email, otp, purpose, otp]
  );
};

// -------------------- Get OTP by user & purpose  --------------------

OTP.getByUserAndPurpose = async (userId, purpose) => {
  const [rows] = await db.query(
    "SELECT * FROM otp WHERE userId=? AND purpose=? LIMIT 1",
    [userId, purpose]
  );
  return rows[0];
};

//  -------------------- Delete OTP  --------------------
OTP.delete = async (userId, purpose) => {
  await db.query("DELETE FROM otp WHERE userId=? AND purpose=?", [userId, purpose]);
};

module.exports = OTP;
