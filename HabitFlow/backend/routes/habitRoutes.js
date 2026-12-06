import express from "express";
import mongoose from "mongoose";
import Habit from "../models/Habit.js";
import Category from "../models/Category.js";
import HabitCompletion from "../models/HabitCompletion.js";
import Goal from "../models/Goal.js";
import Reminder from "../models/Reminder.js";
import { verifyToken } from "./authRoutes.js";

const router = express.Router();

// Protect all habit routes
router.use(verifyToken);

// GET /api/habits - Get all habits for the logged-in user
router.get("/", async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.user.userId })
      .populate("categoryId", "name description")
      .sort({ createdAt: -1 });

    return res.status(200).json(habits);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch habits." });
  }
});

// POST /api/habits - Create a new habit
router.post("/", async (req, res) => {
  try {
    const { name, description, categoryId, frequency } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Habit name is required." });
    }

    if (typeof categoryId !== "string" || !mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({ message: "Please select a valid category." });
    }

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ message: "Selected category not found." });
    }

    const allowedFrequencies = ["Daily", "Weekly"];
    const validFrequency = allowedFrequencies.includes(frequency) ? frequency : "Daily";

    const newHabit = await Habit.create({
      userId: req.user.userId,
      name: name.trim(),
      description: typeof description === "string" ? description.trim() : "",
      categoryId: category._id,
      frequency: validFrequency,
    });

    const populatedHabit = await Habit.findById(newHabit._id).populate(
      "categoryId",
      "name description"
    );

    return res.status(201).json(populatedHabit);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create habit." });
  }
});

// GET /api/habits/:id - Get a single habit by ID
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid habit ID." });
    }

    const habit = await Habit.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    }).populate("categoryId", "name description");

    if (!habit) {
      return res.status(404).json({ message: "Habit not found." });
    }

    return res.status(200).json(habit);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch habit." });
  }
});

// PUT /api/habits/:id - Update an existing habit
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid habit ID." });
    }

    const { name, description, categoryId, frequency } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Habit name is required." });
    }

    if (typeof categoryId !== "string" || !mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({ message: "Please select a valid category." });
    }

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ message: "Selected category not found." });
    }

    const allowedFrequencies = ["Daily", "Weekly"];
    const validFrequency = allowedFrequencies.includes(frequency) ? frequency : "Daily";

    const updatedHabit = await Habit.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      {
        name: name.trim(),
        description: typeof description === "string" ? description.trim() : "",
        categoryId: category._id,
        frequency: validFrequency,
      },
      { new: true }
    ).populate("categoryId", "name description");

    if (!updatedHabit) {
      return res.status(404).json({ message: "Habit not found." });
    }

    return res.status(200).json(updatedHabit);
  } catch (error) {
    return res.status(500).json({ message: "Failed to update habit." });
  }
});

// DELETE /api/habits/:id - Delete a habit and its related records
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid habit ID." });
    }

    const deletedHabit = await Habit.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!deletedHabit) {
      return res.status(404).json({ message: "Habit not found." });
    }

    // Remove related completions, goals, and reminders for this habit
    await HabitCompletion.deleteMany({
      habitId: deletedHabit._id,
      userId: req.user.userId,
    });
    await Goal.deleteMany({
      habitId: deletedHabit._id,
      userId: req.user.userId,
    });
    await Reminder.deleteMany({
      habitId: deletedHabit._id,
      userId: req.user.userId,
    });

    return res.status(200).json({ message: "Habit deleted successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete habit." });
  }
});

export default router;
