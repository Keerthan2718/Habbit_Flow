import express from "express";
import mongoose from "mongoose";
import HabitCompletion from "../models/HabitCompletion.js";
import Habit from "../models/Habit.js";
import { verifyToken } from "./authRoutes.js";

const router = express.Router();

// Protect all completion routes
router.use(verifyToken);

// Validate "YYYY-MM-DD" date strings
function isValidDateString(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

// GET /api/completions - Fetch completion records (optionally filtered by date or range)
router.get("/", async (req, res) => {
  try {
    const query = { userId: req.user.userId };

    if (req.query.date) {
      if (!isValidDateString(req.query.date)) {
        return res.status(400).json({ message: "Invalid date format. Use YYYY-MM-DD." });
      }
      query.date = req.query.date;
    } else if (req.query.startDate && req.query.endDate) {
      if (!isValidDateString(req.query.startDate) || !isValidDateString(req.query.endDate)) {
        return res.status(400).json({ message: "Invalid date range. Use YYYY-MM-DD." });
      }
      query.date = { $gte: req.query.startDate, $lte: req.query.endDate };
    }

    const completions = await HabitCompletion.find(query)
      .populate("habitId", "name description categoryId frequency")
      .sort({ date: -1 });

    return res.status(200).json(completions);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch completion records." });
  }
});

// POST /api/completions - Save or update daily completion without duplicates
router.post("/", async (req, res) => {
  try {
    const { habitId, date, completed } = req.body;

    if (typeof habitId !== "string" || !mongoose.Types.ObjectId.isValid(habitId)) {
      return res.status(400).json({ message: "Valid habitId is required." });
    }

    if (!isValidDateString(date)) {
      return res.status(400).json({ message: "Valid date (YYYY-MM-DD) is required." });
    }

    if (typeof completed !== "boolean") {
      return res.status(400).json({ message: "Completed must be true or false." });
    }

    // Verify the habit belongs to the logged-in user
    const habit = await Habit.findOne({ _id: habitId, userId: req.user.userId });
    if (!habit) {
      return res.status(404).json({ message: "Habit not found." });
    }

    // Update existing record for (userId, habitId, date) or create one if none exists
    const record = await HabitCompletion.findOneAndUpdate(
      {
        userId: req.user.userId,
        habitId: habit._id,
        date,
      },
      {
        completed,
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json(record);
  } catch (error) {
    return res.status(500).json({ message: "Failed to update completion record." });
  }
});

export default router;
