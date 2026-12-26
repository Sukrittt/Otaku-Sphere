import { db } from "@/lib/db";
import { handleApiError } from "@/lib/api";
import { getAuthSession } from "@/lib/auth";

/** Top anime of the genre the signed-in user has rated highest. */
export async function GET() {
  try {
    const session = await getAuthSession();

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    const favourite = await db.rating.findFirst({
      where: { userId: session.user.id },
      orderBy: { rating: "desc" },
      select: { anime: { select: { genre: true } } },
    });

    const animes = await db.anime.findMany({
      take: 5,
      where: { genre: favourite?.anime.genre },
      orderBy: { totalRatings: "desc" },
    });

    return new Response(JSON.stringify(animes));
  } catch (error) {
    return handleApiError(error);
  }
}
