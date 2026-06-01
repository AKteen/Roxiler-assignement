import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// GET /api/store-owner/dashboard
export const getOwnerDashboard = async (req, res) => {
  try {
    const store = await prisma.store.findUnique({
      where: { ownerId: req.user.id },
      include: {
        ratings: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!store) return res.status(404).json({ message: "No store found for this owner" });

    const avgRating =
      store.ratings.length > 0
        ? parseFloat(
            (store.ratings.reduce((s, r) => s + r.value, 0) / store.ratings.length).toFixed(1)
          )
        : null;

    const raters = store.ratings.map((r) => ({
      id: r.id,
      value: r.value,
      user: r.user,
      submittedAt: r.createdAt,
    }));

    return res.status(200).json({
      storeName: store.name,
      storeAddress: store.address,
      avgRating,
      totalRatings: store.ratings.length,
      raters,
    });
  } catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
};
