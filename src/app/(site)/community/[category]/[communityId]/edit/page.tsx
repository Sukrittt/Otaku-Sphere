import { notFound, redirect } from "next/navigation";

import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { ShowBack } from "@/components/Header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import UpdateCommunityClient from "@/components/ClientWrapper/UpdateCommunityClient";

interface CommunityEditPageProps {
  params: Promise<{
    communityId: string;
  }>;
}

const CommunityEditPage = async ({ params }: CommunityEditPageProps) => {
  const { communityId } = await params;

  const community = await db.community.findFirst({
    where: {
      id: communityId,
    },
  });

  if (!community) {
    notFound();
  }

  const session = await getAuthSession();

  if (community.creatorId !== session?.user.id) {
    redirect(`/community/${community.category.toLowerCase()}/${community.id}`);
  }

  return (
    <Shell layout="dashboard">
      <Card>
        <CardHeader className="space-y-1">
          <ShowBack
            href={`/community/${community.category.toLowerCase()}/${
              community.id
            }`}
          />
          <CardTitle className="text-2xl">Update community</CardTitle>
          <CardDescription>
            Update the content of this community.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UpdateCommunityClient community={community} />
        </CardContent>
      </Card>
    </Shell>
  );
};

export default CommunityEditPage;
