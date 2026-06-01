import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { hashPassword } from "../utils/hash.js";
import Joi from "joi";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const addUserSchema = Joi.object({
  name: Joi.string().min(20).max(60).required(),
  email: Joi.string().email().required(),
  address: Joi.string().max(400).required(),
  password: Joi.string()
    .min(8)
    .max(16)
    .pattern(/^(?=.*[A-Z])(?=.*[!@#$%^&*])/)
    .required()
    .messages({
      "string.pattern.base": "Password must have at least one uppercase letter and one special character",
    }),
  role: Joi.string().valid("USER", "STORE_OWNER").required(),
});

// GET /api/admin/dashboard
export const getDashboard = async (req, res) => {
  try {
    const [userCount, storeCount, ratingCount] = await Promise.all([
      prisma.user.count({ where: { role: { in: ["USER", "STORE_OWNER"] } } }),
      prisma.store.count(),
      prisma.rating.count(),
    ]);

    return res.status(200).json({ userCount, storeCount, ratingCount });
  } catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

// GET /api/admin/users
export const getUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        store: {
          select: {
            ratings: { select: { value: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const result = users.map((user) => {
      const ratings = user.store?.ratings ?? [];
      const avgRating =
        ratings.length > 0
          ? parseFloat((ratings.reduce((s, r) => s + r.value, 0) / ratings.length).toFixed(1))
          : null;

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
        avgRating,
      };
    });

    return res.status(200).json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
};

// POST /api/admin/users
export const addUser = async (req, res) => {
  try {
    const { error, value } = addUserSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const { name, email, address, password, role } = value;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ message: "Email already in use" });

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: { name, email, address, password: hashedPassword, role },
      select: { id: true, name: true, email: true, address: true, role: true },
    });

    return res.status(201).json(user);
  } catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

const addStoreSchema = Joi.object({
  name: Joi.string().min(20).max(60).required(),
  email: Joi.string().email().required(),
  address: Joi.string().max(400).required(),
  ownerId: Joi.number().integer().required(),
});

// GET /api/admin/stores
export const getStores = async (req, res) => {
  try {
    const stores = await prisma.store.findMany({
      include: {
        owner: { select: { id: true, name: true, email: true } },
        ratings: { select: { value: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const result = stores.map((store) => {
      const avgRating =
        store.ratings.length > 0
          ? parseFloat((store.ratings.reduce((s, r) => s + r.value, 0) / store.ratings.length).toFixed(1))
          : null;

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        owner: store.owner,
        avgRating,
      };
    });

    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

// POST /api/admin/stores
export const addStore = async (req, res) => {
  try {
    const { error, value } = addStoreSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const { name, email, address, ownerId } = value;

    const owner = await prisma.user.findUnique({ where: { id: ownerId } });
    if (!owner || owner.role !== "STORE_OWNER") {
      return res.status(400).json({ message: "Owner must be a user with Store Owner role" });
    }

    const existingStore = await prisma.store.findUnique({ where: { ownerId } });
    if (existingStore) return res.status(409).json({ message: "This owner already has a store" });

    const existing = await prisma.store.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ message: "Store email already in use" });

    const store = await prisma.store.create({
      data: { name, email, address, ownerId },
      select: { id: true, name: true, email: true, address: true },
    });

    return res.status(201).json(store);
  } catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
};
