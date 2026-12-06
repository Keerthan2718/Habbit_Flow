import mongoose from "mongoose";

// Schema for the "habitcompletions" collection
const habitCompletionSchema = new mongoose.Schema({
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
  // Stored as "YYYY-MM-DD" so daily lookups and duplicate checks stay simple
  date: {
    type: String,
    required: true,
    trim: true,
  },
  completed: {
    type: Boolean,
    default: true,
  },
});

// Prevent duplicate completion records for the same habit on the same date
habitCompletionSchema.index({ userId: 1, habitId: 1, date: 1 }, { unique: true });

const HabitCompletion = mongoose.model(
  "HabitCompletion",
  habitCompletionSchema,
  "habitcompletions"
);

export default HabitCompletion;
