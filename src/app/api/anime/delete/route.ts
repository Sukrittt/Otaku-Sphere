import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { handleApiError } from "@/lib/api";
import { getAuthSession } from "@/lib/auth";
import { idAnimeSchema } from "@/lib/validators/anime";

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    const isAdmin = await db.user.findFirst({
      where: {
        id: session.user.id,
      },
    });

    if (!isAdmin) {
      return new Response("User not found", { status: 404 });
    }

    if (isAdmin.role !== "ADMIN") {
      return new Response("Forbidden", { status: 403 });
    }

    const body = await req.json();
    const { id } = idAnimeSchema.parse(body);

    const anime = await db.anime.findFirst({
      where: {
        id,
      },
    });

    if (!anime) {
      return new Response("Anime not found", { status: 404 });
    }

    //all checks complete ✅
    await db.anime.delete({
      where: {
        id,
      },
    });

    revalidatePath("/");
    revalidatePath("/leaderboard");
    revalidatePath("/browse");

    return new Response("OK");
  } catch (error) {
    return handleApiError(error);
  }
}
