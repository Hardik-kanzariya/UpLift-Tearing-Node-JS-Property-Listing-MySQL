const db = require("../config/db.config");

// -------------------- User Analytics --------------------
exports.userAnalytics = async (req, res) => {
  try {
    const [[{ totalUsers }]] = await db.execute("SELECT COUNT(*) AS totalUsers FROM users");
    const [[{ activeUsers }]] = await db.execute("SELECT COUNT(*) AS activeUsers FROM users WHERE isActive=1");
    const [[{ admins }]] = await db.execute("SELECT COUNT(*) AS admins FROM users WHERE role='admin'");
    const [[{ regularUsers }]] = await db.execute("SELECT COUNT(*) AS regularUsers FROM users WHERE role='user'");

    const [recent] = await db.execute(
      "SELECT * FROM users WHERE created_at >= ? ORDER BY created_at DESC LIMIT 20",
      [getLastDate(1)]
    );

    res.status(200).json({
      status: 200,
      message: "User analytics fetched successfully",
      data: {
        overview: { totalUsers, activeUsers, admins, regularUsers },
        recent: { count: recent.length, users: recent }
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 500, message: "Failed to fetch user analytics: " + err.message });
  }
};


// -------------------- Inquiry Analytics --------------------
exports.inquiryAnalytics = async (req, res) => {
  try {
    const [[{ total }], [{ open }], [{ closed }]] = await Promise.all([
      db.execute("SELECT COUNT(*) AS total FROM inquiries"),
      db.execute("SELECT COUNT(*) AS open FROM inquiries WHERE status='open'"),
      db.execute("SELECT COUNT(*) AS closed FROM inquiries WHERE status='closed'")
    ]);

    const [recent] = await db.execute(
      "SELECT * FROM inquiries WHERE created_at >= ? ORDER BY created_at DESC LIMIT 20",
      [getLastDate(1)]
    );

    res.status(200).json({
      status: 200,
      message: "Inquiry analytics fetched successfully",
      data: {
        overview: { total, open, closed },
        recent: { count: recent.length, inquiries: recent }
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 500, message: "Failed to fetch inquiry analytics: " + err.message });
  }
};


// -------------------- Property Analytics --------------------
exports.propertiesAnalytics = async (req, res) => {
  try {
    const [[{ total }], [{ available }], [{ sold }]] = await Promise.all([
      db.execute("SELECT COUNT(*) AS total FROM properties"),
      db.execute("SELECT COUNT(*) AS available FROM properties WHERE status='available'"),
      db.execute("SELECT COUNT(*) AS sold FROM properties WHERE status='sold'")
    ]);

    const [recent] = await db.execute(
      "SELECT * FROM properties WHERE created_at >= ? ORDER BY created_at DESC LIMIT 20",
      [getLastDate(1)]
    );

    res.status(200).json({
      status: 200,
      message: "Property analytics fetched successfully",
      data: {
        overview: { totalProperties: total, availableProperties: available, soldProperties: sold },
        recent: { count: recent.length, properties: recent }
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 500, message: "Failed to fetch property analytics: " + err.message });
  }
};

// -------------------- Wishlist Analytics --------------------
exports.wishlistAnalytics = async (req, res) => {
  try {
    const [[{ totalItems }]] = await db.execute("SELECT COUNT(*) AS totalItems FROM wishlist");
    const [[{ uniqueUsers }]] = await db.execute("SELECT COUNT(DISTINCT userId) AS uniqueUsers FROM wishlist");
    const [[{ uniqueProperties }]] = await db.execute("SELECT COUNT(DISTINCT propertyId) AS uniqueProperties FROM wishlist");

    const [recent] = await db.execute(
      "SELECT * FROM wishlist WHERE created_at >= ? ORDER BY created_at DESC LIMIT 20",
      [getLastDate(1)]
    );

    res.status(200).json({
      status: 200,
      message: "Wishlist analytics fetched successfully",
      data: {
        overview: { totalItems, uniqueUsers, uniqueProperties },
        recent: { count: recent.length, wishlists: recent }
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 500, message: "Failed to fetch wishlist analytics: " + err.message });
  }
};
