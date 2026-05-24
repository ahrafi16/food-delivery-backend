import express from "express";
import {
  createOrder,
  getMyOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder,
  getRestaurantOrders,
} from "../controllers/orderController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes are protected
router.use(protect);

router.post("/", authorize("customer"), createOrder);
router.get("/my-orders", authorize("customer"), getMyOrders);
router.get(
  "/restaurant-orders",
  authorize("vendor"),
  getRestaurantOrders
);
router.get("/:id", getOrder);
router.put(
  "/:id/status",
  authorize("vendor", "admin"),
  updateOrderStatus
);
router.put("/:id/cancel", authorize("customer"), cancelOrder);

export default router;