const express = require('express');
const Event = require('../models/Event');

const router = express.Router();

router.get('/events-all', async (req, res) => {
  try {
    const events = await Event.find().populate('organizer', 'name email');
    res.json({ success: true, data: events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router; 