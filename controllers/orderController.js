import Order from "../models/Order.js";
import Restaurant from "../models/Restaurant.js";

// ─── @desc    Create new order
// ─── @route   POST /api/orders
// ─── @access  Private (customer)
export const createOrder = async (req, res) => {
  const {
    restaurantId,
    items,
    deliveryAddress,
    paymentMethod,
    specialInstructions,
  } = req.body;

  // Validate restaurant exists
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    return res.status(404).json({
      success: false,
      message: "Restaurant not found",
    });
  }

  // Calculate totals
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const deliveryFee = restaurant.deliveryFee || 0;
  const total = subtotal + deliveryFee;

  // Validate minimum order
  if (subtotal < restaurant.minimumOrder) {
    return res.status(400).json({
      success: false,
      message: `Minimum order amount is ৳${restaurant.minimumOrder}`,
    });
  }

  const order = await Order.create({
    customer: req.user.id,
    restaurant: restaurantId,
    items,
    deliveryAddress,
    paymentMethod,
    specialInstructions,
    subtotal,
    deliveryFee,
    total,
    estimatedDeliveryTime: restaurant.deliveryTime + 15,
    statusHistory: [{ status: "pending", note: "Order placed successfully" }],
  });

  // Populate for response
  const populatedOrder = await Order.findById(order._id)
    .populate("restaurant", "name image phone")
    .populate("customer", "name email phone");

  // Emit real-time event to vendor
  const io = req.app.get("io");
  io.emit(`new_order_${restaurantId}`, populatedOrder);

  res.status(201).json({
    success: true,
    message: "Order placed successfully!",
    order: populatedOrder,
  });
};

// ─── @desc    Get customer's orders
// ─── @route   GET /api/orders/my-orders
// ─── @access  Private (customer)
export const getMyOrders = async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const query = { customer: req.user.id };

  if (status) query.orderStatus = status;

  const skip = (Number(page) - 1) * Number(limit);

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate("restaurant", "name image address")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Order.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    orders,
    total,
    totalPages: Math.ceil(total / Number(limit)),
  });
};

// ─── @desc    Get single order
// ─── @route   GET /api/orders/:id
// ─── @access  Private
export const getOrder = async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("restaurant", "name image phone address")
    .populate("customer", "name email phone");

  if (!order) {
    return res.status(404).json({
      success: false,
      message: "Order not found",
    });
  }

  // Only allow customer, vendor, or admin to view
  if (
    order.customer._id.toString() !== req.user.id &&
    req.user.role !== "admin" &&
    req.user.role !== "vendor"
  ) {
    return res.status(403).json({
      success: false,
      message: "Not authorized to view this order",
    });
  }

  res.status(200).json({ success: true, order });
};

// ─── @desc    Update order status (vendor/admin)
// ─── @route   PUT /api/orders/:id/status
// ─── @access  Private (vendor, admin)
export const updateOrderStatus = async (req, res) => {
  const { status, note } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({
      success: false,
      message: "Order not found",
    });
  }

  order.orderStatus = status;
  order.statusHistory.push({
    status,
    note: note || `Order ${status}`,
    timestamp: new Date(),
  });

  if (status === "delivered") {
    order.paymentStatus = "paid";
  }

  await order.save();

  // Emit real-time status update to customer
  const io = req.app.get("io");
  io.to(req.params.id).emit("order_status_update", {
    orderId: req.params.id,
    status,
    note,
    timestamp: new Date(),
  });

  res.status(200).json({
    success: true,
    message: "Order status updated",
    order,
  });
};

// ─── @desc    Cancel order
// ─── @route   PUT /api/orders/:id/cancel
// ─── @access  Private (customer)
export const cancelOrder = async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({
      success: false,
      message: "Order not found",
    });
  }

  if (order.customer.toString() !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: "Not authorized to cancel this order",
    });
  }

  // Only allow cancellation if still pending or confirmed
  if (!["pending", "confirmed"].includes(order.orderStatus)) {
    return res.status(400).json({
      success: false,
      message: "Order cannot be cancelled at this stage",
    });
  }

  order.orderStatus = "cancelled";
  order.statusHistory.push({
    status: "cancelled",
    note: "Cancelled by customer",
    timestamp: new Date(),
  });

  await order.save();

  res.status(200).json({
    success: true,
    message: "Order cancelled successfully",
    order,
  });
};

// ─── @desc    Get restaurant orders (vendor)
// ─── @route   GET /api/orders/restaurant-orders
// ─── @access  Private (vendor)
export const getRestaurantOrders = async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;

  // Find vendor's restaurant
  const restaurant = await Restaurant.findOne({ owner: req.user.id });
  if (!restaurant) {
    return res.status(404).json({
      success: false,
      message: "Restaurant not found",
    });
  }

  const query = { restaurant: restaurant._id };
  if (status) query.orderStatus = status;

  const skip = (Number(page) - 1) * Number(limit);

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate("customer", "name email phone")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Order.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    orders,
    total,
    totalPages: Math.ceil(total / Number(limit)),
  });
};