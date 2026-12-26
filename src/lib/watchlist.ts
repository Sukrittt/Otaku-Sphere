import { Prisma } from "@prisma/client";

import type { ZodCategoryType } from "@/types/item-type";

/**
 * Each watchlist column is its own table with identical fields, so any of the
 * three can stand in for the type of the others.
 */
export function watchlistTable(
  client: Prisma.TransactionClient,
  category: ZodCategoryType
) {
  const tables = {
    pending: client.notStartedWatching,
    watching: client.currentlyWatching,
    finished: client.finishedWatching,
  };

  return tables[category] as Prisma.TransactionClient["notStartedWatching"];
}
