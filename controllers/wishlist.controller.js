const db = require("../config/db.config");
const Wishlist = require("../models/wishlist.model");

// ----------------- Add to wishlist ----------------
exports.addToWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { propertyId } = req.body;
    if (!propertyId) return res.status(400).json({ status: 400, message: "propertyId is required" });

    const item = await Wishlist.add({ userId, propertyId });
    res.status(200).json({ status: 200, message: "Added to wishlist", item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 500, message: err.message });
  }
};

// ------------------ Get user wishlist ----------------
exports.getWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    let { page = 1, limit = 10, search = "", sortBy = "asc", priceMin = 0, priceMax = 999999999 } = req.query;

    page = parseInt(page);
    limit = parseInt(limit);
    const offset = (page - 1) * limit;
    const order = sortBy.toLowerCase() === "desc" ? "DESC" : "ASC";
    const searchQuery = `%${search}%`;

    const [items] = await Wishlist.getAll(userId, { page, limit, searchQuery, priceMin, priceMax, order });

    res.status(200).json({
      status: 200,
      message: "Wishlist fetched successfully",
      page,
      limit,
      wishlist: items
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 500, message: err.message });
  }
};


// -------------------- Remove from wishlist --------------------

exports.deleteWishlistItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { wishlistId, propertyId } = req.body;

    let deletedItem;

    if (req.user.role === "admin" && wishlistId) {
      deletedItem = await Wishlist.deleteByIdAdmin(wishlistId);
    } else if (propertyId) {
      deletedItem = await Wishlist.deleteByProperty(userId, propertyId);
    } else {
      return res.status(400).json({ status: 400, message: "Provide propertyId (user) or wishlistId (admin)" });
    }

    res.status(200).json({ status: 200, message: "Wishlist item deleted successfully", data: deletedItem });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 500, message: err.message });
  }
};
