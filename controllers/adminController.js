import User from "../models/User.js";
import Restaurant from "../models/Restaurant.js";
import Order from "../models/Order.js";
import MenuItem from "../models/MenuItem.js";

// ─── @desc    Get platform analytics
// ─── @route   GET /api/admin/analytics
// ─── @access  Private (admin)
export const getAnalytics = async (req, res) => {
  const [
    totalUsers,
    totalRestaurants,
    totalOrders,
    pendingRestaurants,
    recentOrders,
    revenueData,
  ] = await Promise.all([
    User.countDocuments(),
    Restaurant.countDocuments({ isApproved: true }),
    Order.countDocuments(),
    Restaurant.countDocuments({ isApproved: false }),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("customer", "name email")
      .populate("restaurant", "name"),
    Order.aggregate([
      { $match: { orderStatus: "delivered" } },
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" },
          },
          revenue: { $sum: "$total" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      { $limit: 7 },
    ]),
  ]);

  const totalRevenue = await Order.aggregate([
    { $match: { orderStatus: "delivered" } },
    { $group: { _id: null, total: { $sum: "$total" } } },
  ]);

  const ordersByStatus = await Order.aggregate([
    { $group: { _id: "$orderStatus", count: { $sum: 1 } } },
  ]);

  res.status(200).json({
    success: true,
    analytics: {
      totalUsers,
      totalRestaurants,
      totalOrders,
      pendingRestaurants,
      totalRevenue: totalRevenue[0]?.total || 0,
      recentOrders,
      revenueData,
      ordersByStatus,
    },
  });
};

// ─── @desc    Get all users
// ─── @route   GET /api/admin/users
// ─── @access  Private (admin)
export const getUsers = async (req, res) => {
  const { page = 1, limit = 20, role, search } = req.query;
  const query = {};

  if (role) query.role = role;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [users, total] = await Promise.all([
    User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    User.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    users,
    total,
    totalPages: Math.ceil(total / Number(limit)),
  });
};

// ─── @desc    Toggle user active status
// ─── @route   PUT /api/admin/users/:id/toggle
// ─── @access  Private (admin)
export const toggleUserStatus = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  if (user.role === "admin") {
    return res.status(400).json({
      success: false,
      message: "Cannot deactivate admin account",
    });
  }

  user.isActive = !user.isActive;
  await user.save();

  res.status(200).json({
    success: true,
    message: `User ${user.isActive ? "activated" : "deactivated"}`,
    user,
  });
};

// ─── @desc    Get all restaurants (admin view)
// ─── @route   GET /api/admin/restaurants
// ─── @access  Private (admin)
export const getRestaurants = async (req, res) => {
  const { page = 1, limit = 20, status, search } = req.query;
  const query = {};

  if (status === "pending") query.isApproved = false;
  if (status === "approved") query.isApproved = true;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { "address.city": { $regex: search, $options: "i" } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [restaurants, total] = await Promise.all([
    Restaurant.find(query)
      .populate("owner", "name email phone")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Restaurant.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    restaurants,
    total,
    totalPages: Math.ceil(total / Number(limit)),
  });
};

// ─── @desc    Approve or reject restaurant
// ─── @route   PUT /api/admin/restaurants/:id/approve
// ─── @access  Private (admin)
export const approveRestaurant = async (req, res) => {
  const { isApproved } = req.body;

  const restaurant = await Restaurant.findByIdAndUpdate(
    req.params.id,
    { isApproved },
    { new: true }
  ).populate("owner", "name email");

  if (!restaurant) {
    return res.status(404).json({
      success: false,
      message: "Restaurant not found",
    });
  }

  res.status(200).json({
    success: true,
    message: `Restaurant ${isApproved ? "approved" : "rejected"}`,
    restaurant,
  });
};

// ─── @desc    Toggle restaurant featured status
// ─── @route   PUT /api/admin/restaurants/:id/feature
// ─── @access  Private (admin)
export const toggleFeatured = async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);

  if (!restaurant) {
    return res.status(404).json({
      success: false,
      message: "Restaurant not found",
    });
  }

  restaurant.isFeatured = !restaurant.isFeatured;
  await restaurant.save();

  res.status(200).json({
    success: true,
    message: `Restaurant ${restaurant.isFeatured ? "featured" : "unfeatured"}`,
    restaurant,
  });
};

// ─── @desc    Get all orders (admin)
// ─── @route   GET /api/admin/orders
// ─── @access  Private (admin)
export const getAllOrders = async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const query = {};

  if (status) query.orderStatus = status;

  const skip = (Number(page) - 1) * Number(limit);

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate("customer", "name email")
      .populate("restaurant", "name")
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

// ─── @desc    Delete restaurant
// ─── @route   DELETE /api/admin/restaurants/:id
// ─── @access  Private (admin)
export const deleteRestaurant = async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);

  if (!restaurant) {
    return res.status(404).json({
      success: false,
      message: "Restaurant not found",
    });
  }

  await MenuItem.deleteMany({ restaurant: restaurant._id });
  await Restaurant.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: "Restaurant and its menu deleted successfully",
  });
};