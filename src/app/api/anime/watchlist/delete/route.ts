import { db } from "@/lib/db";
import { handleApiError } from "@/lib/api";
import { getAuthSession } from "@/lib/auth";
import { watchlistTable } from "@/lib/watchlist";
import { AnimeWatchlistDelete } from "@/lib/validators/anime";

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { category, watchlistId } = AnimeWatchlistDelete.parse(
      await req.json()
    );

    const { count } = await watchlistTable(db, category).deleteMany({
      where: { id: watchlistId, userId: session.user.id },
    });

    if (count === 0) {
      return new Response(`Anime not found in ${category} watchlist.`, {
        status: 404,
      });
    }

    return new Response("OK");
  } catch (error) {
    return handleApiError(error);
  }
}
