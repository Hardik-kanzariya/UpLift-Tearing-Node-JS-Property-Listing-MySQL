const db = require('../config/db.config');

const Wishlist = {};

//  -------------------- Add item to wishlist  --------------------
Wishlist.add = async ({ userId, propertyId }) => {
  // Prevent duplicate entries
  const [existing] = await db.execute(
    'SELECT * FROM wishlist WHERE userId=? AND propertyId=?',
    [userId, propertyId]
  );
  if (existing.length) return existing[0];

  const [result] = await db.execute(
    'INSERT INTO wishlist (userId, propertyId, created_at) VALUES (?, ?, NOW())',
    [userId, propertyId]
  );

  const [rows] = await db.execute(
    'SELECT w.id AS wishlistId, p.* FROM wishlist w JOIN properties p ON w.propertyId = p.id WHERE w.id=?',
    [result.insertId]
  );

  return rows[0];
};

//  -------------------- Get wishlist items for a user  --------------------
Wishlist.getAll = async (userId) => {
  const [rows] = await db.execute(
    `SELECT w.id AS wishlistId, p.* 
     FROM wishlist w 
     JOIN properties p ON w.propertyId = p.id 
     WHERE w.userId = ? 
     ORDER BY w.created_at DESC`,
    [userId]
  );
  return rows;
};

//  -------------------- Remove item from wishlist  --------------------
Wishlist.delete = async (id, userId) => {
  await db.execute(
    'DELETE FROM wishlist WHERE id=? AND userId=?',
    [id, userId]
  );
};

module.exports = Wishlist;
