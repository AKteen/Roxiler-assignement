import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { getOwnerDashboard } from "../controllers/storeOwner.controller.js";

const router = Router();

router.use(authenticate, authorize("STORE_OWNER"));

router.get("/dashboard", getOwnerDashboard);

export default router;
