import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import Category from "./models/Category.js";
import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import habitRoutes from "./routes/habitRoutes.js";
import completionRoutes from "./routes/completionRoutes.js";
import goalRoutes from "./routes/goalRoutes.js";
import reminderRoutes from "./routes/reminderRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/habitflow";

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

// Seed default categories without creating duplicates
async function seedDefaultCategories() {
  const defaultCategories = [
    { name: "Health", description: "Sleep, hydration, nutrition, and daily wellness" },
    { name: "Fitness", description: "Workouts, running, stretching, and physical activity" },
    { name: "Learning", description: "Reading, studying, coding practice, and courses" },
    { name: "Productivity", description: "Deep work, planning, time management, and focus" },
    { name: "Personal", description: "Mindfulness, journaling, hobbies, and self-care" },
  ];

  for (const item of defaultCategories) {
    await Category.updateOne(
      { name: item.name },
      { $setOnInsert: item },
      { upsert: true }
    );
  }
}

// REST API Routes
app.get("/api/health", (req, res) => {
  res.status(200).json({ message: "HabitFlow backend is running." });
});

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/habits", habitRoutes);
app.use("/api/completions", completionRoutes);
app.use("/api/goals", goalRoutes);
app.use("/api/reminders", reminderRoutes);

// Connect to MongoDB and start Express server
async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB database: habitflow");

    await seedDefaultCategories();
    console.log("Default categories verified.");

    app.listen(PORT, () => {
      console.log(`HabitFlow server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error.message);
    process.exit(1);
  }
}

startServer();
