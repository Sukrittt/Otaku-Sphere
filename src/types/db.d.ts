import type { Prisma } from "@prisma/client";

import type {
  adminUserSelect,
  communityInclude,
  pollInclude,
  postInclude,
  publicUser,
  reviewInclude,
} from "@/lib/selects";

export type ExtendedCommunity = Prisma.CommunityGetPayload<{
  include: typeof communityInclude;
}>;

export type ExtendedPost = Prisma.PostGetPayload<{
  include: typeof postInclude;
}>;

export type ExtendedComment = Prisma.CommentGetPayload<{
  include: { author: { select: typeof publicUser } };
}>;

export type ExtendedAnime = Prisma.AnimeGetPayload<{
  include: { _count: { select: { rating: true } } };
}>;

export type ExtendedReview = Prisma.ReviewsGetPayload<{
  include: ReturnType<typeof reviewInclude>;
}>;

export type ExtendedUser = Prisma.UserGetPayload<{
  select: typeof adminUserSelect;
}>;

export type ExtendedPoll = Prisma.PollGetPayload<{
  include: ReturnType<typeof pollInclude>;
}>;
