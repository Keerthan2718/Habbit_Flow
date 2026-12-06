import express from "express";
import mongoose from "mongoose";
import Reminder from "../models/Reminder.js";
import Habit from "../models/Habit.js";
import { verifyToken } from "./authRoutes.js";

const router = express.Router();

// Protect all reminder routes
router.use(verifyToken);

const validDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// GET /api/reminders - Get all reminders for the logged-in user
router.get("/", async (req, res) => {
  try {
    const reminders = await Reminder.find({ userId: req.user.userId }).populate(
      "habitId",
      "name frequency"
    );
    return res.status(200).json(reminders);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch reminders." });
  }
});

// POST /api/reminders - Create a reminder for a habit
router.post("/", async (req, res) => {
  try {
    const { habitId, reminderTime, reminderDays, enabled } = req.body;

    if (typeof habitId !== "string" || !mongoose.Types.ObjectId.isValid(habitId)) {
      return res.status(400).json({ message: "Valid habitId is required." });
    }

    if (typeof reminderTime !== "string" || !/^\d{2}:\d{2}$/.test(reminderTime)) {
      return res.status(400).json({ message: "Valid reminderTime (HH:MM) is required." });
    }

    const habit = await Habit.findOne({ _id: habitId, userId: req.user.userId });
    if (!habit) {
      return res.status(404).json({ message: "Habit not found." });
    }

    const filteredDays = Array.isArray(reminderDays)
      ? reminderDays.filter((day) => validDays.includes(day))
      : validDays;

    const newReminder = await Reminder.create({
      userId: req.user.userId,
      habitId: habit._id,
      reminderTime,
      reminderDays: filteredDays.length > 0 ? filteredDays : validDays,
      enabled: typeof enabled === "boolean" ? enabled : true,
    });

    const populatedReminder = await Reminder.findById(newReminder._id).populate(
      "habitId",
      "name frequency"
    );

    return res.status(201).json(populatedReminder);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create reminder." });
  }
});

// PUT /api/reminders/:id - Update reminder settings or toggle enabled state
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid reminder ID." });
    }

    const { reminderTime, reminderDays, enabled } = req.body;
    const updates = {};

    if (typeof reminderTime === "string" && /^\d{2}:\d{2}$/.test(reminderTime)) {
      updates.reminderTime = reminderTime;
    }

    if (Array.isArray(reminderDays)) {
      const filteredDays = reminderDays.filter((day) => validDays.includes(day));
      if (filteredDays.length > 0) {
        updates.reminderDays = filteredDays;
      }
    }

    if (typeof enabled === "boolean") {
      updates.enabled = enabled;
    }

    const updatedReminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      updates,
      { new: true }
    ).populate("habitId", "name frequency");

    if (!updatedReminder) {
      return res.status(404).json({ message: "Reminder not found." });
    }

    return res.status(200).json(updatedReminder);
  } catch (error) {
    return res.status(500).json({ message: "Failed to update reminder." });
  }
});

export default router;
