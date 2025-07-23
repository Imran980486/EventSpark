require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const mongoose = require("mongoose");
const compression = require("compression"); 

const app = express();
const PORT = process.env.PORT || 8080;

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/eventspark-dev", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log(" Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Middleware
app.use(helmet());
app.use(compression()); 
app.use(morgan("combined"));
app.use(express.json());

/* ───────────  CORS configuration  ─────────── */
const allowedProd = [
  "https://event-spark-self.vercel.app",
  "https://event-spark-prod.vercel.app",
];

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (origin.startsWith("http://localhost")) return cb(null, true);
      return allowedProd.includes(origin)
        ? cb(null, true)
        : cb(new Error(`CORS blocked for origin: ${origin}`));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

/* ───────────  Routes  ─────────── */
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api", require("./routes/healthRoutes"));
app.use("/api/events", require("./routes/eventRoutes"));

/* ───────────  Error Handler  ─────────── */
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "An error occurred",
  });
});

/* ───────────  404 Handler  ─────────── */
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint not found",
  });
});

app.listen(PORT, () => {
  console.log(`🚀 EventSpark Backend running on port ${PORT}`);
});

module.exports = app;
