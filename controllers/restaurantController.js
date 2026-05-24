import Restaurant from "../models/Restaurant.js";
import MenuItem from "../models/MenuItem.js";

// ─── @desc    Get all approved restaurants
// ─── @route   GET /api/restaurants
// ─── @access  Public
export const getRestaurants = async (req, res) => {
  const {
    search,
    cuisine,
    page = 1,
    limit = 12,
    sort = "createdAt",
  } = req.query;

  const query = { isActive: true, isApproved: true };

  // Search by name or cuisine
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { cuisine: { $regex: search, $options: "i" } },
      { "address.city": { $regex: search, $options: "i" } },
    ];
  }

  // Filter by cuisine
  if (cuisine && cuisine !== "all") {
    query.cuisine = { $in: [cuisine] };
  }

  const skip = (Number(page) - 1) * Number(limit);

  const sortOptions = {
    rating: { rating: -1 },
    newest: { createdAt: -1 },
    deliveryTime: { deliveryTime: 1 },
    deliveryFee: { deliveryFee: 1 },
  };

  const sortBy = sortOptions[sort] || { createdAt: -1 };

  const [restaurants, total] = await Promise.all([
    Restaurant.find(query)
      .populate("owner", "name email")
      .sort(sortBy)
      .skip(skip)
      .limit(Number(limit)),
    Restaurant.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    count: restaurants.length,
    total,
    totalPages: Math.ceil(total / Number(limit)),
    currentPage: Number(page),
    restaurants,
  });
};

// ─── @desc    Get single restaurant with menu
// ─── @route   GET /api/restaurants/:id
// ─── @access  Public
export const getRestaurant = async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id).populate(
    "owner",
    "name email"
  );

  if (!restaurant) {
    return res.status(404).json({
      success: false,
      message: "Restaurant not found",
    });
  }

  // Get menu items grouped by category
  const menuItems = await MenuItem.find({
    restaurant: req.params.id,
    isAvailable: true,
  }).sort({ category: 1, createdAt: -1 });

  // Group menu items by category
  const menu = menuItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {});

  res.status(200).json({
    success: true,
    restaurant,
    menu,
  });
};

// ─── @desc    Get featured restaurants
// ─── @route   GET /api/restaurants/featured
// ─── @access  Public
export const getFeaturedRestaurants = async (req, res) => {
  const restaurants = await Restaurant.find({
    isActive: true,
    isApproved: true,
    isFeatured: true,
  })
    .limit(6)
    .sort({ rating: -1 });

  res.status(200).json({
    success: true,
    restaurants,
  });
};

// ─── @desc    Create restaurant (vendor only)
// ─── @route   POST /api/restaurants
// ─── @access  Private (vendor)
export const createRestaurant = async (req, res) => {
  // Check if vendor already has a restaurant
  const existing = await Restaurant.findOne({ owner: req.user.id });
  if (existing) {
    return res.status(400).json({
      success: false,
      message: "You already have a restaurant registered",
    });
  }

  const restaurant = await Restaurant.create({
    ...req.body,
    owner: req.user.id,
  });

  res.status(201).json({
    success: true,
    message: "Restaurant created successfully. Waiting for admin approval.",
    restaurant,
  });
};

// ─── @desc    Update restaurant
// ─── @route   PUT /api/restaurants/:id
// ─── @access  Private (vendor - own restaurant)
export const updateRestaurant = async (req, res) => {
  let restaurant = await Restaurant.findById(req.params.id);

  if (!restaurant) {
    return res.status(404).json({
      success: false,
      message: "Restaurant not found",
    });
  }

  // Make sure vendor owns this restaurant
  if (
    restaurant.owner.toString() !== req.user.id &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({
      success: false,
      message: "Not authorized to update this restaurant",
    });
  }

  restaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    restaurant,
  });
};

// ─── @desc    Get vendor's own restaurant
// ─── @route   GET /api/restaurants/my-restaurant
// ─── @access  Private (vendor)
export const getMyRestaurant = async (req, res) => {
  const restaurant = await Restaurant.findOne({ owner: req.user.id });

  if (!restaurant) {
    return res.status(404).json({
      success: false,
      message: "You don't have a restaurant yet",
    });
  }

  res.status(200).json({
    success: true,
    restaurant,
  });
};