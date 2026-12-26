import { z } from "zod";

import { db } from "@/lib/db";
import { reviewInclude } from "@/lib/selects";
import { handleApiError, paginate, paginationSchema } from "@/lib/api";
import { getAuthSession } from "@/lib/auth";
import { AnimeReviewServerSchema } from "@/lib/validators/anime";

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await req.json();

    const { animeId, review, title } = AnimeReviewServerSchema.parse(body);

    const anime = await db.anime.findUnique({
      where: {
        id: animeId,
      },
    });

    if (!anime) {
      return new Response("Anime not found", { status: 404 });
    }

    await db.reviews.create({
      data: {
        text: review,
        animeId,
        userId: session.user.id,
        title,
      },
    });

    return new Response("OK");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url);

  try {
    const { limit, page, animeId } = paginationSchema
      .extend({
        animeId: z.string(),
      })
      .parse({
        limit: url.searchParams.get("limit"),
        page: url.searchParams.get("page"),
        animeId: url.searchParams.get("animeId"),
      });

    const session = await getAuthSession();

    const reviews = await db.reviews.findMany({
      ...paginate({ limit, page }),
      where: {
        animeId,
      },
      include: reviewInclude(session?.user.id),
      orderBy: [{ reviewLikes: { _count: "desc" } }, { createdAt: "desc" }],
    });

    return new Response(JSON.stringify(reviews));
  } catch (error) {
    return handleApiError(error);
  }
}
