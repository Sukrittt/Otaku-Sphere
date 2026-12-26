import { format } from "date-fns";
import { requireAdmin } from "@/lib/require-admin";

import { db } from "@/lib/db";
import { Shell } from "@/components/Shell";
import UserDataTable from "@/components/User/UserDataTable";
import { adminColumns } from "@/components/Rankings/TableColumn";
import { AdminDisplay } from "@/types/item-type";
import { Header } from "@/components/Header";
import CustomAdminSheet from "@/components/Custom-UI/CustomAdminSheet";
import { ScrollArea } from "@/ui/ScrollArea";

const AdminPage = async () => {
  await requireAdmin();

  const adminUsers = await db.user.findMany({
    where: {
      role: "ADMIN",
    },
    select: {
      name: true,
      email: true,
      createdAt: true,
      _count: { select: { anime: true } },
    },
  });

  const structuredRankingData: AdminDisplay[] = adminUsers.flatMap((user) => ({
    name: user.name,
    email: user.email,
    createdAt: format(user.createdAt, "do MMMM',' yyyy"),
    animeAdded: user._count.anime,
  }));

  return (
    <Shell layout="dashboard">
      <Header
        title="Admins"
        description="Details of all the admins on the site."
        size="sm"
      />
      <div className="space-y-4 overflow-y-auto">
        <CustomAdminSheet>Manage admin</CustomAdminSheet>
        <ScrollArea className="w-full" orientation="horizontal">
          <UserDataTable columns={adminColumns} data={structuredRankingData} />
        </ScrollArea>
      </div>
    </Shell>
  );
};

export default AdminPage;
