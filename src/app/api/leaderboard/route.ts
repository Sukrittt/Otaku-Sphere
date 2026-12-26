import { db } from "@/lib/db";
import { handleApiError, paginate, paginationSchema } from "@/lib/api";

export async function GET(req: Request) {
  const url = new URL(req.url);

  try {
    const { limit, page } = paginationSchema.parse({
      limit: url.searchParams.get("limit"),
      page: url.searchParams.get("page"),
    });

    const leaderboardAnimes = await db.anime.findMany({
      ...paginate({ limit, page }),
      orderBy: [
        {
          totalRatings: "desc",
        },
        {
          createdAt: "desc",
        },
      ],
      include: {
        _count: { select: { rating: true } },
      },
    });

    return new Response(JSON.stringify(leaderboardAnimes));
  } catch (error) {
    return handleApiError(error);
  }
}
