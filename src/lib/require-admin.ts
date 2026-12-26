import { redirect } from "next/navigation";

import { getAuthSession } from "./auth";

/**
 * Every admin page calls this itself: a layout is not re-rendered on client
 * navigation, so a check that lives only there can be skipped.
 */
export async function requireAdmin() {
  const session = await getAuthSession();

  if (!session) redirect("/sign-in");
  if (session.user.role !== "ADMIN") redirect("/");

  return session;
}
