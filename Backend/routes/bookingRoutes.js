const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Booking = require("../models/Booking");
const Event = require("../models/Events");
const User = require("../models/User");
const {
  sendBookingConfirmationEmail,
  sendConsolidatedBookingEmail,
} = require("../services/emailService");

/**
 * @swagger
 * /api/bookings/event/{eventId}/seats:
 *   get:
 *     summary: Get available seats for an event
 *     description: Retrieve all seats for an event with their availability status
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *         description: Event ID
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Available seats retrieved successfully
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
 *                     availableSeats:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           seatNumber:
 *                             type: string
 *                             example: "A1"
 *                           isAvailable:
 *                             type: boolean
 *                             example: true
 *                     totalSeats:
 *                       type: number
 *                       example: 100
 *                     soldTickets:
 *                       type: number
 *                       example: 25
 *                     currentPrice:
 *                       type: number
 *                       example: 50.00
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
 */

// Get available seats for an event
router.get("/event/:eventId/seats", auth, async (req, res) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Get all booked seats for this event
    const bookedSeats = await Booking.find({
      eventId,
      status: "active",
    }).select("seatNumber");

    const bookedSeatNumbers = bookedSeats.map((booking) => booking.seatNumber);
    const totalSeats = event.totalSeats;
    const availableSeats = [];

    // Generate seat numbers (A1, A2, A3, ..., B1, B2, B3, etc.)
    const rows = Math.ceil(totalSeats / 10); // 10 seats per row
    for (let row = 0; row < rows; row++) {
      const rowLetter = String.fromCharCode(65 + row); // A, B, C, etc.
      for (let seat = 1; seat <= 10; seat++) {
        const seatNumber = `${rowLetter}${seat}`;
        if (availableSeats.length < totalSeats) {
          availableSeats.push({
            seatNumber,
            isAvailable: !bookedSeatNumbers.includes(seatNumber),
          });
        }
      }
    }

    res.json({
      success: true,
      data: {
        event,
        availableSeats,
        totalSeats: event.totalSeats,
        soldTickets: event.soldTickets,
        currentPrice: event.currentTicketPrice,
      },
    });
  } catch (error) {
    console.error("Error fetching available seats:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

/**
 * @swagger
 * /api/bookings/create:
 *   post:
 *     summary: Create a new booking
 *     description: Book a seat for an event
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - eventId
 *               - seatNumber
 *             properties:
 *               eventId:
 *                 type: string
 *                 description: ID of the event to book
 *                 example: "507f1f77bcf86cd799439011"
 *               seatNumber:
 *                 type: string
 *                 description: Seat number to book (e.g., A1, B2)
 *                 example: "A1"
 *     responses:
 *       201:
 *         description: Booking created successfully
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
 *                   example: "Booking created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     booking:
 *                       $ref: '#/components/schemas/Booking'
 *                     event:
 *                       $ref: '#/components/schemas/Event'
 *       400:
 *         description: Seat already booked or event sold out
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
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// Create a new booking
router.post("/create", auth, async (req, res) => {
  try {
    const { eventId, seatNumber } = req.body;
    const userId = req.user.id;

    // Validate event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check if seat is available
    const existingBooking = await Booking.findOne({
      eventId,
      seatNumber,
      status: "active",
    });

    if (existingBooking) {
      return res.status(400).json({ message: "Seat is already booked" });
    }

    // Check if event has available seats
    if (event.soldTickets >= event.totalSeats) {
      return res.status(400).json({ message: "Event is sold out" });
    }

    // Create booking
    const booking = new Booking({
      eventId,
      userId,
      seatNumber,
      ticketPrice: event.currentTicketPrice,
    });

    await booking.save();

    // Update event sold tickets count and revenue
    await event.handleTicketBooking();

    res.status(201).json({
      success: true,
      data: {
        booking,
        event: {
          name: event.name,
          date: event.date,
          time: event.time,
          venue: event.venue,
        },
      },
    });
  } catch (error) {
    console.error("Error creating booking:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Bulk create bookings for multiple seats
router.post("/bulk-create", auth, async (req, res) => {
  try {
    const { eventId, seatNumbers } = req.body;
    const userId = req.user.id;
    if (!Array.isArray(seatNumbers) || seatNumbers.length === 0) {
      return res.status(400).json({ message: "No seats selected" });
    }
    // Validate event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    // Check if enough seats are available
    if (event.soldTickets + seatNumbers.length > event.totalSeats) {
      return res.status(400).json({ message: "Not enough seats available" });
    }
    // Check for already booked seats
    const existingBookings = await Booking.find({
      eventId,
      seatNumber: { $in: seatNumbers },
      status: "active",
    });
    const alreadyBooked = existingBookings.map((b) => b.seatNumber);
    if (alreadyBooked.length > 0) {
      return res
        .status(400)
        .json({ message: `Seats already booked: ${alreadyBooked.join(", ")}` });
    }
    // Create bookings
    const bookings = [];
    for (const seatNumber of seatNumbers) {
      const booking = new Booking({
        eventId,
        userId,
        seatNumber,
        ticketPrice: event.currentTicketPrice,
      });
      booking.generateQRCode(); // Ensure QR code is set
      await booking.save();
      bookings.push(booking);
    }
    // Update event sold tickets count and revenue
    event.soldTickets += seatNumbers.length;
    event.revenue = event.calculateRevenue();
    await event.save();
    res.status(201).json({
      success: true,
      data: {
        bookings,
        event: {
          name: event.name,
          date: event.date,
          time: event.time,
          venue: event.venue,
        },
      },
    });
  } catch (error) {
    console.error("Error in bulk booking:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

/**
 * @swagger
 * /api/bookings/{bookingId}/payment:
 *   post:
 *     summary: Process payment for a booking
 *     description: Process payment for a specific booking (demo implementation)
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: string
 *         description: Booking ID
 *         example: "507f1f77bcf86cd799439011"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - paymentMethod
 *             properties:
 *               paymentMethod:
 *                 type: string
 *                 enum: [credit_card, debit_card, paypal, stripe]
 *                 description: Payment method to use
 *                 example: "credit_card"
 *     responses:
 *       200:
 *         description: Payment processed successfully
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
 *                     booking:
 *                       $ref: '#/components/schemas/Booking'
 *                     message:
 *                       type: string
 *                       example: "Payment successful! Booking confirmed."
 *       400:
 *         description: Payment failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Unauthorized - booking doesn't belong to user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Booking not found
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
 */
// Process payment (pseudo implementation)
router.post("/:bookingId/payment", auth, async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { paymentMethod } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Check if booking belongs to user
    if (booking.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // Pseudo payment processing
    // In a real implementation, this would integrate with a payment gateway
    const paymentSuccess = Math.random() > 0.1; // 90% success rate for demo

    if (paymentSuccess) {
      booking.paymentStatus = "completed";
      await booking.save();

      // Send confirmation email
      const user = await User.findById(req.user.id);
      const event = await Event.findById(booking.eventId);

      await sendBookingConfirmationEmail(
        user.email,
        user.name,
        event.name,
        booking.seatNumber,
        booking.ticketPrice,
        booking.qrCode,
        event.date,
        event.time,
        event.venue
      );

      res.json({
        success: true,
        data: {
          booking,
          message: "Payment successful! Booking confirmed.",
        },
      });
    } else {
      booking.paymentStatus = "failed";
      await booking.save();

      res.status(400).json({
        success: false,
        message: "Payment failed. Please try again.",
      });
    }
  } catch (error) {
    console.error("Error processing payment:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

/**
 * @swagger
 * /api/bookings/bulk-payment:
 *   post:
 *     summary: Process bulk payment for multiple bookings
 *     description: Process payment for multiple bookings at once (demo implementation)
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - bookingIds
 *               - paymentMethod
 *             properties:
 *               bookingIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of booking IDs to process
 *                 example: ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"]
 *               paymentMethod:
 *                 type: string
 *                 enum: [credit_card, debit_card, paypal, stripe]
 *                 description: Payment method to use
 *                 example: "credit_card"
 *     responses:
 *       200:
 *         description: Bulk payment processed successfully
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
 *                     bookings:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Booking'
 *                     message:
 *                       type: string
 *                       example: "Payment successful! All bookings confirmed."
 *       400:
 *         description: Invalid booking IDs or payment failed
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
 */
// Process bulk payment for multiple bookings
router.post("/bulk-payment", auth, async (req, res) => {
  try {
    const { bookingIds, paymentMethod } = req.body;

    if (!Array.isArray(bookingIds) || bookingIds.length === 0) {
      return res.status(400).json({ message: "No booking IDs provided" });
    }

    // Get all bookings
    const bookings = await Booking.find({
      _id: { $in: bookingIds },
      userId: req.user.id,
    }).populate("eventId");

    if (bookings.length !== bookingIds.length) {
      return res.status(400).json({ message: "Some bookings not found" });
    }

    // Check if all bookings are for the same event
    const eventId = bookings[0].eventId._id;
    const sameEvent = bookings.every(
      (booking) => booking.eventId._id.toString() === eventId.toString()
    );

    if (!sameEvent) {
      return res
        .status(400)
        .json({ message: "All bookings must be for the same event" });
    }

    // In a real implementation, this would integrate with a payment gateway
    const paymentSuccess = Math.random() > 0.1; // 90% success rate for demo

    if (paymentSuccess) {
      // Update all bookings
      for (const booking of bookings) {
        booking.paymentStatus = "completed";
        await booking.save();
      }

      // Send consolidated confirmation email
      const user = await User.findById(req.user.id);
      const event = bookings[0].eventId;
      const totalPrice = bookings.reduce((sum, b) => sum + b.ticketPrice, 0);
      const seats = bookings.map((b) => b.seatNumber);

      await sendConsolidatedBookingEmail(
        user.email,
        user.name,
        event.name,
        seats,
        totalPrice,
        bookings.length,
        event.date,
        event.time,
        event.venue
      );

      res.json({
        success: true,
        data: {
          bookings,
          event: {
            name: event.name,
            date: event.date,
            time: event.time,
            venue: event.venue,
          },
          message: "Payment successful! All bookings confirmed.",
        },
      });
    } else {
      // Mark all bookings as failed
      for (const booking of bookings) {
        booking.paymentStatus = "failed";
        await booking.save();
      }

      res.status(400).json({
        success: false,
        message: "Payment failed. Please try again.",
      });
    }
  } catch (error) {
    console.error("Error processing bulk payment:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

/**
 * @swagger
 * /api/bookings/my-bookings:
 *   get:
 *     summary: Get user's bookings
 *     description: Retrieve all bookings for the authenticated user
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User bookings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Booking'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// Get user's bookings
router.get("/my-bookings", auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user.id })
      .populate("eventId", "name date time venue imageUrl")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    console.error("Error fetching user bookings:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

/**
 * @swagger
 * /api/bookings/my:
 *   get:
 *     summary: Get user's bookings (alternative endpoint)
 *     description: Retrieve all bookings for the authenticated user (same as my-bookings)
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User bookings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Booking'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// Get all bookings for the authenticated user
router.get("/my", auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate("eventId", "name date time venue imageUrl")
      .sort({ createdAt: -1 });
    res.json({ success: true, data: bookings });
  } catch (error) {
    console.error("Error fetching user bookings:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

/**
 * @swagger
 * /api/bookings/{bookingId}:
 *   get:
 *     summary: Get booking details
 *     description: Retrieve detailed information about a specific booking
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: string
 *         description: Booking ID
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Booking details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Booking'
 *       403:
 *         description: Unauthorized - booking doesn't belong to user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Booking not found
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
 */
// Get booking details
router.get("/:bookingId", auth, async (req, res) => {
  try {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId)
      .populate("eventId", "name date time venue imageUrl")
      .populate("userId", "name email");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Check if booking belongs to user
    if (booking.userId._id.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    res.json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error("Error fetching booking details:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

/**
 * @swagger
 * /api/bookings/{bookingId}/cancel:
 *   put:
 *     summary: Cancel a booking
 *     description: Cancel a specific booking (only for future events)
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: string
 *         description: Booking ID to cancel
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Booking cancelled successfully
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
 *                   example: "Booking cancelled successfully"
 *                 data:
 *                   $ref: '#/components/schemas/Booking'
 *       400:
 *         description: Booking already cancelled or event has passed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Unauthorized - booking doesn't belong to user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Booking not found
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
 */
// Cancel a booking
router.put("/:bookingId/cancel", auth, async (req, res) => {
  try {
    const { bookingId } = req.params;
    const userId = req.user.id;

    // Find the booking
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Check if booking belongs to user
    if (booking.userId.toString() !== userId) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // Check if booking is already cancelled
    if (booking.status === "cancelled") {
      return res.status(400).json({ message: "Booking is already cancelled" });
    }

    // Check if event has already passed
    const event = await Event.findById(booking.eventId);
    if (event && new Date(event.date) < new Date()) {
      return res
        .status(400)
        .json({ message: "Cannot cancel tickets for past events" });
    }

    // Update booking status to cancelled
    booking.status = "cancelled";
    booking.cancelledAt = new Date();
    await booking.save();

    // Update event sold tickets count and revenue
    if (event) {
      await event.handleTicketCancellation();
    }

    res.json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Error cancelling booking:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;
