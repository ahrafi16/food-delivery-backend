import User from "../models/User.js";
import { sendTokenResponse } from "../utils/generateToken.js";

// ─── @desc    Register new user
// ─── @route   POST /api/auth/register
// ─── @access  Public
export const register = async (req, res) => {
  const { name, email, password, role, phone } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: "Email already registered. Please login instead.",
    });
  }

  // Prevent anyone from registering as admin via API
  const allowedRoles = ["customer", "vendor"];
  const userRole = allowedRoles.includes(role) ? role : "customer";

  // Create user (password hashing happens in the model's pre-save hook)
  const user = await User.create({
    name,
    email,
    password,
    role: userRole,
    phone,
  });

  sendTokenResponse(user, 201, res);
};

// ─── @desc    Login user
// ─── @route   POST /api/auth/login
// ─── @access  Public
export const login = async (req, res) => {
  const { email, password } = req.body;

  // Validate input
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Please provide email and password",
    });
  }

  // Find user and explicitly include password (it's select:false in model)
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  // Check if account is active
  if (!user.isActive) {
    return res.status(401).json({
      success: false,
      message: "Your account has been deactivated. Contact support.",
    });
  }

  // Compare password
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  sendTokenResponse(user, 200, res);
};

// ─── @desc    Logout user
// ─── @route   POST /api/auth/logout
// ─── @access  Private
export const logout = async (req, res) => {
  res.cookie("token", "", {
    httpOnly: true,
    expires: new Date(0), // Expire the cookie immediately
  });

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

// ─── @desc    Get current logged in user
// ─── @route   GET /api/auth/me
// ─── @access  Private
export const getMe = async (req, res) => {
  // req.user is set by the protect middleware
  const user = await User.findById(req.user.id);

  res.status(200).json({
    success: true,
    user,
  });
};

// ─── @desc    Update user profile
// ─── @route   PUT /api/auth/update-profile
// ─── @access  Private
export const updateProfile = async (req, res) => {
  const { name, phone, address } = req.body;

  const updatedUser = await User.findByIdAndUpdate(
    req.user.id,
    { name, phone, address },
    {
      new: true,        // Return updated document
      runValidators: true, // Run schema validators on update
    }
  );

  res.status(200).json({
    success: true,
    user: updatedUser,
  });
};

// ─── @desc    Change password
// ─── @route   PUT /api/auth/change-password
// ─── @access  Private
export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  // Get user with password
  const user = await User.findById(req.user.id).select("+password");

  // Check current password
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return res.status(400).json({
      success: false,
      message: "Current password is incorrect",
    });
  }

  user.password = newPassword;
  await user.save(); // Triggers the pre-save hook to hash new password

  sendTokenResponse(user, 200, res);
};