import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Restaurant name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    image: {
      type: String,
      default: "",
    },
    coverImage: {
      type: String,
      default: "",
    },
    cuisine: {
      type: [String],
      required: [true, "At least one cuisine type is required"],
    },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, default: "" },
      zipCode: { type: String, default: "" },
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
    },
    openingHours: {
      monday:    { open: { type: String, default: "09:00" }, close: { type: String, default: "22:00" }, isOpen: { type: Boolean, default: true } },
      tuesday:   { open: { type: String, default: "09:00" }, close: { type: String, default: "22:00" }, isOpen: { type: Boolean, default: true } },
      wednesday: { open: { type: String, default: "09:00" }, close: { type: String, default: "22:00" }, isOpen: { type: Boolean, default: true } },
      thursday:  { open: { type: String, default: "09:00" }, close: { type: String, default: "22:00" }, isOpen: { type: Boolean, default: true } },
      friday:    { open: { type: String, default: "09:00" }, close: { type: String, default: "22:00" }, isOpen: { type: Boolean, default: true } },
      saturday:  { open: { type: String, default: "09:00" }, close: { type: String, default: "22:00" }, isOpen: { type: Boolean, default: true } },
      sunday:    { open: { type: String, default: "09:00" }, close: { type: String, default: "22:00" }, isOpen: { type: Boolean, default: false } },
    },
    deliveryTime: {
      type: Number,
      default: 30, // in minutes
    },
    deliveryFee: {
      type: Number,
      default: 0,
    },
    minimumOrder: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isApproved: {
      type: Boolean,
      default: false, // Admin must approve vendors
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Index for search performance
restaurantSchema.index({ name: "text", description: "text", cuisine: "text" });
restaurantSchema.index({ isActive: 1, isApproved: 1 });

const Restaurant = mongoose.model("Restaurant", restaurantSchema);
export default Restaurant;