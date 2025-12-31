const db = require("../config/db.config");

const Review = {};

// -------------------- Create Review --------------------

Review.create = async ({ propertyId, reviewerId, rating, comment, isOwner }) => {
  const [result] = await db.execute(
    `INSERT INTO reviews (propertyId, reviewerId, rating, comment, isOwner, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
    [propertyId, reviewerId, rating, comment, isOwner ? 1 : 0]
  );

  const [rows] = await db.execute("SELECT * FROM reviews WHERE id=?", [result.insertId]);
  return rows[0];
};

// -------------------- Get All Reviews for a Property --------------------

Review.getByProperty = async (propertyId) => {
  const [rows] = await db.execute(
    `SELECT r.*, u.username, u.email 
     FROM reviews r 
     LEFT JOIN users u ON u.id = r.reviewerId
     WHERE r.propertyId = ? 
     ORDER BY r.created_at DESC`,
    [propertyId]
  );
  return rows;
};

// -------------------- Get Review Stats --------------------

Review.getStats = async (propertyId) => {
  const [reviews] = await db.execute(
    `SELECT r.*, u.username, u.email 
     FROM reviews r 
     LEFT JOIN users u ON u.id = r.reviewerId
     WHERE r.propertyId = ?`,
    [propertyId]
  );

  if (!reviews.length) {
    return {
      averageRating: 0,
      ownerReviewCount: 0,
      userReviewCount: 0,
      ownerToUserRatio: "N/A",
      uniqueUserCount: 0,
      uniqueUsers: []
    };
  }

  const avgRating = parseFloat((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(2));
  const ownerReviewCount = reviews.filter(r => r.isOwner === 1).length;
  const userReviewCount = reviews.filter(r => r.isOwner === 0).length;
  const ownerToUserRatio = userReviewCount > 0 ? (ownerReviewCount / userReviewCount).toFixed(2) : "N/A";

  const uniqueUsersMap = {};
  reviews.forEach(r => {
    if (r.reviewerId) {
      uniqueUsersMap[r.reviewerId] = { id: r.reviewerId, username: r.username, email: r.email };
    }
  });

  return {
    averageRating: avgRating,
    ownerReviewCount,
    userReviewCount,
    ownerToUserRatio,
    uniqueUserCount: Object.keys(uniqueUsersMap).length,
    uniqueUsers: Object.values(uniqueUsersMap)
  };
};

// -------------------- Update Review --------------------
Review.update = async (id, { rating, comment, isOwner }) => {
  const fields = [];
  const values = [];

  if (rating !== undefined) { fields.push("rating=?"); values.push(rating); }
  if (comment !== undefined) { fields.push("comment=?"); values.push(comment); }
  if (isOwner !== undefined) { fields.push("isOwner=?"); values.push(isOwner ? 1 : 0); }

  if (!fields.length) return null;

  values.push(id);
  await db.execute(`UPDATE reviews SET ${fields.join(", ")}, updated_at=NOW() WHERE id=?`, values);

  const [rows] = await db.execute("SELECT * FROM reviews WHERE id=?", [id]);
  return rows[0];
};

// -------------------- Delete Review --------------------
Review.delete = async (id) => {
  await db.execute("DELETE FROM reviews WHERE id=?", [id]);
};

module.exports = Review;
