import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { getDashboard, getUsers, addUser, getStores, addStore } from "../controllers/admin.controller.js";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/dashboard", getDashboard);
router.get("/users", getUsers);
router.post("/users", addUser);
router.get("/stores", getStores);
router.post("/stores", addStore);

export default router;
