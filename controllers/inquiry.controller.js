const db = require("../config/db.config");
const Inquiry = require("../models/inquiry.model");

// ---------------- Send message --------------------
exports.sendMessage = async (req, res) => {
  try {
    const { propertyId, message } = req.body;
    if (!propertyId || !message) return res.status(400).json({ status: 400, message: "PropertyId and message are required" });

    const fromUserId = req.user.id;
    const [propertyRows] = await db.execute("SELECT ownerId FROM properties WHERE id=?", [propertyId]);
    if (!propertyRows.length) return res.status(404).json({ status: 404, message: "Property not found" });

    const toUserId = propertyRows[0].ownerId;
    if (fromUserId === toUserId) return res.status(400).json({ status: 400, message: "You cannot send a message to your own property" });

    const inquiry = await Inquiry.send({ propertyId, from: fromUserId, to: toUserId, message });
    res.status(200).json({ status: 200, message: "Message sent successfully", inquiry });

  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 500, message: err.message });
  }
};


// ------------------ Get messages -----------------
exports.getMessages = async (req, res) => {
  try {
    const { propertyId, toUserId } = req.body;
    const fromUserId = req.user.id;
    if (!propertyId || !toUserId) return res.status(400).json({ status: 400, message: "propertyId and toUserId are required" });

    const messages = await Inquiry.getMessages({ propertyId, fromUserId, toUserId });
    if (!messages.length) return res.status(404).json({ status: 404, message: "Chat not found" });

    res.status(200).json({ status: 200, message: "Chat fetched successfully", chat: messages });

  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 500, message: err.message });
  }
};

// -------------- Update message --------------
exports.updateMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;
    if (!message) return res.status(400).json({ status: 400, message: "Message content is required" });

    const msg = await Inquiry.getById(id);
    if (!msg) return res.status(404).json({ status: 404, message: "Message not found" });

    if (req.user.role !== "admin" && msg.from !== req.user.id && msg.to !== req.user.id)
      return res.status(403).json({ status: 403, message: "You do not have permission" });

    const updated = await Inquiry.update(id, message);
    res.status(200).json({ status: 200, message: "Message updated successfully", data: updated });

  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 500, message: err.message });
  }
};


// --------------- Delete message ---------------
exports.deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const msg = await Inquiry.getById(id);
    if (!msg) return res.status(404).json({ status: 404, message: "Message not found" });

    if (req.user.role !== "admin" && msg.from !== req.user.id)
      return res.status(403).json({ status: 403, message: "You do not have permission" });

    await Inquiry.delete(id);
    res.status(200).json({ status: 200, message: "Message deleted successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 500, message: err.message });
  }
};