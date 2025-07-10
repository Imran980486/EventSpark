const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/auth");
const {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  uploadEventImage,
} = require("../services/eventServices");

const Event = require("../models/Event");

// GET /api/events/raw - Get all events with organizer populated (without service layer)
router.get("/raw", async (req, res) => {
  try {
    const events = await Event.find().populate("createdBy", "name email");
    const eventsWithOrganizer = events.map((ev) => ({
      ...ev.toObject(),
      organizer: ev.createdBy,
    }));
    res.json({ success: true, events: eventsWithOrganizer });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/events/organizer/:organizerId - Get events for a specific organizer
router.get("/organizer/:organizerId", async (req, res) => {
  try {
    const events = await Event.find({
      createdBy: req.params.organizerId,
    }).populate("createdBy", "name email");
    const eventsWithOrganizer = events.map((ev) => ({
      ...ev.toObject(),
      organizer: ev.createdBy,
    }));
    res.json({ success: true, events: eventsWithOrganizer });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/events
router.post("/", verifyToken, uploadEventImage, createEvent);

// GET /api/events
router.get("/", verifyToken, getEvents);

// GET /api/events/:id
router.get("/:id", verifyToken, getEventById);

// PUT /api/events/:id
router.put("/:id", verifyToken, uploadEventImage, updateEvent);

// DELETE /api/events/:id
router.delete("/:id", verifyToken, deleteEvent);

module.exports = router;
