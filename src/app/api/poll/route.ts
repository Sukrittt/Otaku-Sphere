import { z } from "zod";

import { db } from "@/lib/db";
import { pollInclude } from "@/lib/selects";
import { handleApiError, paginate, paginationSchema } from "@/lib/api";
import { getAuthSession } from "@/lib/auth";
import { CreatePollValidatorServer } from "@/lib/validators/poll";

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await req.json();

    const formattedBody = {
      ...body,
      expiresAt: new Date(body.expiresAt),
    };

    const { expiresAt, options, question } =
      CreatePollValidatorServer.parse(formattedBody);

    if (!expiresAt) {
      return new Response("You have to set an expiration date", {
        status: 422,
      });
    }

    const existingQuestion = await db.poll.findFirst({
      where: {
        question,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (existingQuestion) {
      return new Response("Poll already exists", {
        status: 409,
      });
    }

    await db.poll.create({
      data: {
        question,
        expiresAt,
        creatorId: session.user.id,
        option: { create: options.map((option) => ({ option })) },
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

    const { limit, page, expiresAt } = paginationSchema
      .extend({
        expiresAt: z.enum(["gt", "lte"]),
      })
      .parse({
        limit: url.searchParams.get("limit"),
        page: url.searchParams.get("page"),
        expiresAt: url.searchParams.get("expiresAt"),
      });

    const polls = await db.poll.findMany({
      ...paginate({ limit, page }),
      orderBy: { createdAt: "desc" },
      include: pollInclude(session.user.id),
      where: {
        expiresAt: {
          [expiresAt]: new Date(),
        },
      },
    });

    return new Response(JSON.stringify(polls));
  } catch (error) {
    return handleApiError(error);
  }
}
