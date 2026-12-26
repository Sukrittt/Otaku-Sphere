import type { Prisma } from "@prisma/client";
import { z } from "zod";

import { db } from "@/lib/db";
import { communityInclude } from "@/lib/selects";
import { handleApiError, paginate, paginationSchema } from "@/lib/api";
import { getAuthSession } from "@/lib/auth";
import {
  EditCommunityValidator,
  createCommunityValidator,
} from "@/lib/validators/community";

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { name, category, description } =
      createCommunityValidator.parse(body);

    if (!category) {
      return new Response("Category is required", { status: 403 });
    }

    await db.community.create({
      data: {
        name,
        description,
        category,
        creatorId: session.user.id,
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
    const session = await getAuthSession();

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { limit, page, category, query } = paginationSchema
      .extend({
        category: z.string().nullish().optional(),
        query: z.string().nullish().optional(),
      })
      .parse({
        query: url.searchParams.get("q"),
        limit: url.searchParams.get("limit"),
        page: url.searchParams.get("page"),
        category: url.searchParams.get("category"),
      });

    // Postgres compares case-sensitively; categories are stored in lower case
    // by the form but shown capitalised.
    const whereClause: Prisma.CommunityWhereInput = {
      ...(category && {
        category: { equals: category, mode: "insensitive" },
      }),
      ...(query && { name: { contains: query, mode: "insensitive" } }),
    };

    const communities = await db.community.findMany({
      ...paginate({ limit, page }),
      orderBy: {
        post: {
          _count: "desc",
        },
      },
      where: whereClause,
      include: communityInclude,
    });

    return new Response(JSON.stringify(communities));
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

    const body = await req.json();
    const { communityId, description, name, category } =
      EditCommunityValidator.parse(body);

    if (!category) {
      return new Response("Category is required", { status: 422 });
    }

    const existingCommunity = await db.community.findUnique({
      where: {
        id: communityId,
      },
    });

    if (!existingCommunity) {
      return new Response("Not found", { status: 404 });
    }

    if (existingCommunity.creatorId !== session.user.id) {
      return new Response("Unauthorized", { status: 403 });
    }

    const community = await db.community.findFirst({
      where: {
        name,
      },
    });

    if (community && community.id !== communityId) {
      return new Response("Community name already exists", { status: 409 });
    }

    // all checks complete ✅
    await db.community.update({
      where: {
        id: communityId,
      },
      data: {
        description,
        name,
        category,
      },
    });

    return new Response("OK");
  } catch (error) {
    return handleApiError(error);
  }
}
