import mongoose from "mongoose";
import dotenv from "dotenv";
import Restaurant from "../models/Restaurant.model.js";
import Category from "../models/Category.model.js";
import Item from "../models/Item.model.js";

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://sailesh:Admin%40123@cluster0.imdp3r0.mongodb.net/menu_db?retryWrites=true&w=majority";

// Menu data from constant/index.jsx
const MENU_DATA = {
  restaurant: {
    id: "REST001",
    name: "Spice Junction",
    currency: "INR",
    isOpen: true,
    deliveryTime: "30-40 mins",
  },
  categories: [
    {
      id: "CAT01",
      name: "Starters",
      items: [
        {
          id: "ITEM001",
          name: "Veg Manchurian",
          description: "Crispy vegetable balls tossed in Indo-Chinese sauce",
          price: 160,
          isVeg: true,
          isAvailable: true,
          image: "/images/veg-manchurian.jpg",
          addons: [
            { id: "ADD01", name: "Extra Sauce", price: 20 },
            { id: "ADD02", name: "Cheese", price: 30 },
          ],
        },
        {
          id: "ITEM002",
          name: "Chicken 65",
          description: "Spicy deep-fried chicken with curry leaves",
          price: 220,
          isVeg: false,
          isAvailable: true,
          image: "/images/chicken-65.jpg",
          addons: [],
        },
        {
          id: "ITEM007",
          name: "Paneer Tikka",
          description: "Char-grilled paneer cubes with spices",
          price: 240,
          isVeg: true,
          isAvailable: true,
          image: "/images/paneer-tikka.jpg",
          addons: [{ id: "ADD06", name: "Mint Chutney", price: 15 }],
        },
        {
          id: "ITEM008",
          name: "Chicken Lollipop",
          description: "Crispy fried chicken wings",
          price: 260,
          isVeg: false,
          isAvailable: true,
          image: "/images/chicken-lollipop.jpg",
          addons: [],
        },
      ],
    },
    {
      id: "CAT02",
      name: "Main Course",
      items: [
        {
          id: "ITEM003",
          name: "Paneer Butter Masala",
          description: "Paneer cubes cooked in rich tomato gravy",
          price: 260,
          isVeg: true,
          isAvailable: true,
          image: "/images/paneer-butter-masala.jpg",
          addons: [{ id: "ADD03", name: "Extra Paneer", price: 50 }],
        },
        {
          id: "ITEM004",
          name: "Chicken Biryani",
          description: "Aromatic basmati rice cooked with spices and chicken",
          price: 320,
          isVeg: false,
          isAvailable: true,
          image: "/images/chicken-biryani.jpg",
          addons: [
            { id: "ADD04", name: "Extra Raita", price: 20 },
            { id: "ADD05", name: "Extra Chicken", price: 70 },
          ],
        },
        {
          id: "ITEM009",
          name: "Veg Biryani",
          description: "Long grain rice cooked with mixed vegetables",
          price: 240,
          isVeg: true,
          isAvailable: true,
          image: "/images/veg-biryani.jpg",
          addons: [{ id: "ADD07", name: "Extra Raita", price: 20 }],
        },
        {
          id: "ITEM010",
          name: "Butter Chicken",
          description: "Creamy tomato-based chicken curry",
          price: 340,
          isVeg: false,
          isAvailable: true,
          image: "/images/butter-chicken.jpg",
          addons: [{ id: "ADD08", name: "Extra Gravy", price: 40 }],
        },
      ],
    },
    {
      id: "CAT03",
      name: "Combos",
      items: [
        {
          id: "ITEM005",
          name: "Veg Meal Combo",
          description: "Rice, dal, paneer curry, roti, salad",
          price: 280,
          isVeg: true,
          isAvailable: true,
          image: "/images/veg-combo.jpg",
          addons: [],
        },
        {
          id: "ITEM011",
          name: "Non-Veg Meal Combo",
          description: "Rice, chicken curry, roti, salad",
          price: 330,
          isVeg: false,
          isAvailable: true,
          image: "/images/nonveg-combo.jpg",
          addons: [],
        },
      ],
    },
    {
      id: "CAT05",
      name: "Breads",
      items: [
        {
          id: "ITEM012",
          name: "Butter Naan",
          description: "Soft naan with butter",
          price: 45,
          isVeg: true,
          isAvailable: true,
          image: "/images/butter-naan.jpg",
          addons: [],
        },
        {
          id: "ITEM013",
          name: "Tandoori Roti",
          description: "Whole wheat roti cooked in tandoor",
          price: 30,
          isVeg: true,
          isAvailable: true,
          image: "/images/tandoori-roti.jpg",
          addons: [],
        },
      ],
    },
    {
      id: "CAT04",
      name: "Beverages",
      items: [
        {
          id: "ITEM006",
          name: "Fresh Lime Soda",
          description: "Refreshing lime soda (sweet/salt)",
          price: 90,
          isVeg: true,
          isAvailable: true,
          image: "/images/lime-soda.jpg",
          addons: [],
        },
        {
          id: "ITEM014",
          name: "Masala Buttermilk",
          description: "Spiced chilled buttermilk",
          price: 60,
          isVeg: true,
          isAvailable: true,
          image: "/images/buttermilk.jpg",
          addons: [],
        },
      ],
    },
    {
      id: "CAT06",
      name: "Desserts",
      items: [
        {
          id: "ITEM015",
          name: "Gulab Jamun",
          description: "Soft milk-solid dumplings in sugar syrup",
          price: 90,
          isVeg: true,
          isAvailable: true,
          image: "/images/gulab-jamun.jpg",
          addons: [],
        },
        {
          id: "ITEM016",
          name: "Vanilla Ice Cream",
          description: "Classic vanilla scoop",
          price: 80,
          isVeg: true,
          isAvailable: true,
          image: "/images/vanilla-icecream.jpg",
          addons: [{ id: "ADD09", name: "Chocolate Syrup", price: 20 }],
        },
      ],
    },
  ],
};

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    console.log("🗑️  Clearing existing data...");
    await Restaurant.deleteMany({});
    await Category.deleteMany({});
    await Item.deleteMany({});
    console.log("✅ Cleared existing data");

    // Seed Restaurant
    console.log("📝 Seeding restaurant...");
    const restaurant = new Restaurant(MENU_DATA.restaurant);
    await restaurant.save();
    console.log("✅ Restaurant seeded:", restaurant.name);

    // Seed Categories
    console.log("📝 Seeding categories...");
    const categoryPromises = MENU_DATA.categories.map((category) => {
      const cat = new Category({
        id: category.id,
        name: category.name,
        restaurantId: MENU_DATA.restaurant.id,
      });
      return cat.save();
    });
    await Promise.all(categoryPromises);
    console.log("✅ Categories seeded:", categoryPromises.length);

    // Seed Items
    console.log("📝 Seeding items...");
    const itemPromises = [];
    MENU_DATA.categories.forEach((category) => {
      category.items.forEach((item) => {
        const itemDoc = new Item({
          ...item,
          categoryId: category.id,
          restaurantId: MENU_DATA.restaurant.id,
        });
        itemPromises.push(itemDoc.save());
      });
    });
    await Promise.all(itemPromises);
    console.log("✅ Items seeded:", itemPromises.length);

    console.log("\n🎉 Database seeded successfully!");
    console.log(`   Restaurant: ${MENU_DATA.restaurant.name}`);
    console.log(`   Categories: ${MENU_DATA.categories.length}`);
    console.log(`   Items: ${itemPromises.length}`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
};

seedDatabase();
