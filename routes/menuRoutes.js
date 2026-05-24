import express from "express";
import {
  getMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from "../controllers/menuController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:restaurantId", getMenuItems);
router.post("/", protect, authorize("vendor"), createMenuItem);
router.put("/:id", protect, authorize("vendor"), updateMenuItem);
router.delete("/:id", protect, authorize("vendor"), deleteMenuItem);

export default router;