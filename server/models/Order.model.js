import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  qty: {
    type: Number,
    required: true,
    min: 1,
  },
  isVeg: {
    type: Boolean,
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  itemId: {
    type: String,
    required: true,
  },
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: Number,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "preparing", "ready", "completed"],
      default: "pending",
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: "Order must have at least one item",
      },
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    restaurantId: {
      type: String,
      required: true,
    },
    tableNumber: {
      type: String,
      required: true,
    },
    customerName: {
      type: String,
      default: "",
    },
    customerPhone: {
      type: String,
      default: "",
    },
    waiterName: {
      type: String,
      default: "",
    },
    waiterId: {
      type: String,
      default: "",
    },
    feedback: {
      rating: {
        type: Number,
        min: 0,
        max: 5,
      },
      comment: {
        type: String,
        default: "",
      },
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ tableNumber: 1 });

const Order = mongoose.model("Order", orderSchema);

export default Order;
