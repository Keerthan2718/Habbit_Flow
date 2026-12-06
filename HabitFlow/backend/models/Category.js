import mongoose from "mongoose";

// Schema for the "categories" collection
const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  description: {
    type: String,
    default: "",
    trim: true,
  },
});

const Category = mongoose.model("Category", categorySchema, "categories");

export default Category;
