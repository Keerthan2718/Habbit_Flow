import mongoose from "mongoose";

// Schema for the "reminders" collection
const reminderSchema = new mongoose.Schema({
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
  reminderTime: {
    type: String,
    required: true,
    trim: true,
  },
  reminderDays: {
    type: [String],
    default: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  },
  enabled: {
    type: Boolean,
    default: true,
  },
});

const Reminder = mongoose.model("Reminder", reminderSchema, "reminders");

export default Reminder;
