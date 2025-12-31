const db = require("../config/db.config");
const uploadImage = require("../middleware/uploadImage");
const path = require("path");
const Property = require("../models/property.model");

// -------------------- Create Property (owner/admin only) --------------------
exports.addProperty = async (req, res) => {
  try {
    if (req.user.role !== "admin" && req.user.role !== "owner") {
      return res.status(403).json({ status: 403, message: "Only owners or admins can add properties" });
    }
    if (!req.file) return res.status(400).json({ status: 400, message: "Property image required" });

    const propertyId = await Property.create({
      ownerId: req.user.id,
      title: req.body.title,
      description: req.body.description,
      address: req.body.address,
      price: req.body.price,
      lat: req.body.lat,
      longitude: req.body.longitude,
      profileImage: `/${req.file.path.replace(/\\/g, "/")}`
    });

    const property = await Property.getById(propertyId);
    res.status(200).json({ status: 200, message: "Property created successfully", property });
  } catch (error) {
    res.status(500).json({ status: 500, message: error.message });
  }
};

// -------------------- Update Property --------------------
exports.updateProperty = async (req, res) => {
  try {
    const property = await Property.getById(req.params.id);
    if (!property) return res.status(404).json({ status: 404, message: "Property not found" });

    if (req.user.role !== "admin" && req.user.id !== property.ownerId) {
      return res.status(403).json({ status: 403, message: "Permission denied" });
    }

    const updates = {
      title: req.body.title ?? property.title,
      description: req.body.description ?? property.description,
      address: req.body.address ?? property.address,
      price: req.body.price ?? property.price,
      lat: req.body.lat ?? property.lat,
      longitude: req.body.longitude ?? property.longitude,
      profileImage: req.file ? `/${req.file.path}` : property.profileImage
    };

    const updatedProperty = await Property.update(req.params.id, updates);
    res.status(200).json({ status: 200, message: "Property updated", property: updatedProperty });
  } catch (error) {
    res.status(500).json({ status: 500, message: error.message });
  }
};

// -------------------- Delete Property --------------------
exports.deleteProperty = async (req, res) => {
  try {
    const property = await Property.getById(req.params.id);
    if (!property) return res.status(404).json({ status: 404, message: "Property not found" });
    if (req.user.role !== "admin" && req.user.id !== property.ownerId) {
      return res.status(403).json({ status: 403, message: "Permission denied" });
    }

    await Property.delete(req.params.id);
    res.status(200).json({ status: 200, message: "Property deleted successfully" });
  } catch (error) {
    res.status(500).json({ status: 500, message: error.message });
  }
};

// -------------------- Get All Properties --------------------
exports.getAllProperties = async (req, res) => {
  try {
    const result = await Property.getAll(req.query);
    res.status(200).json({ status: 200, ...result, page: req.query.page || 1, limit: req.query.limit || 10 });
  } catch (error) {
    res.status(500).json({ status: 500, message: error.message });
  }
};

// -------------------- Get Property by ID --------------------
exports.getPropertyById = async (req, res) => {
  try {
    const property = await Property.getById(req.params.id);
    if (!property) return res.status(404).json({ status: 404, message: "Property not found" });
    res.status(200).json({ status: 200, property });
  } catch (error) {
    res.status(500).json({ status: 500, message: error.message });
  }
};

// -------------------- Change Visibility --------------------
exports.changeVisibility = async (req, res) => {
  try {
    const { id, active } = req.body;
    if (active === undefined || !id) return res.status(400).json({ status: 400, message: "id and active required" });

    const property = await Property.getById(id);
    if (!property) return res.status(404).json({ status: 404, message: "Property not found" });
    if (req.user.role !== "admin" && req.user.id !== property.ownerId) {
      return res.status(403).json({ status: 403, message: "Permission denied" });
    }

    const updatedProperty = await Property.changeVisibility(id, active);
    res.status(200).json({ status: 200, message: "Visibility updated", property: updatedProperty });
  } catch (error) {
    res.status(500).json({ status: 500, message: error.message });
  }
};

