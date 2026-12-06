import express from "express";
import Category from "../models/Category.js";

const router = express.Router();

// GET /api/categories - Get all available habit categories
router.get("/", async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    return res.status(200).json(categories);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch categories." });
  }
});

export default router;
