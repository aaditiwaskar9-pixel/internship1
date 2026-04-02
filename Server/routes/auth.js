import express from "express";
import jwt from "jsonwebtoken";

const router = express.Router();

// Mock users storage
const mockUsers = {
  "test@example.com": {
    _id: "mock-user-1",
    name: "Test User",
    email: "test@example.com",
    password: "password123",
  },
};

// Health check - test if auth routes are working
router.get("/health", (req, res) => {
  console.log("✅ Auth routes health check successful");
  res.json({ message: "✅ Auth routes are working" });
});

// REGISTER
router.post("/register", (req, res) => {
  try {
    const { name, email, password } = req.body;
    console.log(`📝 Register attempt for email: ${email}`);

    if (mockUsers[email]) {
      console.log(`❌ Registration failed - User already exists: ${email}`);
      return res.status(400).json({ message: "User already exists" });
    }

    mockUsers[email] = {
      _id: `mock-user-${Date.now()}`,
      name,
      email,
      password,
    };

    console.log(`✅ Registration successful for ${email}`);
    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error("❌ Registration error:", error);
    res.status(500).json({ error: error.message });
  }
});

// LOGIN
router.post("/login", (req, res) => {
  try {
    console.log("🔐 LOGIN ENDPOINT CALLED");
    console.log("Request body:", req.body);

    const { email, password } = req.body;
    console.log(`🔐 Login attempt for email: ${email}`);

    const user = mockUsers[email];
    if (!user || user.password !== password) {
      console.log(`❌ Login failed - Invalid credentials for ${email}`);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    const userPayload = { ...user };
    delete userPayload.password;

    console.log(`✅ Login successful for ${email}, Token issued`);
    res.json({ token, user: userPayload });
  } catch (error) {
    console.error("❌ Login error:", error);
    res.status(500).json({ error: error.message });
  }
});

// VERIFY TOKEN
router.get("/verify", (req, res) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res
        .status(401)
        .json({ message: "Access token required. Please login first." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find user by decoded ID
    const user = Object.values(mockUsers).find((u) => u._id === decoded.id);

    if (!user) {
      return res.status(401).json({ message: "Invalid token" });
    }

    const userPayload = { ...user };
    delete userPayload.password;

    res.json({ user: userPayload });
  } catch (error) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
});

export default router;
