require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const mongoose = require("mongoose");
const compression = require('compression');
const app = express();
const PORT = process.env.PORT || 8080;
const rateLimit = require('express-rate-limit');

// Rate limiting to prevent abuse - 100 requests per 15 minutes per IP
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: {
        success: false,
        message: 'Too many requests from this IP, please try again in a few minutes.'
    },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Connect to MongoDB with optimized settings
mongoose
  .connect(
    process.env.MONGODB_URI || "mongodb://localhost:27017/eventspark-dev",
    {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  )
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Security and performance middleware
app.use(helmet()); // Security headers
app.use(morgan("combined")); // Request logging
app.use(express.json()); // Parse JSON bodies
app.use(compression()); // Compress responses

// CORS configuration for frontend access
const allowedProd = [
  "https://event-spark-self.vercel.app",
  "https://event-spark-prod.vercel.app",
    "http://localhost:3000"
];

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow requests with no Origin header (mobile apps, curl, etc.)
      if (!origin) return cb(null, true);

      // Allow any localhost:* in development
      if (origin.startsWith("http://localhost")) return cb(null, true);

      // Allow the two Vercel front-end URLs in production
      return allowedProd.includes(origin)
        ? cb(null, true)
        : cb(new Error(`CORS blocked for origin: ${origin}`));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true, // Allow cookies/auth headers
  })
);

// API routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api", require("./routes/healthRoutes"));
app.use("/api/events", require("./routes/eventRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use('/api/', limiter); // Apply rate limiting to all API routes

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "An error occurred",
  });
});

// 404 handler for unmatched routes
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint not found",
  });
});

app.listen(PORT, () => {
  console.log(`EventSpark Auth Backend is running on port ${PORT}!`);
});

module.exports = app;
