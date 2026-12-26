import { format } from "date-fns";
import { requireAdmin } from "@/lib/require-admin";

import { adminUserSelect } from "@/lib/selects";
import { db } from "@/lib/db";
import { Header } from "@/components/Header";
import { Shell } from "@/components/Shell";
import { UserDisplay } from "@/types/item-type";
import UserClient from "@/components/ClientWrapper/UserClient";

const UsersPage = async () => {
  await requireAdmin();

  const recentFiveUsers = await db.user.findMany({
    take: 5,
    orderBy: {
      createdAt: "desc",
    },
    select: adminUserSelect,
  });

  const structuredUserData: UserDisplay[] = recentFiveUsers.flatMap((user) => ({
    name: user.name,
    email: user.email,
    createdAt: format(new Date(user.createdAt), "do MMMM',' yyyy"),
    rating: user._count.rating,
    pollsVoted: user._count.pollVote,
    postsCreated: user._count.post,
  }));

  return (
    <Shell layout="dashboard">
      <Header
        title="Users"
        description="Details of the users on the site."
        size="sm"
      />
      <UserClient
        initialUsers={structuredUserData}
        initialFetchedUsers={recentFiveUsers}
      />
    </Shell>
  );
};

export default UsersPage;
