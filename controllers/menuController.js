import MenuItem from "../models/MenuItem.js";
import Restaurant from "../models/Restaurant.js";

// ─── @desc    Get menu items for a restaurant
// ─── @route   GET /api/menu/:restaurantId
// ─── @access  Public
export const getMenuItems = async (req, res) => {
  const menuItems = await MenuItem.find({
    restaurant: req.params.restaurantId,
  }).sort({ category: 1 });

  res.status(200).json({ success: true, menuItems });
};

// ─── @desc    Create menu item
// ─── @route   POST /api/menu
// ─── @access  Private (vendor)
export const createMenuItem = async (req, res) => {
  const restaurant = await Restaurant.findOne({ owner: req.user.id });
  if (!restaurant) {
    return res.status(404).json({
      success: false,
      message: "Restaurant not found",
    });
  }

  const menuItem = await MenuItem.create({
    ...req.body,
    restaurant: restaurant._id,
  });

  res.status(201).json({ success: true, menuItem });
};

// ─── @desc    Update menu item
// ─── @route   PUT /api/menu/:id
// ─── @access  Private (vendor)
export const updateMenuItem = async (req, res) => {
  const menuItem = await MenuItem.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!menuItem) {
    return res.status(404).json({
      success: false,
      message: "Menu item not found",
    });
  }

  res.status(200).json({ success: true, menuItem });
};

// ─── @desc    Delete menu item
// ─── @route   DELETE /api/menu/:id
// ─── @access  Private (vendor)
export const deleteMenuItem = async (req, res) => {
  const menuItem = await MenuItem.findByIdAndDelete(req.params.id);

  if (!menuItem) {
    return res.status(404).json({
      success: false,
      message: "Menu item not found",
    });
  }

  res.status(200).json({ success: true, message: "Item deleted" });
};