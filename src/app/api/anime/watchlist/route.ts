import { z } from "zod";

import { db } from "@/lib/db";
import { handleApiError } from "@/lib/api";
import { getAuthSession } from "@/lib/auth";
import { watchlistTable } from "@/lib/watchlist";
import {
  AnimeWatchlistServer,
  AnimeWatchlistUpdate,
} from "@/lib/validators/anime";
import type { ZodCategoryType } from "@/types/item-type";

const categories: ZodCategoryType[] = ["pending", "watching", "finished"];

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    const userId = session.user.id;
    const items = z
      .array(AnimeWatchlistServer)
      .max(50)
      .parse(await req.json());

    if (items.length === 0) {
      return new Response("Nothing to add", { status: 422 });
    }

    const requested = new Map(
      items.map(({ animeId, category }) => [animeId, category])
    );
    const animeIds = Array.from(requested.keys());

    const found = await db.anime.count({ where: { id: { in: animeIds } } });

    if (found !== animeIds.length) {
      return new Response("Anime not found", { status: 404 });
    }

    const existing = await Promise.all(
      categories.map((category) =>
        watchlistTable(db, category).findMany({
          where: { userId, animeId: { in: animeIds } },
          select: { animeId: true },
        })
      )
    );
    const alreadyAdded = new Set(existing.flat().map((row) => row.animeId));

    await db.$transaction(
      categories.map((category) =>
        watchlistTable(db, category).createMany({
          data: animeIds
            .filter(
              (id) => requested.get(id) === category && !alreadyAdded.has(id)
            )
            .map((animeId) => ({ animeId, userId })),
        })
      )
    );

    if (alreadyAdded.size > 0) {
      return new Response("One or more anime already in watchlist", {
        status: 409,
      });
    }

    return new Response("OK");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getAuthSession();

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    const userId = session.user.id;
    const { animeId, category, dropTo } = AnimeWatchlistUpdate.parse(
      await req.json()
    );

    const moved = await db.$transaction(async (tx) => {
      const from = watchlistTable(tx, category);
      const entry = await from.findFirst({ where: { animeId, userId } });

      if (!entry) return false;

      await from.delete({ where: { id: entry.id } });

      // Keep the id: the open page still refers to this entry by it.
      await watchlistTable(tx, dropTo).create({
        data: { id: entry.id, animeId, userId },
      });

      return true;
    });

    if (!moved) {
      return new Response(`Anime not found in ${category} watchlist.`, {
        status: 404,
      });
    }

    return new Response("OK");
  } catch (error) {
    return handleApiError(error);
  }
}
