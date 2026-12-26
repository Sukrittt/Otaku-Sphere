import { Prisma } from "@prisma/client";
import { z } from "zod";

/** Shared by every paginated GET route. Caps the page size a caller can ask for. */
export const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(50),
  page: z.coerce.number().int().min(1).max(10_000),
});

export const paginate = ({
  limit,
  page,
}: z.infer<typeof paginationSchema>) => ({
  take: limit,
  skip: (page - 1) * limit,
});

export function isDatabaseDown(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientInitializationError ||
    (error instanceof Prisma.PrismaClientKnownRequestError &&
      ["P1001", "P1002", "P1008", "P1017", "P2024"].includes(error.code))
  );
}

/** Maps whatever a route handler threw to a response. */
export function handleApiError(error: unknown) {
  if (error instanceof z.ZodError) {
    return new Response(error.message, { status: 422 });
  }

  if (error instanceof SyntaxError) {
    return new Response("Invalid JSON", { status: 400 });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return new Response("Already exists", { status: 409 });
    }
    if (error.code === "P2003" || error.code === "P2025") {
      return new Response("Not found", { status: 404 });
    }
  }

  // eslint-disable-next-line no-console
  console.error(error);

  if (isDatabaseDown(error)) {
    return new Response("The database is unavailable. Try again later.", {
      status: 503,
      headers: { "Retry-After": "60" },
    });
  }

  return new Response("Something went wrong", { status: 500 });
}
