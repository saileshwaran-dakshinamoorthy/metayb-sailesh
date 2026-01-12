import express from "express";
import Category from "../models/Category.model.js";
import Item from "../models/Item.model.js";
import Restaurant from "../models/Restaurant.model.js";

const router = express.Router();

// Get complete menu with restaurant, categories, and items
router.get("/", async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ isOpen: true });
    if (!restaurant) {
      return res.status(404).json({ error: "Restaurant not found" });
    }

    const categories = await Category.find({
      restaurantId: restaurant.id,
    }).sort({ name: 1 });

    const items = await Item.find({
      restaurantId: restaurant.id,
      isAvailable: true,
    }).sort({ name: 1 });

    // Group items by category
    const categoriesWithItems = categories.map((category) => ({
      id: category.id,
      name: category.name,
      items: items
        .filter((item) => item.categoryId === category.id)
        .map((item) => ({
          id: item.id,
          name: item.name,
          description: item.description,
          price: item.price,
          isVeg: item.isVeg,
          isAvailable: item.isAvailable,
          image: item.image,
          addons: item.addons || [],
        })),
    }));

    const menuList = {
      restaurant: {
        id: restaurant.id,
        name: restaurant.name,
        currency: restaurant.currency,
        isOpen: restaurant.isOpen,
        deliveryTime: restaurant.deliveryTime,
      },
      categories: categoriesWithItems,
    };

    res.json([menuList]);
  } catch (error) {
    console.error("Error fetching menu:", error);
    res.status(500).json({ error: "Failed to fetch menu" });
  }
});

// Get all categories
router.get("/categories", async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ isOpen: true });
    if (!restaurant) {
      return res.status(404).json({ error: "Restaurant not found" });
    }

    const categories = await Category.find({
      restaurantId: restaurant.id,
    }).sort({ name: 1 });

    res.json(categories);
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

// Get all items
router.get("/items", async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ isOpen: true });
    if (!restaurant) {
      return res.status(404).json({ error: "Restaurant not found" });
    }

    const { categoryId, isVeg, isAvailable } = req.query;

    const query = { restaurantId: restaurant.id };

    if (categoryId) {
      query.categoryId = categoryId;
    }

    if (isVeg !== undefined) {
      query.isVeg = isVeg === "true";
    }

    if (isAvailable !== undefined) {
      query.isAvailable = isAvailable === "true";
    }

    const items = await Item.find(query).sort({ name: 1 });

    res.json(items);
  } catch (error) {
    console.error("Error fetching items:", error);
    res.status(500).json({ error: "Failed to fetch items" });
  }
});

// Get single item by ID
router.get("/items/:id", async (req, res) => {
  try {
    const item = await Item.findOne({ id: req.params.id });
    if (!item) {
      return res.status(404).json({ error: "Item not found" });
    }

    res.json(item);
  } catch (error) {
    console.error("Error fetching item:", error);
    res.status(500).json({ error: "Failed to fetch item" });
  }
});

export default router;
