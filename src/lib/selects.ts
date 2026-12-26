import type { Prisma } from "@prisma/client";

/** The only user fields other people may see. Never `include` a whole user. */
export const publicUser = {
  id: true,
  name: true,
  image: true,
} satisfies Prisma.UserSelect;

/** Vote totals for everyone, but only the viewer's own votes. */
export const pollInclude = (viewerId: string) =>
  ({
    option: {
      orderBy: { id: "asc" },
      include: {
        vote: { where: { userId: viewerId } },
        _count: { select: { vote: true } },
      },
    },
    creator: { select: publicUser },
  } satisfies Prisma.PollInclude);

/** Like totals for everyone, but only the viewer's own like. */
export const reviewInclude = (viewerId: string | undefined) =>
  ({
    user: { select: publicUser },
    reviewLikes: { where: { userId: viewerId ?? "" } },
    _count: { select: { reviewLikes: true } },
  } satisfies Prisma.ReviewsInclude);

export const postInclude = {
  creator: { select: publicUser },
  community: true,
  _count: { select: { comment: true } },
} satisfies Prisma.PostInclude;

export const communityInclude = {
  creator: { select: publicUser },
} satisfies Prisma.CommunityInclude;

/** Admin only: includes the email address. */
export const adminUserSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  _count: { select: { pollVote: true, post: true, rating: true } },
} satisfies Prisma.UserSelect;
