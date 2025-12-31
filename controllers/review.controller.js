const db = require("../config/db.config"); 
const Review = require("../models/review.model");


// ---------------------- CREATE REVIEW ----------------------
exports.createReview = async (req, res) => {
  try {
    const { propertyId, rating, comment, isOwner } = req.body;
    const reviewerId = req.user.id;

    // 12-hour restriction
    const recentReviews = await Review.getByProperty(propertyId);
    const alreadyReviewed = recentReviews.some(
      (r) =>
        r.reviewerId === reviewerId &&
        new Date(r.created_at) >= new Date(Date.now() - 12 * 60 * 60 * 1000)
    );
    if (alreadyReviewed) {
      return res
        .status(400)
        .json({ status: 400, message: "12 hours in between reviews." });
    }

    // Create review
    const review = await Review.create({
      propertyId,
      reviewerId,
      rating,
      comment,
      isOwner,
    });

    // Update user's recentReviewCount
    const [recentCountRows] = await db.execute(
      "SELECT COUNT(*) AS count FROM reviews WHERE reviewerId=? AND created_at >= DATE_SUB(NOW(), INTERVAL 12 HOUR)",
      [reviewerId]
    );
    await db.execute(
      "UPDATE users SET recentReviewCount=?, lastReviewedAt=NOW() WHERE id=?",
      [recentCountRows[0].count, reviewerId]
    );

    res
      .status(200)
      .json({ status: 200, message: "Review successfully created", review });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 500, message: err.message });
  }
};

// ---------------------- GET REVIEW STATS BY PROPERTY ----------------------
exports.getReviewStats = async (req, res) => {
  try {
    const propertyId = req.params.id;
    const stats = await Review.getStats(propertyId);
    res.status(200).json({ status: 200, message: "Review stats fetched", stats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 500, message: err.message });
  }
};

// ---------------------- GET ALL REVIEWS BY PROPERTY ----------------------
exports.getReviews = async (req, res) => {
  try {
    const propertyId = req.params.id;
    const reviews = await Review.getByProperty(propertyId);
    res.status(200).json({ status: 200, reviews });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 500, message: err.message });
  }
};

// ---------------------- UPDATE REVIEW ----------------------
exports.updateReview = async (req, res) => {
  try {
    const reviewId = req.params.id;
    const { rating, comment, isOwner } = req.body;

    // Fetch review
    const reviews = await Review.getByProperty(req.body.propertyId);
    const review = reviews.find((r) => r.id == reviewId);
    if (!review)
      return res.status(404).json({ status: 404, message: "Review not found" });

    if (review.reviewerId !== req.user.id) {
      return res.status(403).json({ status: 403, message: "Not authorized" });
    }

    const updated = await Review.update(reviewId, { rating, comment, isOwner });
    res
      .status(200)
      .json({ status: 200, message: "Review updated", review: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 500, message: err.message });
  }
};

// ---------------------- DELETE REVIEW ----------------------
exports.deleteReview = async (req, res) => {
  try {
    const reviewId = req.params.id;
    const reviews = await Review.getByProperty(req.body.propertyId);
    const review = reviews.find((r) => r.id == reviewId);
    if (!review)
      return res.status(404).json({ status: 404, message: "Review not found" });

    if (review.reviewerId !== req.user.id) {
      return res.status(403).json({ status: 403, message: "Not authorized" });
    }
    await Review.delete(reviewId);

    // Recalculate recentReviewCount
    const [recentCountRows] = await db.execute(
      "SELECT COUNT(*) AS count FROM reviews WHERE reviewerId=? AND created_at >= DATE_SUB(NOW(), INTERVAL 12 HOUR)",
      [review.reviewerId]
    );
    await db.execute(
      "UPDATE users SET recentReviewCount=? WHERE id=?",
      [recentCountRows[0].count, review.reviewerId]
    );

    res
      .status(200)
      .json({ status: 200, message: "Review deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 500, message: err.message });
  }
};
