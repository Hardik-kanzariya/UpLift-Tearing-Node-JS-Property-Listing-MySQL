const db = require("../config/db.config");

const Property = {};

//  -------------------- Create a property --------------------
Property.create = async ({ ownerId, title, description, address, price, lat, longitude, profileImage }) => {
  const [result] = await db.execute(
    `INSERT INTO properties (ownerId, title, description, address, price, lat, longitude, profileImage, active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, TRUE, NOW(), NOW())`,
    [ownerId, title, description, address, price, lat, longitude, profileImage]
  );
  return result.insertId;
};

//  -------------------- Get all properties with owner info --------------------
Property.getAll = async ({ page = 1, limit = 10, search = "", sortBy = "asc", priceMin = 0, priceMax = 999999999 }) => {
  const offset = (page - 1) * limit;
  const order = sortBy.toLowerCase() === "desc" ? "DESC" : "ASC";
  const searchQuery = `%${search}%`;

  const [properties] = await db.execute(
    `SELECT p.*, u.username AS ownerName, u.email AS ownerEmail
     FROM properties p
     JOIN users u ON p.ownerId = u.id
     WHERE (p.title LIKE ? OR p.description LIKE ? OR p.address LIKE ?)
       AND p.price BETWEEN ? AND ?
     ORDER BY p.title ${order}
     LIMIT ? OFFSET ?`,
    [searchQuery, searchQuery, searchQuery, priceMin, priceMax, limit, offset]
  );

  const [countRows] = await db.execute(
    `SELECT COUNT(*) AS total FROM properties p
     WHERE (p.title LIKE ? OR p.description LIKE ? OR p.address LIKE ?)
       AND p.price BETWEEN ? AND ?`,
    [searchQuery, searchQuery, searchQuery, priceMin, priceMax]
  );

  return { properties, totalCount: countRows[0].total };
};

//  -------------------- Get property ID  --------------------
Property.getById = async (id) => {
  const [rows] = await db.execute(
    `SELECT p.*, u.username AS ownerName, u.email AS ownerEmail
     FROM properties p
     JOIN users u ON p.ownerId = u.id
     WHERE p.id=?`,
    [id]
  );
  return rows[0];
};

//  -------------------- Update property --------------------
Property.update = async (id, updates) => {
  const fields = Object.keys(updates);
  const values = Object.values(updates);
  const setQuery = fields.map(f => `${f}=?`).join(",");
  await db.execute(`UPDATE properties SET ${setQuery}, updated_at=NOW() WHERE id=?`, [...values, id]);
  return Property.getById(id);
};

//  -------------------- Soft delete property --------------------
Property.delete = async (id) => {
  await db.execute(`UPDATE properties SET active=0, updated_at=NOW() WHERE id=?`, [id]);
};

//   -------------------- Change visibility --------------------
Property.changeVisibility = async (id, active) => {
  const activeValue = active ? 1 : 0;
  await db.execute(`UPDATE properties SET active=?, updated_at=NOW() WHERE id=?`, [activeValue, id]);
  return Property.getById(id);
};

//   -------------------- Get all properties of a specific owner  --------------------
Property.getByOwner = async (ownerId, { page = 1, limit = 10, search = "", sortBy = "asc", priceMin = 0, priceMax = 999999999 }) => {
  const offset = (page - 1) * limit;
  const order = sortBy.toLowerCase() === "desc" ? "DESC" : "ASC";
  const searchQuery = `%${search}%`;

  const [properties] = await db.execute(
    `SELECT * FROM properties
     WHERE ownerId = ? AND (title LIKE ? OR description LIKE ? OR address LIKE ?)
       AND price BETWEEN ? AND ?
     ORDER BY title ${order} 
     LIMIT ? OFFSET ?`,
    [ownerId, searchQuery, searchQuery, searchQuery, priceMin, priceMax, limit, offset]
  );

  const [countRows] = await db.execute(
    `SELECT COUNT(*) AS total FROM properties
     WHERE ownerId = ? AND (title LIKE ? OR description LIKE ? OR address LIKE ?)
       AND price BETWEEN ? AND ?`,
    [ownerId, searchQuery, searchQuery, searchQuery, priceMin, priceMax]
  );

  return { properties, totalCount: countRows[0].total };
};



module.exports = Property;
