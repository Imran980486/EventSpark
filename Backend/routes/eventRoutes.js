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
//test
const Event = require("../models/Events");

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

/**
 * @swagger
 * /api/events:
 *   post:
 *     summary: Create a new event
 *     description: Create a new event (organizers only)
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *               - date
 *               - time
 *               - venue
 *               - category
 *               - totalSeats
 *               - ticketPrice
 *             properties:
 *               name:
 *                 type: string
 *                 description: Event name
 *                 example: "Tech Conference 2024"
 *               description:
 *                 type: string
 *                 description: Event description
 *                 example: "Annual technology conference featuring industry leaders"
 *               date:
 *                 type: string
 *                 format: date
 *                 description: Event date (YYYY-MM-DD)
 *                 example: "2024-12-15"
 *               time:
 *                 type: string
 *                 description: Event time (HH:MM)
 *                 example: "09:00"
 *               venue:
 *                 type: string
 *                 description: Event venue
 *                 example: "Convention Center"
 *               category:
 *                 type: string
 *                 description: Event category
 *                 example: "Technology"
 *               totalSeats:
 *                 type: number
 *                 description: Total available seats
 *                 example: 100
 *               ticketPrice:
 *                 type: number
 *                 description: Ticket price
 *                 example: 50.00
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Event image file
 *     responses:
 *       201:
 *         description: Event created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Event created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     event:
 *                       $ref: '#/components/schemas/Event'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *   get:
 *     summary: Get all events
 *     description: Retrieve all events with optional filtering
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, approved, rejected, cancelled]
 *         description: Filter events by status
 *         example: "approved"
 *     responses:
 *       200:
 *         description: Events retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     events:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Event'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/", verifyToken, uploadEventImage, createEvent);
router.get("/", verifyToken, getEvents);

/**
 * @swagger
 * /api/events/{id}:
 *   get:
 *     summary: Get event by ID
 *     description: Retrieve a specific event by its ID
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Event ID
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Event retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     event:
 *                       $ref: '#/components/schemas/Event'
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *   put:
 *     summary: Update event
 *     description: Update an existing event (organizers only)
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Event ID
 *         example: "507f1f77bcf86cd799439011"
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Event name
 *                 example: "Updated Tech Conference 2024"
 *               description:
 *                 type: string
 *                 description: Event description
 *               date:
 *                 type: string
 *                 format: date
 *                 description: Event date (YYYY-MM-DD)
 *               time:
 *                 type: string
 *                 description: Event time (HH:MM)
 *               venue:
 *                 type: string
 *                 description: Event venue
 *               category:
 *                 type: string
 *                 description: Event category
 *               totalSeats:
 *                 type: number
 *                 description: Total available seats
 *               ticketPrice:
 *                 type: number
 *                 description: Ticket price
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Event image file
 *     responses:
 *       200:
 *         description: Event updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Event updated successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     event:
 *                       $ref: '#/components/schemas/Event'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *   delete:
 *     summary: Delete event
 *     description: Delete an event (organizers only)
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Event ID
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Event deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Event deleted successfully"
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/:id", verifyToken, getEventById);
router.put("/:id", verifyToken, uploadEventImage, updateEvent);
router.delete("/:id", verifyToken, deleteEvent);

// PUT /api/events/:id/deny - Admin deny event request
router.put("/:id/deny", verifyToken, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    // Check if user is admin
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can deny events",
      });
    }

    // Check if event is pending
    if (event.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending events can be denied",
      });
    }

    // Update event status to cancelled
    event.status = "cancelled";
    event.cancelledAt = new Date();
    event.cancelledBy = req.user.id;
    await event.save();

    res.json({
      success: true,
      message: "Event denied successfully",
      data: event,
    });
  } catch (error) {
    console.error("Error denying event:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// POST /api/events/:id/sell-tickets - Simulate selling tickets (for testing)
router.post("/:id/sell-tickets", verifyToken, async (req, res) => {
  try {
    const { quantity = 1 } = req.body;
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    // Check if enough seats are available
    const availableSeats = event.totalSeats - event.soldTickets;
    if (quantity > availableSeats) {
      return res.status(400).json({
        success: false,
        message: `Only ${availableSeats} seats available`,
      });
    }

    // Calculate ticket price based on dynamic pricing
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

    // Update event with sold tickets and revenue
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
});

module.exports = router;
