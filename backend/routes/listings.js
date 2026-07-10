const express = require("express");
const Listing = require("../models/Listing");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

// ─── GET /api/listings  (public) ────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const listings = await Listing.find().sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── GET /api/listings/:id  (public) ────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/listings  (admin only) ───────────────────────────────────────
router.post("/", protect, adminOnly, async (req, res) => {
  const { title, category, description, price, unit, image } = req.body;

  if (!title || !category || !description || !price) {
    return res.status(400).json({ message: "title, category, description, and price are required" });
  }

  try {
    const listing = await Listing.create({ title, category, description, price, unit, image });
    res.status(201).json(listing);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ─── PUT /api/listings/:id  (admin only) ────────────────────────────────────
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const updated = await Listing.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: "Listing not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ─── DELETE /api/listings/:id  (admin only) ─────────────────────────────────
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const deleted = await Listing.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Listing not found" });
    res.json({ message: "Listing deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
