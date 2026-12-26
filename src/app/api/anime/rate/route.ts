import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { handleApiError } from "@/lib/api";
import { getAuthSession } from "@/lib/auth";
import { rateAnimeSchema } from "@/lib/validators/anime";

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await req.json();

    const { id, rating } = rateAnimeSchema.parse(body);

    const anime = await db.anime.findFirst({
      where: {
        id,
      },
    });

    if (!anime) {
      return new Response("Anime not found", { status: 404 });
    }

    const alreadyRated = await db.rating.findFirst({
      where: {
        userId: session.user.id,
        animeId: id,
      },
    });

    // Rating the same value twice removes the rating. The total is recomputed
    // from the rows so that concurrent ratings cannot make it drift.
    await db.$transaction(async (tx) => {
      await tx.rating.deleteMany({
        where: { userId: session.user.id, animeId: id },
      });

      if (alreadyRated?.rating !== rating) {
        await tx.rating.create({
          data: { userId: session.user.id, animeId: id, rating },
        });
      }

      const { _sum } = await tx.rating.aggregate({
        where: { animeId: id },
        _sum: { rating: true },
      });

      await tx.anime.update({
        where: { id },
        data: { totalRatings: _sum.rating ?? 0 },
      });
    });

    revalidatePath("/");
    revalidatePath("/leaderboard");
    revalidatePath("/browse");

    return new Response("OK");
  } catch (error) {
    return handleApiError(error);
  }
}
