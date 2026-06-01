import { Router } from "express";
import { submitRating, updateRating } from "../controllers/rating.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/", authenticate, submitRating);
router.put("/:id", authenticate, updateRating);

export default router;
