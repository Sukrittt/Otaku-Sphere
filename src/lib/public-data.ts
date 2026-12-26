import "server-only";

import { isDatabaseDown } from "./api";

/**
 * For pages that are cached and shared by everyone.
 *
 * While building, an unreachable database yields null, so the deployment still
 * succeeds and the page says the data is unavailable. Afterwards the error is
 * thrown: Next.js then keeps serving the last good copy and tries again later.
 */
export async function publicData<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (error) {
    if (
      process.env.NEXT_PHASE === "phase-production-build" &&
      isDatabaseDown(error)
    ) {
      return null;
    }

    throw error;
  }
}
