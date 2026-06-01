import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export const getStores = async (req, res) => {
  try {
    const userId = req.user.id;

    const stores = await prisma.store.findMany({
      include: {
        ratings: true,
      },
    });

    const result = stores.map((store) => {
      const totalRatings = store.ratings.length;
      const overallRating =
        totalRatings > 0
          ? parseFloat(
              (store.ratings.reduce((sum, r) => sum + r.value, 0) / totalRatings).toFixed(1)
            )
          : null;

      const userRating = store.ratings.find((r) => r.userId === userId);

      return {
        id: store.id,
        name: store.name,
        address: store.address,
        overallRating,
        userRating: userRating ? userRating.value : null,
        userRatingId: userRating ? userRating.id : null,
      };
    });

    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
};
