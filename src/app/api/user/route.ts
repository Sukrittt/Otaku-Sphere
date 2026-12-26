import { db } from "@/lib/db";
import { handleApiError, paginate, paginationSchema } from "@/lib/api";
import { getAuthSession } from "@/lib/auth";
import { adminUserSelect } from "@/lib/selects";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const session = await getAuthSession();

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    if (session.user.role !== "ADMIN") {
      return new Response("Unauthorized", { status: 403 });
    }

    const query = searchParams.get("q");
    const pagination = paginationSchema.parse({
      limit: searchParams.get("limit") ?? 50,
      page: searchParams.get("page") ?? 1,
    });

    const users = await db.user.findMany({
      ...paginate(pagination),
      where: query ? { name: { contains: query, mode: "insensitive" } } : {},
      select: adminUserSelect,
      orderBy: {
        createdAt: "desc",
      },
    });

    return new Response(JSON.stringify(users));
  } catch (error) {
    return handleApiError(error);
  }
}
