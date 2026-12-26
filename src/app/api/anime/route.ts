import type { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/lib/db";
import { handleApiError, paginate, paginationSchema } from "@/lib/api";
import { getAuthSession } from "@/lib/auth";
import { animeSchema } from "@/lib/validators/anime";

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

    const {
      description,
      director,
      genre,
      name,
      releaseYear,
      coverImage,
      trailerLink,
    } = animeSchema.parse(body);

    const existingAnime = await db.anime.findFirst({
      where: {
        name,
      },
    });

    if (existingAnime) {
      return new Response("Anime already exists", { status: 409 });
    }

    if (!coverImage) {
      return new Response("Cover image is missing", { status: 400 });
    }

    if (genre.length === 0) {
      return new Response("Please enter a genre", { status: 422 });
    }

    if (name.includes("-")) {
      return new Response("Anime name cannot contain '-'", { status: 405 });
    }

    //all checks complete ✅
    await db.anime.create({
      data: {
        description,
        director,
        genre,
        name,
        releaseYear,
        coverImage,
        trailerLink,
        creatorId: session.user.id,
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

export async function PATCH(req: Request) {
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

    const {
      id,
      description,
      director,
      genre,
      name,
      releaseYear,
      coverImage,
      trailerLink,
    } = animeSchema.parse(body);

    const existingAnime = await db.anime.findFirst({
      where: {
        name,
      },
    });

    if (existingAnime && existingAnime.id !== id) {
      return new Response("Anime already exists", { status: 409 });
    }

    if (!coverImage) {
      return new Response("Cover image is missing", { status: 400 });
    }

    if (genre.length === 0) {
      return new Response("Please enter a genre", { status: 422 });
    }

    if (!id) {
      return new Response("Anime not found", { status: 404 });
    }

    if (name.includes("-")) {
      return new Response("Anime name cannot contain '-'", { status: 405 });
    }

    //all checks complete ✅
    await db.anime.update({
      where: {
        id,
      },
      data: {
        description,
        director,
        genre,
        name,
        releaseYear,
        coverImage,
        trailerLink,
        creatorId: session.user.id,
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

export async function GET(req: Request) {
  const url = new URL(req.url);

  try {
    const session = await getAuthSession();

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { limit, page, query, orderBy, genre, year } = paginationSchema
      .extend({
        query: z.string().nullish().optional(),
        genre: z.string().nullish().optional(),
        year: z.string().nullish().optional(),
        orderBy: z.enum(["totalRatings", "createdAt"]).nullish(),
      })
      .parse({
        limit: url.searchParams.get("limit"),
        page: url.searchParams.get("page"),
        query: url.searchParams.get("q"),
        genre: url.searchParams.get("genre"),
        year: url.searchParams.get("year"),
        orderBy: url.searchParams.get("orderBy"),
      });

    const whereClause: Prisma.AnimeWhereInput = {
      ...(genre && { genre }),
      ...(year && { releaseYear: year }),
      ...(query && { name: { contains: query, mode: "insensitive" } }),
    };

    const orderByClause: Prisma.AnimeOrderByWithRelationInput[] = [
      ...(orderBy ? [{ [orderBy]: "desc" as const }] : []),
      { createdAt: "desc" },
    ];

    const animes = await db.anime.findMany({
      ...paginate({ limit, page }),
      where: whereClause,
      orderBy: orderByClause,
    });

    return new Response(JSON.stringify(animes));
  } catch (error) {
    return handleApiError(error);
  }
}
