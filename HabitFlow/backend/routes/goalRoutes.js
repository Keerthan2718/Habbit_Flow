import express from "express";
import mongoose from "mongoose";
import Goal from "../models/Goal.js";
import Habit from "../models/Habit.js";
import { verifyToken } from "./authRoutes.js";

const router = express.Router();

// Protect all goal routes
router.use(verifyToken);

// GET /api/goals - Get all goals for the logged-in user
router.get("/", async (req, res) => {
  try {
    const goals = await Goal.find({ userId: req.user.userId })
      .populate("habitId", "name frequency")
      .sort({ startDate: -1 });

    return res.status(200).json(goals);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch goals." });
  }
});

// POST /api/goals - Create a new habit goal
router.post("/", async (req, res) => {
  try {
    const { habitId, targetCount, startDate, endDate, status } = req.body;

    if (typeof habitId !== "string" || !mongoose.Types.ObjectId.isValid(habitId)) {
      return res.status(400).json({ message: "Valid habitId is required." });
    }

    const numericTarget = Number(targetCount);
    if (!Number.isFinite(numericTarget) || numericTarget < 1) {
      return res.status(400).json({ message: "Target count must be at least 1." });
    }

    if (
      typeof startDate !== "string" ||
      typeof endDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(endDate)
    ) {
      return res.status(400).json({ message: "Valid startDate and endDate (YYYY-MM-DD) are required." });
    }

    const habit = await Habit.findOne({ _id: habitId, userId: req.user.userId });
    if (!habit) {
      return res.status(404).json({ message: "Habit not found." });
    }

    const allowedStatuses = ["In Progress", "Completed", "Paused"];
    const validStatus = allowedStatuses.includes(status) ? status : "In Progress";

    const newGoal = await Goal.create({
      userId: req.user.userId,
      habitId: habit._id,
      targetCount: numericTarget,
      startDate,
      endDate,
      status: validStatus,
    });

    const populatedGoal = await Goal.findById(newGoal._id).populate("habitId", "name frequency");
    return res.status(201).json(populatedGoal);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create goal." });
  }
});

// PUT /api/goals/:id - Update a goal
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid goal ID." });
    }

    const { targetCount, startDate, endDate, status } = req.body;
    const updates = {};

    if (targetCount !== undefined) {
      const numericTarget = Number(targetCount);
      if (!Number.isFinite(numericTarget) || numericTarget < 1) {
        return res.status(400).json({ message: "Target count must be at least 1." });
      }
      updates.targetCount = numericTarget;
    }

    if (typeof startDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
      updates.startDate = startDate;
    }

    if (typeof endDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
      updates.endDate = endDate;
    }

    const allowedStatuses = ["In Progress", "Completed", "Paused"];
    if (allowedStatuses.includes(status)) {
      updates.status = status;
    }

    const updatedGoal = await Goal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      updates,
      { new: true }
    ).populate("habitId", "name frequency");

    if (!updatedGoal) {
      return res.status(404).json({ message: "Goal not found." });
    }

    return res.status(200).json(updatedGoal);
  } catch (error) {
    return res.status(500).json({ message: "Failed to update goal." });
  }
});

// DELETE /api/goals/:id - Delete a goal
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid goal ID." });
    }

    const deletedGoal = await Goal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!deletedGoal) {
      return res.status(404).json({ message: "Goal not found." });
    }

    return res.status(200).json({ message: "Goal deleted successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete goal." });
  }
});

export default router;
