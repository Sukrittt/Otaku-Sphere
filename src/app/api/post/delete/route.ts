import { db } from "@/lib/db";
import { handleApiError } from "@/lib/api";
import { getAuthSession } from "@/lib/auth";
import { DeletePostValidator } from "@/lib/validators/community";

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { postId } = DeletePostValidator.parse(body);

    const post = await db.post.findFirst({
      where: {
        id: postId,
      },
    });

    if (!post) {
      return new Response("Post not found", { status: 404 });
    }

    if (post.creatorId !== session.user.id) {
      return new Response("Forbidden", { status: 403 });
    }

    //all checks complete✅
    await db.post.delete({
      where: {
        id: postId,
      },
    });

    return new Response("OK");
  } catch (error) {
    return handleApiError(error);
  }
}
