import express from "express";
import axios from "axios";
import jwt from "jsonwebtoken";

const router = express.Router();

// Middleware to verify token
const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      console.log("⚠️  No token provided");
      return res
        .status(401)
        .json({ message: "Access token required. Please login first." });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.userId = decoded.id;
      next();
    } catch (jwtErr) {
      console.log("❌ Token verification failed:", jwtErr.message);
      return res
        .status(403)
        .json({ message: "Invalid or expired token. Please login again." });
    }
  } catch (error) {
    console.error("Token verification error:", error);
    return res.status(500).json({ message: "Authentication error" });
  }
};

// Chat API endpoint - powered by Groq
router.post("/message", verifyToken, async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }

    console.log(`💬 Chat request from user ${req.userId}: "${message}"`);

    // Using Groq API (fast, free, no deprecation issues)
    const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

    try {
      const response = await axios.post(
        GROQ_API_URL,
        {
          model: "llama-3.3-70b-versatile", // Currently available Llama model
          messages: [
            {
              role: "system",
              content:
                "You are a helpful AI assistant for web developers. Answer questions concisely and helpfully.",
            },
            {
              role: "user",
              content: message,
            },
          ],
          temperature: 0.7,
          max_tokens: 1024,
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
            "Content-Type": "application/json",
          },
          timeout: 15000,
        },
      );

      // Extract response from Groq
      let botResponse =
        response.data?.choices?.[0]?.message?.content ||
        "I couldn't generate a response.";

      console.log(`✅ Groq API response generated successfully`);
      res.json({ response: botResponse });
    } catch (groqError) {
      console.error(
        "❌ Groq API Error:",
        groqError.response?.data || groqError.message,
      );

      // Fallback to knowledge-base responses for common questions
      console.log("⚠️ Using knowledge-base as fallback");
      const lowerMessage = message.toLowerCase();

      // Knowledge base for common tech questions
      const knowledgeBase = {
        react:
          "React is a JavaScript library for building user interfaces with reusable components. It uses a virtual DOM for efficient rendering and manages state to create dynamic, interactive web applications. React makes it easy to create single-page applications with fast performance.",
        javascript:
          "JavaScript is a versatile programming language that runs in web browsers and servers (Node.js). It enables interactive web pages, handles events, manipulates the DOM, and is essential for web development. Modern JavaScript includes ES6+ features like arrow functions, async/await, and modules.",
        python:
          "Python is a high-level, interpreted programming language known for its simplicity and readability. It's widely used for web development, data science, machine learning, automation, and scripting. Python's syntax is beginner-friendly and has powerful libraries like NumPy, Pandas, and TensorFlow.",
        node: "Node.js is a JavaScript runtime that allows you to run JavaScript outside the browser, typically on servers. It's built on Chrome's V8 engine and is perfect for building fast, scalable back-end applications. Node.js uses an event-driven, non-blocking I/O model.",
        express:
          "Express.js is a minimal and flexible Node.js web application framework. It provides a robust set of features for creating web and mobile applications, handling routes, middleware, and HTTP requests/responses efficiently.",
        database:
          "A database is an organized collection of structured data stored and accessed electronically. Common types include relational databases (SQL, MySQL, PostgreSQL), NoSQL databases (MongoDB), and others. Databases are crucial for storing and retrieving application data.",
        api: "An API (Application Programming Interface) is a set of rules and protocols that allows different software applications to communicate. REST APIs use HTTP methods (GET, POST, PUT, DELETE) to interact with resources. APIs enable seamless integration between different systems.",
        hello:
          "Hello! 👋 I'm your AI chat assistant. Feel free to ask me anything about React, JavaScript, Node.js, web development, or any other tech topics. How can I help you today?",
        hi: "Hi there! 👋 I'm here to help. You can ask me questions about web development, programming languages, frameworks, or anything tech-related. What would you like to know?",
      };

      // Check if message matches any knowledge base topic
      let response = null;
      for (const [keyword, answer] of Object.entries(knowledgeBase)) {
        if (lowerMessage.includes(keyword)) {
          response = answer;
          break;
        }
      }

      // If no match found, provide a helpful generic response
      if (!response) {
        response = `I appreciate your question about "${message}". While I don't have specific information about that topic in my knowledge base, I'd recommend checking documentation or searching online for detailed answers. Feel free to ask me about React, JavaScript, Node.js, or other web development topics!`;
      }

      console.log(`✅ Knowledge-base response generated`);
      res.json({ response });
    }
  } catch (error) {
    console.error("❌ Chat error:", error.message);
    res.status(500).json({
      message: "Failed to process message",
      error: error.message,
    });
  }
});

export default router;
