import { z } from "zod";

import { getAuthSession } from "@/lib/auth";
import { creatPostServerValidator } from "@/lib/validators/community";
import { db } from "@/lib/db";
import { postInclude } from "@/lib/selects";
import { handleApiError, paginate, paginationSchema } from "@/lib/api";

export async function POST(req: Request) {
  const url = new URL(req.url);
  try {
    const session = await getAuthSession();

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await req.json();

    const extendedBody = {
      ...body,
      communityId: url.searchParams.get("communityId"),
    };

    const { communityId, text, title } =
      creatPostServerValidator.parse(extendedBody);

    await db.post.create({
      data: {
        title,
        message: text,
        communityId,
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

    const { limit, page, communityId } = paginationSchema
      .extend({
        communityId: z.string(),
      })
      .parse({
        limit: url.searchParams.get("limit"),
        page: url.searchParams.get("page"),
        communityId: url.searchParams.get("communityId"),
      });

    const posts = await db.post.findMany({
      ...paginate({ limit, page }),
      where: {
        communityId,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: postInclude,
    });

    return new Response(JSON.stringify(posts));
  } catch (error) {
    return handleApiError(error);
  }
}
