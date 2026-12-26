import { reviewInclude } from "@/lib/selects";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { INFINITE_SCROLLING_PAGINATION_ANIME } from "@/config";
import ReviewClient from "@/components/ClientWrapper/ReviewClient";

interface ReviewsProps {
  animeId: string;
}

const Reviews = async ({ animeId }: ReviewsProps) => {
  const session = await getAuthSession();

  const reviews = await db.reviews.findMany({
    where: {
      animeId,
    },
    include: reviewInclude(session?.user.id),
    orderBy: [{ reviewLikes: { _count: "desc" } }, { createdAt: "desc" }],
    take: INFINITE_SCROLLING_PAGINATION_ANIME,
  });

  return (
    <ReviewClient
      animeId={animeId}
      session={session}
      initialReviews={reviews}
    />
  );
};

export default Reviews;
