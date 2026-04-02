import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import chatRoutes from "./routes/chat.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGO_URI;

if (!mongoUri) {
  console.error("❌ MONGO_URI is not defined");
  process.exit(1);
}

// ==================== CORS CONFIGURATION ====================
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:5176",
  "http://localhost:3000",
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or Postman)
    // Also allow any localhost origin (for Vite proxy scenarios)
    if (!origin || origin.includes("localhost")) {
      callback(null, true);
    } else if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
  ],
  exposedHeaders: ["Content-Length", "X-JSON-Response"],
  optionsSuccessStatus: 200,
  maxAge: 86400, // 24 hours
};

// ==================== MIDDLEWARE SETUP ====================
// CORS must be applied FIRST, before all routes
app.use(cors(corsOptions));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`\n📨 Incoming Request:`);
  console.log(`   Method: ${req.method}`);
  console.log(`   Path: ${req.path}`);
  console.log(`   Origin: ${req.get("origin")}`);
  console.log(`   Headers:`, req.headers);
  next();
});

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==================== ROUTES ====================
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);

// Health check endpoint
app.get("/", (req, res) => {
  res.status(200).json({ message: "✅ Server is working 🚀" });
});

// ==================== ERROR HANDLING ====================
// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("❌ ERROR:", err);
  console.error("Stack:", err.stack);
  res
    .status(500)
    .json({ message: "Internal server error", error: err.message });
});

// ==================== DATABASE & SERVER START ====================
mongoose
  .connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
    retryWrites: true,
  })
  .then(() => {
    console.log("✅ MongoDB Connected");
    app.listen(port, () => {
      console.log(`🚀 Server running on port ${port}`);
      console.log(`📍 CORS enabled for: ${allowedOrigins.join(", ")}`);
    });
  })
  .catch((err) => {
    console.error("⚠️ MongoDB Connection Error:", err.message);
    console.log("Starting server without database... Retrying in 5 seconds");
    app.listen(port, () => {
      console.log(`🚀 Server running on port ${port} (MongoDB offline)`);
      console.log(`📍 CORS enabled for: ${allowedOrigins.join(", ")}`);
    });
    setTimeout(() => {
      mongoose.connect(mongoUri).catch((retryErr) => {
        console.error("Retry failed:", retryErr.message);
      });
    }, 5000);
  });
