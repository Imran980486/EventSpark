const express = require('express');
const { body, validationResult } = require('express-validator');
const Event = require('../models/Event');
const { auth, requireOrganizer } = require('../middleware/auth');

const router = express.Router();

const validateEvent = [
  body('title').notEmpty().withMessage('Title is required'),
  body('date')
    .notEmpty().withMessage('Date is required')
    .isISO8601().withMessage('Date must be in YYYY-MM-DD format')
    .custom((value) => {
      const today = new Date();
      const eventDate = new Date(value);
      if (eventDate < today.setHours(0,0,0,0)) {
        throw new Error('Event date cannot be in the past');
      }
      return true;
    }),
  body('time')
    .notEmpty().withMessage('Time is required')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/).withMessage('Time must be in HH:mm or HH:mm:ss format'),
  body('location').notEmpty().withMessage('Location is required'),
  body('ticketQuantity')
    .isInt({ min: 1 }).withMessage('Ticket quantity must be at least 1'),
  body('ticketPrice')
    .isFloat({ min: 0 }).withMessage('Ticket price must be at least 0'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errors.array(),
      });
    }
    next();
  }
];

// Create event
router.post('/events', auth, requireOrganizer, validateEvent, async (req, res) => {
  try {
    const { title, description, date, time, location, ticketQuantity, ticketPrice } = req.body;
    const event = new Event({
      title,
      description,
      date,
      time,
      location,
      ticketQuantity,
      availableTickets: ticketQuantity,
      ticketPrice,
      organizer: req.user._id
    });
    await event.save();
    res.status(201).json({ success: true, data: event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update event
router.put('/events/:id', auth, requireOrganizer, validateEvent, async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organizer: req.user._id });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    const ticketsSold = event.ticketQuantity - event.availableTickets;
    if (req.body.ticketQuantity !== undefined && req.body.ticketQuantity < ticketsSold) {
      return res.status(400).json({ success: false, message: 'Ticket quantity cannot be less than tickets already sold' });
    }
    Object.assign(event, req.body);
    if (req.body.ticketQuantity !== undefined) {
      event.availableTickets = req.body.ticketQuantity - ticketsSold;
    }
    await event.save();
    res.json({ success: true, data: event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Delete event
router.delete('/events/:id', auth, requireOrganizer, async (req, res) => {
  try {
    const event = await Event.findOneAndDelete({ _id: req.params.id, organizer: req.user._id });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get my events
router.get('/events', auth, requireOrganizer, async (req, res) => {
  try {
    const events = await Event.find({ organizer: req.user._id });
    res.json({ success: true, data: events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router; 