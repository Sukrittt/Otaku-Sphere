import Link from "next/link";
import { notFound } from "next/navigation";

import { communityInclude } from "@/lib/selects";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";
import { Shell } from "@/components/Shell";
import { buttonVariants } from "@/components/ui/Button";
import { INFINITE_SCROLLING_PAGINATION_RESULTS } from "@/config";
import { categories } from "@/data/community";
import CommunityClient from "@/components/ClientWrapper/CommunityClient";

interface CommunityCategoryPageProps {
  params: Promise<{
    category: string;
  }>;
}

const CommunityCategoryPage = async ({
  params,
}: CommunityCategoryPageProps) => {
  const { category } = await params;
  const formattedCategory = category[0].toUpperCase() + category.slice(1);

  const categoryValidation = categories.find(
    (category) => category.label === formattedCategory
  );

  if (!categoryValidation) {
    notFound();
  }

  const initialCommunities = await db.community.findMany({
    take: INFINITE_SCROLLING_PAGINATION_RESULTS,
    orderBy: {
      post: {
        _count: "desc",
      },
    },
    include: communityInclude,
    where: {
      category: { equals: formattedCategory, mode: "insensitive" },
    },
  });

  return (
    <Shell layout="dashboard" className="px-1">
      <h1 className="text-3xl font-bold leading-tight tracking-tighter md:text-5xl lg:text-6xl lg:leading-[1.1]">
        {formattedCategory} Communities
      </h1>
      <Link href="/community/create" className={cn(buttonVariants(), "w-fit")}>
        Create your own community
      </Link>
      <CommunityClient
        initialCommunities={initialCommunities}
        category={formattedCategory}
      />
    </Shell>
  );
};

export default CommunityCategoryPage;
