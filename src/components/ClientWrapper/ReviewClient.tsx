"use client";
import { Session } from "next-auth";
import dynamic from "next/dynamic";
import { ExtendedReview } from "@/types/db";
import ReviewSkeleton from "@/components/SkeletonLoaders/ReviewSkeleton";

const ReviewInfiniteFetching = dynamic(() => import("@/components/Reviews"), {
  ssr: false,
  loading: () => <ReviewSkeleton />,
});

interface ReviewsProps {
  initialReviews: ExtendedReview[];
  animeId: string;
  session: Session | null;
}

const ReviewClient = ({ animeId, initialReviews, session }: ReviewsProps) => {
  return (
    <ReviewInfiniteFetching
      animeId={animeId}
      initialReviews={initialReviews}
      session={session}
    />
  );
};

export default ReviewClient;
