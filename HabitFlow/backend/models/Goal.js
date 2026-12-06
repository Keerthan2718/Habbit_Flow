import mongoose from "mongoose";

// Schema for the "goals" collection
const goalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  habitId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Habit",
    required: true,
  },
  targetCount: {
    type: Number,
    required: true,
    min: 1,
  },
  startDate: {
    type: String,
    required: true,
    trim: true,
  },
  endDate: {
    type: String,
    required: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ["In Progress", "Completed", "Paused"],
    default: "In Progress",
  },
});

const Goal = mongoose.model("Goal", goalSchema, "goals");

export default Goal;
