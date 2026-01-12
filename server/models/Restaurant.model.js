import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
    },
    currency: {
      type: String,
      default: "INR",
    },
    isOpen: {
      type: Boolean,
      default: true,
    },
    deliveryTime: {
      type: String,
      default: "30-40 mins",
    },
  },
  {
    timestamps: true,
  }
);

const Restaurant = mongoose.model("Restaurant", restaurantSchema);

export default Restaurant;
