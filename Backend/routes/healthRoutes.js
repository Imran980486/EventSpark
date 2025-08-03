const express = require("express");
const router = express.Router();

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Health check endpoint
 *     description: Check if the EventSpark backend is running properly
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Backend is running successfully
 *         content:
 *           text/plain:
 *             schema:
 *               type: string
 *               example: "EventSpark Auth Backend is running!"
 *       500:
 *         description: Backend is not running properly
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/health", (req, res) => {
  res.send("EventSpark Auth Backend is running!");
});

module.exports = router;
