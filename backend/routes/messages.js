const express = require("express");
const Message = require("../models/Message");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

// ─── POST /api/messages  (public — contact form) ─────────────────────────────
router.post("/", async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const newMessage = await Message.create({ name, email, subject, message });
    res.status(201).json({
      message: "Message received! We'll get back to you soon.",
      id: newMessage._id,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── GET /api/messages  (admin only — view all inbox messages) ───────────────
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── DELETE /api/messages/:id  (admin only) ──────────────────────────────────
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    await Message.findByIdAndDelete(req.params.id);
    res.json({ message: "Message deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
