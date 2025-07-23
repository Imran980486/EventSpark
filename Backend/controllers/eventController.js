const Event = require("../models/Events");
const multer = require("multer");
const multerS3 = require("multer-s3");
const AWS = require("aws-sdk");

// AWS S3 config
AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || "dummy",
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "dummy",
  region: process.env.AWS_REGION || "us-east-1",
});

const s3 = new AWS.S3();

const upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.S3_BUCKET || "your-bucket-name",
    acl: "public-read",
    metadata: function (req, file, cb) {
      cb(null, { fieldName: file.fieldname });
    },
    key: function (req, file, cb) {
      cb(null, `event-images/${Date.now().toString()}-${file.originalname}`);
    },
  }),
});

const uploadEventImage = upload.single("image");

const createEvent = async (req, res) => {
  try {
    const eventData = {
      ...req.body,
      createdBy: req.userId,
    };
    if (req.file && req.file.location) {
      eventData.image = req.file.location;
    }

    const event = new Event(eventData);
    await event.save();
    res.status(201).json({ success: true, event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getEvents = async (req, res) => {
  try {
    const events = await Event.find().populate("createdBy", "name email");
    res.json({ success: true, events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      "createdBy",
      "name email"
    );
    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }
    res.json({ success: true, event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    Object.assign(event, req.body);
    if (req.file && req.file.location) {
      event.image = req.file.location;
    }

    await event.save();
    res.json({ success: true, event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }
    res.json({ success: true, message: "Event deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const sellTickets = async (req, res) => {
  try {
    const { quantity = 1 } = req.body;
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    const availableSeats = event.totalSeats - event.soldTickets;
    if (quantity > availableSeats) {
      return res.status(400).json({
        success: false,
        message: `Only ${availableSeats} seats available`,
      });
    }

    let ticketPrice = event.ticketPrice;
    if (event.dynamicPricing.enabled) {
      const currentAvailableSeats = availableSeats - quantity;
      for (const rule of event.dynamicPricing.rules) {
        if (currentAvailableSeats <= rule.threshold) {
          ticketPrice = ticketPrice * (1 + rule.percentage / 100);
        }
      }
      ticketPrice = Math.round(ticketPrice * 100) / 100;
    }

    event.soldTickets += quantity;
    event.revenue = event.soldTickets * event.ticketPrice;
    await event.save();

    res.json({
      success: true,
      data: {
        event,
        soldQuantity: quantity,
        ticketPrice: ticketPrice,
        totalRevenue: event.revenue,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  sellTickets,
  uploadEventImage,
};
