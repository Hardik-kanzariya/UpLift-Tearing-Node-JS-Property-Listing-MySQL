const db = require("../config/db.config");

const Inquiry = {};

// -------------------- Send Inquiry / Message --------------------

Inquiry.send = async ({ propertyId, from, to, message }) => {
  const [result] = await db.execute(
    "INSERT INTO inquiries (propertyId, `from`, `to`, message, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW())",
    [propertyId, from, to, message]
  );

  // Return full inserted row
  const [rows] = await db.execute("SELECT * FROM inquiries WHERE id=?", [result.insertId]);
  return rows[0];
};

// -------------------- Get Messages Between Two Users for a Property --------------------

Inquiry.getMessages = async ({ propertyId, fromUserId, toUserId }) => {
  const [messages] = await db.execute(
    `SELECT i.*, u1.username AS fromName, u2.username AS toName
     FROM inquiries i
     JOIN users u1 ON i.\`from\` = u1.id
     JOIN users u2 ON i.\`to\` = u2.id
     WHERE i.propertyId = ? 
       AND ((i.\`from\` = ? AND i.\`to\` = ?) OR (i.\`from\` = ? AND i.\`to\` = ?))
     ORDER BY i.created_at ASC`,
    [propertyId, fromUserId, toUserId, toUserId, fromUserId]
  );
  return messages;
};

// -------------------- Get Inquiry ID --------------------

Inquiry.getById = async (id) => {
  const [rows] = await db.execute("SELECT * FROM inquiries WHERE id=?", [id]);
  return rows[0];
};

// -------------------- Update Inquiry / Message --------------------

Inquiry.update = async (id, message) => {
  await db.execute(
    "UPDATE inquiries SET message=?, updated_at=NOW() WHERE id=?",
    [message, id]
  );

  const [rows] = await db.execute("SELECT * FROM inquiries WHERE id=?", [id]);
  return rows[0];
};

// -------------------- Delete Inquiry / Message --------------------

Inquiry.delete = async (id) => {
  await db.execute("DELETE FROM inquiries WHERE id=?", [id]);
};

module.exports = Inquiry;
