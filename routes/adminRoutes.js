import express from "express";
import {
  getAnalytics,
  getUsers,
  toggleUserStatus,
  getRestaurants,
  approveRestaurant,
  toggleFeatured,
  getAllOrders,
  deleteRestaurant,
} from "../controllers/adminController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// All admin routes are protected
router.use(protect);
router.use(authorize("admin"));

router.get("/analytics", getAnalytics);
router.get("/users", getUsers);
router.put("/users/:id/toggle", toggleUserStatus);
router.get("/restaurants", getRestaurants);
router.put("/restaurants/:id/approve", approveRestaurant);
router.put("/restaurants/:id/feature", toggleFeatured);
router.delete("/restaurants/:id", deleteRestaurant);
router.get("/orders", getAllOrders);

export default router;