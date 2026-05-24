import express from "express";
import {
  getRestaurants,
  getRestaurant,
  getFeaturedRestaurants,
  createRestaurant,
  updateRestaurant,
  getMyRestaurant,
} from "../controllers/restaurantController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getRestaurants);
router.get("/featured", getFeaturedRestaurants);
router.get("/my-restaurant", protect, authorize("vendor"), getMyRestaurant);
router.get("/:id", getRestaurant);

// Private routes
router.post("/", protect, authorize("vendor"), createRestaurant);
router.put("/:id", protect, authorize("vendor", "admin"), updateRestaurant);

export default router;