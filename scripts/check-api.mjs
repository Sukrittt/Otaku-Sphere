/**
 * Exercises every API route as a visitor, two members and an admin.
 *
 *   npm run db:setup && npm run build && npm start      (against a LOCAL database)
 *   BASE_URL=http://localhost:3000 node scripts/check-api.mjs
 *
 * Needs the server's DATABASE_URL and NEXTAUTH_SECRET in the environment. It
 * creates its own users and records and removes them at the end.
 */
import assert from "node:assert/strict";
import { PrismaClient } from "@prisma/client";
import { encode } from "next-auth/jwt";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const isLocal = (url) =>
  ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

if (!isLocal(BASE) || !isLocal(process.env.DATABASE_URL)) {
  throw new Error("Refusing to run against anything but localhost.");
}

const db = new PrismaClient();
const run = `check${Date.now()}`;

async function user(name, role = "USER") {
  const row = await db.user.create({
    data: {
      name: `${name} ${run}`,
      username: `${name}-${run}`,
      email: `${name}-${run}@example.com`,
      role,
    },
  });
  const token = await encode({
    token: { id: row.id, email: row.email, role },
    secret: process.env.NEXTAUTH_SECRET,
  });
  return { ...row, cookie: `next-auth.session-token=${token}` };
}

async function call(as, method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    redirect: "manual",
    headers: {
      ...(as && { cookie: as.cookie }),
      ...(body !== undefined && { "content-type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: res.status, text, json };
}

let checks = 0;
async function expect(status, as, method, path, body) {
  const res = await call(as, method, path, body);
  assert.equal(
    res.status,
    status,
    `${method} ${path} as ${as?.name ?? "visitor"}: got ${
      res.status
    } (${res.text.slice(0, 200)})`
  );
  assert.ok(
    path.startsWith("/api/user") || !res.text.includes("@example.com"),
    `${method} ${path} leaks an email address`
  );
  checks++;
  return res;
}

const alice = await user("alice");
const bob = await user("bob");
const admin = await user("admin", "ADMIN");
const users = [alice, bob, admin];

try {
  // --- visitors cannot write or read members-only lists
  for (const [method, path] of [
    ["POST", "/api/anime"],
    ["PATCH", "/api/anime"],
    ["POST", "/api/anime/delete"],
    ["POST", "/api/anime/rate"],
    ["POST", "/api/anime/review"],
    ["POST", "/api/anime/review/like"],
    ["POST", "/api/anime/review/delete"],
    ["POST", "/api/anime/watchlist"],
    ["PATCH", "/api/anime/watchlist"],
    ["POST", "/api/anime/watchlist/delete"],
    ["POST", "/api/community"],
    ["PATCH", "/api/community"],
    ["POST", "/api/community/delete"],
    ["POST", "/api/poll"],
    ["POST", "/api/poll/vote"],
    ["POST", "/api/poll/vote/undo"],
    ["POST", "/api/poll/delete"],
    ["POST", "/api/post"],
    ["POST", "/api/post/like"],
    ["POST", "/api/post/comment"],
    ["POST", "/api/post/delete"],
    ["POST", "/api/user/admin"],
    ["PATCH", "/api/user/admin"],
  ])
    await expect(401, null, method, path, {});
  for (const path of [
    "/api/anime?limit=5&page=1",
    "/api/anime/for-you",
    "/api/community?limit=5&page=1",
    "/api/poll?limit=5&page=1&expiresAt=gt",
    "/api/post?limit=5&page=1&communityId=x",
    "/api/post/comment?limit=5&page=1&postId=x",
    "/api/user?limit=5&page=1",
  ])
    await expect(401, null, "GET", path);

  // --- admin only
  const anime = {
    name: `Test ${run}`,
    description: "A test anime.",
    genre: "comedy",
    releaseYear: "2020",
    director: "Nobody",
    trailerLink: "https://example.org/t",
    coverImage: "https://utfs.io/f/none.png",
  };
  await expect(403, alice, "POST", "/api/anime", anime);
  await expect(400, admin, "POST", "/api/anime", {
    ...anime,
    coverImage: undefined,
  });
  await expect(405, admin, "POST", "/api/anime", { ...anime, name: "a-b-c" });
  await expect(200, admin, "POST", "/api/anime", anime);
  await expect(409, admin, "POST", "/api/anime", anime);
  const { id: animeId } = await db.anime.findUniqueOrThrow({
    where: { name: anime.name },
  });
  await expect(403, alice, "PATCH", "/api/anime", { ...anime, id: animeId });
  await expect(404, admin, "PATCH", "/api/anime", {
    ...anime,
    name: `Other ${run}`,
  });
  await expect(200, admin, "PATCH", "/api/anime", {
    ...anime,
    id: animeId,
    director: "Somebody",
  });
  await expect(403, alice, "GET", "/api/user?limit=5&page=1");
  await expect(200, admin, "GET", "/api/user?limit=5&page=1");
  assert.equal(
    (await expect(200, admin, "GET", `/api/user?q=ALICE%20${run}`)).json.length,
    1
  );
  await expect(403, alice, "POST", "/api/user/admin", { email: alice.email });
  await expect(403, alice, "PATCH", "/api/user/admin", { email: admin.email });
  await expect(200, admin, "POST", "/api/user/admin", { email: bob.email });
  await expect(200, bob, "GET", "/api/user?limit=5&page=1"); // takes effect without a new sign-in
  await expect(200, admin, "PATCH", "/api/user/admin", { email: bob.email });
  await expect(403, bob, "GET", "/api/user?limit=5&page=1");

  // --- browse and search (Postgres is case-sensitive unless told otherwise)
  assert.equal(
    (await expect(200, null, "GET", `/api/anime/search?q=TEST%20${run}`)).json
      .length,
    1
  );
  assert.equal(
    (
      await expect(
        200,
        alice,
        "GET",
        `/api/anime?limit=5&page=1&q=test%20${run}`
      )
    ).json.length,
    1
  );
  const filtered = await expect(
    200,
    alice,
    "GET",
    "/api/anime?limit=50&page=1&genre=comedy&year=2020&orderBy=totalRatings"
  );
  assert.ok(
    filtered.json.length >= 1 &&
      filtered.json.every(
        (a) => a.genre === "comedy" && a.releaseYear === "2020"
      )
  );
  await expect(
    422,
    alice,
    "GET",
    "/api/anime?limit=5&page=1&orderBy=creatorId"
  );
  await expect(422, alice, "GET", "/api/anime?limit=100000&page=1");
  await expect(422, alice, "GET", "/api/anime?limit=5&page=0");

  // --- ratings and leaderboard
  const total = async () =>
    (await db.anime.findUniqueOrThrow({ where: { id: animeId } })).totalRatings;
  await expect(200, alice, "POST", "/api/anime/rate", {
    id: animeId,
    rating: 8,
  });
  await expect(200, bob, "POST", "/api/anime/rate", { id: animeId, rating: 5 });
  assert.equal(await total(), 13);
  await expect(200, bob, "POST", "/api/anime/rate", { id: animeId, rating: 9 });
  assert.equal(await total(), 17);
  await expect(200, bob, "POST", "/api/anime/rate", { id: animeId, rating: 9 });
  assert.equal(await total(), 8);
  await expect(422, bob, "POST", "/api/anime/rate", {
    id: animeId,
    rating: 11,
  });
  await expect(422, bob, "POST", "/api/anime/rate", {
    id: animeId,
    rating: 1.5,
  });
  const board = (
    await expect(200, null, "GET", "/api/leaderboard?limit=50&page=1")
  ).json;
  assert.ok(
    board.every((a, i) => !i || board[i - 1].totalRatings >= a.totalRatings)
  );
  assert.equal(board.find((a) => a.id === animeId)._count.rating, 1);
  assert.ok(!("rating" in board[0]));
  assert.ok(
    (await expect(200, alice, "GET", "/api/anime/for-you")).json.every(
      (a) => a.genre === "comedy"
    )
  );

  // --- reviews
  await expect(200, alice, "POST", "/api/anime/review", {
    animeId,
    title: "Title",
    review: "A review",
  });
  const reviewsPath = `/api/anime/review?limit=5&page=1&animeId=${animeId}`;
  const [review] = (await expect(200, null, "GET", reviewsPath)).json;
  await expect(200, bob, "POST", "/api/anime/review/like", {
    reviewId: review.id,
  });
  const [liked] = (await expect(200, alice, "GET", reviewsPath)).json;
  assert.equal(liked._count.reviewLikes, 1);
  assert.equal(
    liked.reviewLikes.length,
    0,
    "other people's likes are not listed"
  );
  await expect(403, bob, "POST", "/api/anime/review/delete", {
    reviewId: review.id,
  });
  await expect(200, alice, "POST", "/api/anime/review/delete", {
    reviewId: review.id,
  });

  // --- watchlist
  await expect(422, alice, "POST", "/api/anime/watchlist", []);
  await expect(404, alice, "POST", "/api/anime/watchlist", [
    { animeId: "nope", category: "pending" },
  ]);
  await expect(200, alice, "POST", "/api/anime/watchlist", [
    { animeId, category: "pending" },
  ]);
  await expect(409, alice, "POST", "/api/anime/watchlist", [
    { animeId, category: "watching" },
  ]);
  const entry = await db.notStartedWatching.findFirstOrThrow({
    where: { userId: alice.id },
  });
  await expect(404, bob, "PATCH", "/api/anime/watchlist", {
    animeId,
    category: "pending",
    dropTo: "finished",
  });
  await expect(200, alice, "PATCH", "/api/anime/watchlist", {
    animeId,
    category: "pending",
    dropTo: "finished",
  });
  assert.equal(
    await db.notStartedWatching.count({ where: { userId: alice.id } }),
    0
  );
  await expect(404, bob, "POST", "/api/anime/watchlist/delete", {
    watchlistId: entry.id,
    category: "finished",
  });
  await expect(200, alice, "POST", "/api/anime/watchlist/delete", {
    watchlistId: entry.id,
    category: "finished",
  });
  assert.equal(
    await db.finishedWatching.count({ where: { userId: alice.id } }),
    0
  );

  // --- communities, posts, comments
  const community = {
    name: `C ${run}`,
    description: "A community",
    category: "manga",
  };
  await expect(200, alice, "POST", "/api/community", community);
  await expect(409, bob, "POST", "/api/community", community);
  const [{ id: communityId }] = (
    await expect(
      200,
      bob,
      "GET",
      `/api/community?limit=5&page=1&category=Manga&q=c%20${run}`
    )
  ).json;
  await expect(403, bob, "PATCH", "/api/community", {
    ...community,
    communityId,
  });
  await expect(200, alice, "PATCH", "/api/community", {
    ...community,
    description: "Changed",
    communityId,
  });
  await expect(404, bob, "POST", "/api/post?communityId=nope", {
    title: "Hello",
    text: "World",
  });
  await expect(200, bob, "POST", `/api/post?communityId=${communityId}`, {
    title: "Hello",
    text: "World",
  });
  const [post] = (
    await expect(
      200,
      alice,
      "GET",
      `/api/post?limit=5&page=1&communityId=${communityId}`
    )
  ).json;
  await expect(200, alice, "POST", "/api/post/like", { postId: post.id });
  assert.equal(await db.like.count({ where: { postId: post.id } }), 1);
  await expect(200, alice, "POST", "/api/post/comment", {
    postId: post.id,
    text: "Hi",
  });
  assert.equal(
    (
      await expect(
        200,
        bob,
        "GET",
        `/api/post/comment?limit=5&page=1&postId=${post.id}`
      )
    ).json.length,
    1
  );
  // Regression: the owner used to be taken from the request body.
  await expect(403, alice, "POST", "/api/post/delete", {
    postId: post.id,
    creatorId: alice.id,
  });
  await expect(200, bob, "POST", "/api/post/delete", { postId: post.id });
  await expect(403, bob, "POST", "/api/community/delete", { id: communityId });
  await expect(200, alice, "POST", "/api/community/delete", {
    id: communityId,
  });

  // --- polls
  const tomorrow = new Date(Date.now() + 864e5).toISOString();
  const poll = {
    question: `Q ${run}`,
    options: ["One", "Two"],
    expiresAt: tomorrow,
  };
  await expect(422, alice, "POST", "/api/poll", { ...poll, options: ["One"] });
  await expect(422, alice, "POST", "/api/poll", {
    ...poll,
    expiresAt: "2020-01-01",
  });
  await expect(200, alice, "POST", "/api/poll", poll);
  await expect(409, bob, "POST", "/api/poll", poll);
  const polls = "/api/poll?limit=10&page=1&expiresAt=gt";
  const mine = async (as) =>
    (await expect(200, as, "GET", polls)).json.find(
      (p) => p.question === poll.question
    );
  const [one, two] = (await mine(bob)).option;
  assert.deepEqual([one.option, two.option], poll.options);
  await expect(200, bob, "POST", "/api/poll/vote", { optionId: one.id });
  await expect(409, bob, "POST", "/api/poll/vote", { optionId: one.id });
  await expect(409, bob, "POST", "/api/poll/vote", { optionId: two.id }); // one vote per poll
  assert.equal((await mine(alice)).option[0]._count.vote, 1);
  assert.equal(
    (await mine(alice)).option[0].vote.length,
    0,
    "other people's votes are not listed"
  );
  await expect(200, bob, "POST", "/api/poll/vote/undo", { optionId: one.id });
  await expect(422, bob, "GET", "/api/poll?limit=10&page=1&expiresAt=not");
  const { id: pollId } = await mine(alice);
  await expect(404, bob, "POST", "/api/poll/delete", { pollId });
  await expect(200, alice, "POST", "/api/poll/delete", { pollId });

  // --- pages
  await expect(200, null, "GET", "/");
  await expect(200, null, "GET", "/leaderboard");
  await expect(307, null, "GET", "/browse");
  for (const path of [
    "/browse",
    "/watchlist",
    "/community",
    "/community/manga",
    "/poll",
    "/poll/results",
  ])
    await expect(200, alice, "GET", path);
  await expect(307, alice, "GET", "/admin/users");

  await expect(403, alice, "POST", "/api/anime/delete", { id: animeId });
  await expect(200, admin, "POST", "/api/anime/delete", { id: animeId });

  // --- a session whose account is gone is not a session
  await db.user.delete({ where: { id: bob.id } });
  await expect(401, bob, "GET", "/api/anime?limit=5&page=1");

  console.log(`OK: ${checks} requests behaved as expected.`);
} finally {
  await db.user.deleteMany({ where: { id: { in: users.map((u) => u.id) } } });
  await db.$disconnect();
}
