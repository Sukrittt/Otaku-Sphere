/**
 * Fills an EMPTY database with a starter catalogue and some demo activity.
 * Run it through `npm run db:setup`. It stops if any anime already exist.
 */
import { PrismaClient, type Anime, type User } from "@prisma/client";

const db = new PrismaClient();

const cover = (file: string) =>
  `https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/${file}`;
const youtube = (id: string) => `https://www.youtube.com/watch?v=${id}`;
const search = (q: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

// name (no "-", it is the space in URLs), genre, year, director, trailer, cover, description
const animes: [string, string, string, string, string, string, string][] = [
  [
    "Fullmetal Alchemist: Brotherhood",
    "shōnen",
    "2009",
    "Yasuhiro Irie",
    youtube("1ac3_YdSSy0"),
    "bx5114-nSWCgQlmOMtj.jpg",
    "Two brothers pay a terrible price for trying to bring their mother back with alchemy. Their search for a way to restore their bodies leads them into a conspiracy that reaches the very top of the state.",
  ],
  [
    "Attack on Titan",
    "shōnen",
    "2013",
    "Tetsuro Araki",
    youtube("LHtdKWJdif4"),
    "bx16498-buvcRTBx4NSm.jpg",
    "Humanity lives behind enormous walls, safe from the man-eating Titans outside, until the day the outer wall is breached. Eren Yeager joins the soldiers who fight back and learns how little anyone knows about the enemy.",
  ],
  [
    "Naruto",
    "shōnen",
    "2002",
    "Hayato Date",
    youtube("-G9BqkgZXRA"),
    "bx20-dE6UHbFFg1A5.jpg",
    "Shunned by his village for the fox spirit sealed inside him, Naruto Uzumaki is determined to be acknowledged by everyone and to become Hokage, the strongest ninja of them all.",
  ],
  [
    "One Piece",
    "adventure",
    "1999",
    "Konosuke Uda",
    search("One Piece anime trailer"),
    "bx21-ELSYx3yMPcKM.jpg",
    "Monkey D. Luffy, whose body stretches like rubber, sets sail with a growing crew of misfits to find the legendary treasure One Piece and become King of the Pirates.",
  ],
  [
    "Demon Slayer: Kimetsu no Yaiba",
    "shōnen",
    "2019",
    "Haruo Sotozaki",
    youtube("6vMuWuWlW4I"),
    "bx101922-WBsBl0ClmgYL.jpg",
    "After demons slaughter his family and turn his sister Nezuko into one of them, Tanjiro Kamado trains as a demon slayer to find a cure for her.",
  ],
  [
    "My Hero Academia",
    "shōnen",
    "2016",
    "Kenji Nagasaki",
    youtube("AhqVltWDqFA"),
    "bx21459-nYh85uj2Fuwr.jpg",
    "In a world where almost everyone has a superpower, Izuku Midoriya was born without one. A meeting with his idol All Might gives him the chance to become a hero anyway.",
  ],
  [
    "Haikyu!!",
    "sports",
    "2014",
    "Susumu Mitsunaka",
    youtube("9kLRkH9zC5k"),
    "bx20464-ooZUyBe4ptp9.png",
    "Shoyo Hinata is short, fast and in love with volleyball. At Karasuno High he has to share a court with the brilliant setter who once crushed his team.",
  ],
  [
    "Kuroko's Basketball",
    "sports",
    "2012",
    "Shunsuke Tada",
    youtube("FTUIs_SuQfw"),
    "bx11771-uvr44RAwRxPw.jpg",
    "Kuroko is so unremarkable that opponents forget he is on the court, which is precisely his weapon. With the powerhouse Kagami he takes on his former teammates, the Generation of Miracles.",
  ],
  [
    "Death Note",
    "thriller",
    "2006",
    "Tetsuro Araki",
    youtube("NlJZ-YgAt-c"),
    "bx1535-kUgkcrfOrkUM.jpg",
    "Light Yagami finds a notebook that kills anyone whose name is written in it and decides to rid the world of criminals. The detective known only as L sets out to stop him.",
  ],
  [
    "Monster",
    "mystery",
    "2004",
    "Masayuki Kojima",
    search("Monster anime 2004 trailer"),
    "bx19-gtMC64182sm4.jpg",
    "Surgeon Kenzo Tenma saves a boy's life instead of the mayor's. Years later the boy has become a murderer, and Tenma crosses Germany to undo what he believes was his mistake.",
  ],
  [
    "Steins;Gate",
    "fiction",
    "2011",
    "Hiroshi Hamasaki",
    youtube("27OZc-ku6is"),
    "bx9253-tIUXF2gfU8Sg.jpg",
    "A self-styled mad scientist and his friends find out that their microwave can send text messages into the past. Every message changes the present, and not always for the better.",
  ],
  [
    "Vinland Saga",
    "seinen",
    "2019",
    "Shuhei Yabuta",
    youtube("5xqEp7R9SYM"),
    "bx101348-2fhDFPCuMNiz.jpg",
    "Thorfinn grows up among the Viking mercenaries who killed his father, waiting for a chance to take revenge on their leader Askeladd in a fair duel.",
  ],
  [
    "Mob Psycho 100",
    "comedy",
    "2016",
    "Yuzuru Tachikawa",
    youtube("mV39saBlBLI"),
    "bx21507-6YUSbh2m0N1p.jpg",
    "Shigeo Kageyama has overwhelming psychic power and would much rather be good at sports. He keeps his feelings bottled up, because bad things happen when they boil over.",
  ],
  [
    "One Punch Man",
    "comedy",
    "2015",
    "Shingo Natsume",
    youtube("RzmFKUDOUgw"),
    "bx21087-B5DHjqZ3kW4b.jpg",
    "Saitama has trained so hard that he defeats every enemy with a single punch. Being the strongest turns out to be dreadfully boring.",
  ],
  [
    "Re:ZERO Starting Life in Another World",
    "isekai",
    "2016",
    "Masaharu Watanabe",
    youtube("vFfXjuVA1Jk"),
    "bx21355-wRVUrGxpvIQQ.jpg",
    "Subaru Natsuki is suddenly transported to a fantasy world. His only power is to return to an earlier point whenever he dies, and he is the only one who remembers.",
  ],
  [
    "Mushoku Tensei: Jobless Reincarnation",
    "isekai",
    "2021",
    "Manabu Okamoto",
    youtube("JoS7Z8MCD6E"),
    "bx108465-1ANspF1EWyFx.jpg",
    "A shut-in who wasted his life is reborn as a baby in a world of magic, with his memories intact. This time he means to live without regrets.",
  ],
  [
    "Frieren: Beyond Journey's End",
    "fantasy",
    "2023",
    "Keiichiro Saito",
    youtube("tR8YH0G67Rk"),
    "bx154587-qQTzQnEJJ3oB.jpg",
    "The Demon King is dead and the adventure is over. For the elven mage Frieren the ten years of the quest were but a moment, until her human companions begin to die of old age.",
  ],
  [
    "Made in Abyss",
    "adventure",
    "2017",
    "Masayuki Kojima",
    youtube("AQbaZeby2zA"),
    "bx97986-TQ7dCgbS3y5s.jpg",
    "Riko dreams of following her mother into the Abyss, a chasm full of relics and strange creatures. The deeper you go, the worse the curse that awaits you on the way back.",
  ],
  [
    "Gurren Lagann",
    "mecha",
    "2007",
    "Hiroyuki Imaishi",
    youtube("oXkkMhCuCMg"),
    "bx2001-XwRnjzGeFWRQ.png",
    "Simon digs tunnels in an underground village until he finds a small robot and a reckless friend, Kamina. Together they break through to the surface, and keep on going up.",
  ],
  [
    "Your Lie in April",
    "romance",
    "2014",
    "Kyohei Ishiguro",
    youtube("3aL0gDZtFbE"),
    "bx20665-TLgkL8T8IRFd.png",
    "Piano prodigy Kosei Arima can no longer hear his own playing since his mother's death. The free-spirited violinist Kaori drags him back on stage.",
  ],
  [
    "Toradora!",
    "romance",
    "2008",
    "Tatsuyuki Nagai",
    youtube("ya570uUgQNc"),
    "bx4224-PXVMBLNwy2aF.jpg",
    "Ryuji looks like a thug and loves housework; Taiga is tiny and ferocious. They agree to help each other win over their best friends, which gets complicated.",
  ],
  [
    "Another",
    "horror",
    "2012",
    "Tsutomu Mizushima",
    youtube("12tJBLJ9uQA"),
    "bx11111-gvvE5bBYsyFo.png",
    "New student Koichi notices a girl with an eyepatch whom the whole class pretends not to see. Then people connected to the class start to die.",
  ],
  [
    "Mushishi",
    "seinen",
    "2005",
    "Hiroshi Nagahama",
    youtube("h371H0KIuPo"),
    "bx457-l6cTtNgI9Bi6.png",
    "Ginko wanders through the countryside studying Mushi, primitive life forms most people cannot see, and helps those whose lives have become entangled with them.",
  ],
  [
    "Fruits Basket",
    "shoujo",
    "2019",
    "Yoshihide Ibata",
    youtube("4jgVaA4bxDI"),
    "bx105334-AZwEdMu4KFtV.jpg",
    "Orphaned Tohru Honda moves in with the Sohma family and discovers their secret: when hugged by someone of the opposite sex, they turn into animals of the zodiac.",
  ],
];

const demoUsers = ["Hana", "Ren", "Yuki", "Sora", "Aoi"];

const days = (n: number) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

async function main() {
  if ((await db.anime.count()) > 0) {
    console.log("The database already has anime in it; nothing was seeded.");
    return;
  }

  // example.com addresses cannot receive mail or be used to sign in.
  const users: User[] = [];
  for (const [i, name] of demoUsers.entries()) {
    users.push(
      await db.user.upsert({
        where: { email: `demo-${name.toLowerCase()}@example.com` },
        update: {},
        create: {
          name: `${name} (demo)`,
          username: `demo-${name.toLowerCase()}`,
          email: `demo-${name.toLowerCase()}@example.com`,
          createdAt: days(-60 + i * 7),
        },
      })
    );
  }

  const created: Anime[] = [];
  for (const [i, row] of animes.entries()) {
    const [name, genre, releaseYear, director, trailerLink, file, description] =
      row;
    // Three to five votes between 5 and 10, so that the leaderboard has a spread.
    const ratings = users.slice(0, 3 + (i % 3)).map((user, j) => ({
      userId: user.id,
      rating: 5 + ((i * 7 + j * j * (1 + (i % 4))) % 6),
    }));

    created.push(
      await db.anime.create({
        data: {
          name,
          genre,
          releaseYear,
          director,
          trailerLink,
          coverImage: cover(file),
          description,
          creatorId: users[0].id,
          createdAt: days(-50 + i * 2),
          rating: { create: ratings },
          totalRatings: ratings.reduce((sum, r) => sum + r.rating, 0),
        },
      })
    );
  }
  const byName = (name: string) => created.find((a) => a.name === name)!.id;

  await db.reviews.createMany({
    data: [
      {
        userId: users[1].id,
        animeId: byName("Fullmetal Alchemist: Brotherhood"),
        title: "Sticks the landing",
        text: "Long, but nothing is wasted. Every side character gets a proper ending, and the last arc pays off things from the first episodes.",
      },
      {
        userId: users[2].id,
        animeId: byName("Frieren: Beyond Journey's End"),
        title: "Quiet and wonderful",
        text: "A fantasy story about what happens after the adventure. The small moments hit harder than the fights.",
      },
      {
        userId: users[3].id,
        animeId: byName("Steins;Gate"),
        title: "Give it time",
        text: "The first half is slow on purpose. Once it turns, you will not be able to stop.",
      },
      {
        userId: users[4].id,
        animeId: byName("Haikyu!!"),
        title: "I don't even like volleyball",
        text: "The matches are so well staged that I was on the edge of my seat for a sport I had never watched.",
      },
    ],
  });

  await db.notStartedWatching.create({
    data: { userId: users[1].id, animeId: byName("Monster") },
  });
  await db.currentlyWatching.create({
    data: { userId: users[2].id, animeId: byName("One Piece") },
  });
  await db.finishedWatching.create({
    data: { userId: users[3].id, animeId: byName("Death Note") },
  });

  const communities: [string, string, string, [string, string][]][] = [
    [
      "Introductions",
      "New here? Say hello and tell us what you are watching.",
      "general",
      [
        [
          "Hello from a longtime lurker",
          "I finally made an account. Currently halfway through Vinland Saga. What should I watch next?",
        ],
      ],
    ],
    [
      "Seasonal Watch Party",
      "Weekly talk about the shows that are airing now.",
      "anime",
      [
        [
          "Which opening do you never skip?",
          "Mine is the first one of Fullmetal Alchemist: Brotherhood. Tell me yours.",
        ],
        [
          "Sub or dub?",
          "No fighting, please. I like dubs for comedies and subs for everything else.",
        ],
      ],
    ],
    [
      "Manga Corner",
      "For everyone who read it before it was animated.",
      "manga",
      [
        [
          "Manga that deserves an adaptation",
          "What series are you still hoping will be picked up by a studio?",
        ],
      ],
    ],
    [
      "Help Me Find It",
      "Describe the anime you half remember and we will name it.",
      "question",
      [
        [
          "Slow, calm shows for the evening?",
          "I loved Mushishi and am looking for something with the same mood.",
        ],
      ],
    ],
    [
      "Site Feedback",
      "Ideas and bug reports for Otaku Sphere.",
      "feedback",
      [
        [
          "What would you like to see here?",
          "Post the features you are missing.",
        ],
      ],
    ],
  ];
  for (const [
    i,
    [name, description, category, posts],
  ] of communities.entries()) {
    await db.community.create({
      data: {
        name,
        description,
        category,
        creatorId: users[i].id,
        createdAt: days(-30 + i),
        post: {
          create: posts.map(([title, message], j) => ({
            title,
            message,
            creatorId: users[(i + 1) % 5].id,
            createdAt: days(-20 + i + j),
            like: { create: [{ userId: users[(i + 2) % 5].id }] },
            comment: {
              create: [
                {
                  text: "Good question, following this.",
                  authorId: users[(i + 3) % 5].id,
                },
              ],
            },
          })),
        },
      },
    });
  }

  const polls: [string, string[], number][] = [
    [
      "Best shōnen of the 2000s?",
      ["Naruto", "Fullmetal Alchemist: Brotherhood", "Bleach", "Gintama"],
      365,
    ],
    [
      "How do you watch?",
      ["One episode a day", "Whole season in a weekend", "Weekly as it airs"],
      365,
    ],
    [
      "Which studio has the best fight scenes?",
      ["ufotable", "Bones", "MAPPA", "Madhouse"],
      -1,
    ],
  ];
  for (const [i, [question, options, expiry]] of polls.entries()) {
    await db.poll.create({
      data: {
        question,
        expiresAt: days(expiry),
        createdAt: days(-10 + i),
        creatorId: users[i].id,
        option: {
          create: options.map((option, j) => ({
            option,
            vote: {
              create: users
                .filter((_, u) => (u * 2 + i) % options.length === j)
                .map((user) => ({ userId: user.id })),
            },
          })),
        },
      },
    });
  }

  console.log(
    `Seeded ${created.length} anime, ${communities.length} communities, ${polls.length} polls and ${users.length} demo users.`
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
