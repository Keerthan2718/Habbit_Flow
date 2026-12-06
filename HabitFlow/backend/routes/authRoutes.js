import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";

const router = express.Router();

// Generate an in-memory fallback secret if JWT_SECRET is not set in .env
const fallbackJwtSecret = crypto.randomBytes(32).toString("hex");

function getJwtSecret() {
  return process.env.JWT_SECRET && process.env.JWT_SECRET.trim() !== ""
    ? process.env.JWT_SECRET
    : fallbackJwtSecret;
}

// Helper to read a cookie value without needing extra middleware packages
function getCookieValue(cookieHeader, cookieName) {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (let i = 0; i < parts.length; i++) {
    const [key, ...rest] = parts[i].trim().split("=");
    if (key === cookieName) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return null;
}

// Middleware to protect user-specific routes
export function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    let token = null;
    let usedCookie = false;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.slice(7);
    } else {
      token = getCookieValue(req.headers.cookie, "habitflow_token");
      usedCookie = Boolean(token);
    }

    if (!token) {
      return res.status(401).json({ message: "Authentication required. Please log in." });
    }

    // Extra CSRF check when authenticating state-changing requests via cookie
    if (usedCookie && ["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
      if (req.headers["x-requested-with"] !== "XMLHttpRequest") {
        return res.status(403).json({ message: "Invalid request header." });
      }
    }

    const decoded = jwt.verify(token, getJwtSecret());
    req.user = { userId: decoded.userId };
    next();
  } catch (error) {
    return res.status(401).json({ message: "Session expired or invalid token." });
  }
}

// Helper to issue token and set HttpOnly session cookie
function sendAuthResponse(res, statusCode, user) {
  const token = jwt.sign({ userId: user._id.toString() }, getJwtSecret(), {
    expiresIn: "7d",
  });

  res.cookie("habitflow_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.status(statusCode).json({
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
  });
}

// POST /api/auth/register - Register a new user
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      password.length < 6
    ) {
      return res.status(400).json({
        message: "Please provide name, valid email, and a password of at least 6 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    return sendAuthResponse(res, 201, newUser);
  } catch (error) {
    return res.status(500).json({ message: "Server error during registration." });
  }
});

// POST /api/auth/login - Log in an existing user
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ message: "Please provide both email and password." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);

    if (!isPasswordMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    return sendAuthResponse(res, 200, user);
  } catch (error) {
    return res.status(500).json({ message: "Server error during login." });
  }
});

// POST /api/auth/logout - Clear session cookie
router.post("/logout", (req, res) => {
  res.clearCookie("habitflow_token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return res.status(200).json({ message: "Logged out successfully." });
});

// GET /api/auth/me - Get current authenticated user
router.get("/me", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    return res.status(200).json({ user });
  } catch (error) {
    return res.status(500).json({ message: "Server error fetching user profile." });
  }
});

// PUT /api/auth/profile - Update current user's name
router.put("/profile", verifyToken, async (req, res) => {
  try {
    const { name } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Name cannot be empty." });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.userId,
      { name: name.trim() },
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.status(200).json({ user: updatedUser });
  } catch (error) {
    return res.status(500).json({ message: "Server error updating profile." });
  }
});

export default router;
