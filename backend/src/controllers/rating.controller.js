import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import Joi from "joi";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const ratingSchema = Joi.object({
  storeId: Joi.number().integer().required(),
  value: Joi.number().integer().min(1).max(5).required(),
});

export const submitRating = async (req, res) => {
  try {
    const { error, value } = ratingSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const { storeId, value: ratingValue } = value;
    const userId = req.user.id;

    const existing = await prisma.rating.findUnique({
      where: { userId_storeId: { userId, storeId } },
    });
    if (existing) return res.status(409).json({ message: "Rating already submitted. Use update instead." });

    const rating = await prisma.rating.create({
      data: { userId, storeId, value: ratingValue },
    });

    return res.status(201).json(rating);
  } catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateRating = async (req, res) => {
  try {
    const ratingId = parseInt(req.params.id);
    const { value: ratingValue } = req.body;

    if (!ratingValue || ratingValue < 1 || ratingValue > 5) {
      return res.status(400).json({ message: "Rating value must be between 1 and 5" });
    }

    const existing = await prisma.rating.findUnique({ where: { id: ratingId } });
    if (!existing) return res.status(404).json({ message: "Rating not found" });
    if (existing.userId !== req.user.id) return res.status(403).json({ message: "Forbidden" });

    const updated = await prisma.rating.update({
      where: { id: ratingId },
      data: { value: ratingValue },
    });

    return res.status(200).json(updated);
  } catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
};
