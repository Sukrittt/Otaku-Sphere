import { db } from "@/lib/db";
import { handleApiError } from "@/lib/api";
import { getAuthSession } from "@/lib/auth";
import { DeletePollValidator } from "@/lib/validators/poll";

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await req.json();

    const { pollId } = DeletePollValidator.parse(body);

    const poll = await db.poll.findFirst({
      where: {
        id: pollId,
        creatorId: session.user.id,
      },
    });

    if (!poll) {
      return new Response("Poll not found", { status: 404 });
    }

    await db.poll.delete({
      where: {
        id: pollId,
        creatorId: session.user.id,
      },
    });

    return new Response("OK");
  } catch (error) {
    return handleApiError(error);
  }
}
