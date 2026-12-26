import { db } from "@/lib/db";
import { handleApiError } from "@/lib/api";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q");

  if (!q || typeof q !== "string") {
    return new Response("Invalid Query", { status: 400 });
  }

  try {
    const results = await db.anime.findMany({
      where: {
        name: {
          contains: q,
          mode: "insensitive",
        },
      },
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        totalRatings: "desc",
      },
      take: 5,
    });

    results.sort((a, b) => a.name.length - b.name.length);

    return new Response(JSON.stringify(results));
  } catch (error) {
    return handleApiError(error);
  }
}
