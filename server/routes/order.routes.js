import express from "express";
import Order from "../models/Order.model.js";
import Restaurant from "../models/Restaurant.model.js";

const router = express.Router();

// Generate unique order number
const generateOrderNumber = async () => {
  let orderNumber;
  let exists = true;

  while (exists) {
    orderNumber = Math.floor(100000 + Math.random() * 900000);
    const existingOrder = await Order.findOne({ orderNumber });
    exists = !!existingOrder;
  }

  return orderNumber;
};

// Create a new order
router.post("/", async (req, res) => {
  try {
    const {
      items,
      tableNumber,
      customerName,
      customerPhone,
      waiterName,
      waiterId,
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Items are required" });
    }

    if (!tableNumber) {
      return res.status(400).json({ error: "Table number is required" });
    }

    // Calculate total price
    const totalPrice = items.reduce(
      (sum, item) => sum + item.price * item.qty,
      0
    );

    // Get restaurant
    const restaurant = await Restaurant.findOne({ isOpen: true });
    if (!restaurant) {
      return res.status(404).json({ error: "Restaurant not found" });
    }

    // Generate order number
    const orderNumber = await generateOrderNumber();

    // Create order
    const order = new Order({
      orderNumber,
      status: "pending",
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        qty: item.qty,
        isVeg: item.isVeg,
        price: item.price,
        itemId: item.itemId || item.id,
      })),
      totalPrice,
      restaurantId: restaurant.id,
      tableNumber: tableNumber.toString(),
      customerName: customerName || "",
      customerPhone: customerPhone || "",
      waiterName: waiterName || "",
      waiterId: waiterId || "",
    });

    await order.save();

    res.status(201).json({
      id: order._id,
      orderNumber: order.orderNumber,
      status: order.status,
      items: order.items,
      totalPrice: order.totalPrice,
      timestamp: order.createdAt,
      tableNumber: order.tableNumber,
      waiterName: order.waiterName,
      waiterId: order.waiterId,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
    });
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ error: "Failed to create order" });
  }
});

// Get all orders (with optional status filter)
router.get("/", async (req, res) => {
  try {
    const { status } = req.query;

    const query = {};
    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query).sort({ createdAt: -1 }).limit(100);

    const formattedOrders = orders.map((order) => ({
      id: order._id,
      orderNumber: order.orderNumber,
      status: order.status,
      timestamp: order.createdAt,
      items: order.items,
      totalPrice: order.totalPrice,
      tableNumber: order.tableNumber,
      waiterName: order.waiterName,
      waiterId: order.waiterId,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
    }));

    res.json(formattedOrders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// Get orders by status
router.get("/status/:status", async (req, res) => {
  try {
    const { status } = req.params;
    const validStatuses = [
      "pending",
      "accepted",
      "preparing",
      "ready",
      "completed",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const orders = await Order.find({ status })
      .sort({ createdAt: -1 })
      .limit(100);

    const formattedOrders = orders.map((order) => ({
      id: order._id,
      orderNumber: order.orderNumber,
      status: order.status,
      timestamp: order.createdAt,
      items: order.items,
      totalPrice: order.totalPrice,
      tableNumber: order.tableNumber,
      waiterName: order.waiterName,
      waiterId: order.waiterId,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
    }));

    res.json(formattedOrders);
  } catch (error) {
    console.error("Error fetching orders by status:", error);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// Get single order by ID
router.get("/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({
      id: order._id,
      orderNumber: order.orderNumber,
      status: order.status,
      timestamp: order.createdAt,
      items: order.items,
      totalPrice: order.totalPrice,
      tableNumber: order.tableNumber,
      waiterName: order.waiterName,
      waiterId: order.waiterId,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      feedback: order.feedback,
    });
  } catch (error) {
    console.error("Error fetching order:", error);
    res.status(500).json({ error: "Failed to fetch order" });
  }
});

// Get order by order number
router.get("/number/:orderNumber", async (req, res) => {
  try {
    const order = await Order.findOne({
      orderNumber: parseInt(req.params.orderNumber),
    });
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({
      id: order._id,
      orderNumber: order.orderNumber,
      status: order.status,
      timestamp: order.createdAt,
      items: order.items,
      totalPrice: order.totalPrice,
      tableNumber: order.tableNumber,
      waiterName: order.waiterName,
      waiterId: order.waiterId,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      feedback: order.feedback,
    });
  } catch (error) {
    console.error("Error fetching order:", error);
    res.status(500).json({ error: "Failed to fetch order" });
  }
});

// Update order status
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = [
      "pending",
      "accepted",
      "preparing",
      "ready",
      "completed",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    order.status = status;
    await order.save();

    res.json({
      id: order._id,
      orderNumber: order.orderNumber,
      status: order.status,
      timestamp: order.createdAt,
      items: order.items,
      totalPrice: order.totalPrice,
      tableNumber: order.tableNumber,
      waiterName: order.waiterName,
      waiterId: order.waiterId,
    });
  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({ error: "Failed to update order status" });
  }
});

// Accept order (status: pending -> accepted)
router.post("/:id/accept", async (req, res) => {
  try {
    const { waiterName, waiterId } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (order.status !== "pending") {
      return res.status(400).json({ error: "Order cannot be accepted" });
    }

    order.status = "accepted";

    // Assign waiter if provided
    if (waiterName) {
      order.waiterName = waiterName;
    }
    if (waiterId) {
      order.waiterId = waiterId;
    }

    await order.save();

    res.json({
      id: order._id,
      orderNumber: order.orderNumber,
      status: order.status,
      timestamp: order.createdAt,
      items: order.items,
      totalPrice: order.totalPrice,
      tableNumber: order.tableNumber,
      waiterName: order.waiterName,
      waiterId: order.waiterId,
    });
  } catch (error) {
    console.error("Error accepting order:", error);
    res.status(500).json({ error: "Failed to accept order" });
  }
});

// Start preparing order (status: accepted -> preparing)
router.post("/:id/prepare", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (order.status !== "accepted") {
      return res.status(400).json({ error: "Order must be accepted first" });
    }

    order.status = "preparing";
    await order.save();

    res.json({
      id: order._id,
      orderNumber: order.orderNumber,
      status: order.status,
      timestamp: order.createdAt,
      items: order.items,
      totalPrice: order.totalPrice,
      tableNumber: order.tableNumber,
      waiterName: order.waiterName,
      waiterId: order.waiterId,
    });
  } catch (error) {
    console.error("Error updating order to preparing:", error);
    res.status(500).json({ error: "Failed to update order" });
  }
});

// Mark order as ready (status: preparing -> ready)
router.post("/:id/ready", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (order.status !== "preparing") {
      return res.status(400).json({ error: "Order must be preparing first" });
    }

    order.status = "ready";
    await order.save();

    res.json({
      id: order._id,
      orderNumber: order.orderNumber,
      status: order.status,
      timestamp: order.createdAt,
      items: order.items,
      totalPrice: order.totalPrice,
      tableNumber: order.tableNumber,
      waiterName: order.waiterName,
      waiterId: order.waiterId,
    });
  } catch (error) {
    console.error("Error marking order as ready:", error);
    res.status(500).json({ error: "Failed to mark order as ready" });
  }
});

// Complete order (status: ready -> completed)
router.post("/:id/complete", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (order.status !== "ready") {
      return res.status(400).json({ error: "Order must be ready first" });
    }

    order.status = "completed";
    await order.save();

    res.json({
      id: order._id,
      orderNumber: order.orderNumber,
      status: order.status,
      timestamp: order.createdAt,
      items: order.items,
      totalPrice: order.totalPrice,
      tableNumber: order.tableNumber,
      waiterName: order.waiterName,
      waiterId: order.waiterId,
    });
  } catch (error) {
    console.error("Error completing order:", error);
    res.status(500).json({ error: "Failed to complete order" });
  }
});

// Submit feedback for order
router.post("/:id/feedback", async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Rating must be between 1 and 5" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    order.feedback = {
      rating: parseInt(rating),
      comment: comment || "",
    };

    await order.save();

    res.json({
      id: order._id,
      orderNumber: order.orderNumber,
      feedback: order.feedback,
    });
  } catch (error) {
    console.error("Error submitting feedback:", error);
    res.status(500).json({ error: "Failed to submit feedback" });
  }
});

export default router;
