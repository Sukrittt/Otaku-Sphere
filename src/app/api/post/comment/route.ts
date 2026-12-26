import { z } from "zod";

import { db } from "@/lib/db";
import { publicUser } from "@/lib/selects";
import { handleApiError, paginate, paginationSchema } from "@/lib/api";
import { getAuthSession } from "@/lib/auth";
import { CreateServerCommentValidator } from "@/lib/validators/community";

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { postId, text } = CreateServerCommentValidator.parse(body);

    const post = await db.post.findUnique({
      where: {
        id: postId,
      },
    });

    if (!post) {
      return new Response("Post not found", { status: 404 });
    }

    await db.comment.create({
      data: {
        text,
        postId,
        authorId: session.user.id,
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

    const { limit, page, postId } = paginationSchema
      .extend({
        postId: z.string(),
      })
      .parse({
        limit: url.searchParams.get("limit"),
        page: url.searchParams.get("page"),
        postId: url.searchParams.get("postId"),
      });

    const comments = await db.comment.findMany({
      ...paginate({ limit, page }),
      where: {
        postId,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        author: { select: publicUser },
      },
    });

    return new Response(JSON.stringify(comments));
  } catch (error) {
    return handleApiError(error);
  }
}
