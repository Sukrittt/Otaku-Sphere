# [Otaku Sphere](https://otaku-sphere-nine.vercel.app)

Discover the ultimate Anime Platform, built on Next.js 16. Explore anime, join communities, manage watchlist, view leaderboards, and engage in polls. An open-source all-in-one hub for anime enthusiasts. Join us now!

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org)
- **Database:** [Supabase](https://supabase.com/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com)
- **Authentication:** [NextAuth.js](https://next-auth.js.org/)
- **ORM:** [Prisma ORM](https://www.prisma.io/)
- **UI Components:** [shadcn/ui](https://ui.shadcn.com)
- **File Uploads:** [uploadthing](https://uploadthing.com)
- **Drag and Drop:** [react-dnd](https://react-dnd.github.io/react-dnd/about)
- **Deployment:** [Vercel](https://vercel.com/dashboard)

## Key Features

- Authentication with **NextAuth.js**
- File uploads with **uploadthing**
- ORM using **Prisma ORM**
- Database on **Supabase**
- Validation with **Zod**
- Drag and drop with **React-dnd**
- Admin dashboard with anime

## Running Locally

1. Clone the repository

```bash
git clone https://github.com/Sukrittt/Otaku-Sphere.git
```

2. Install dependencies

```bash
npm install
```

3. Copy the `.env.example` to `.env` and update the variables.

```bash
cp .env.example .env
```

4. Set up an empty Postgres database

```bash
npm run db:setup
```

This creates the tables and adds demo anime, communities, posts, polls and five demo users. It only seeds a database that has no anime. All anime data lives in this database: admins add more from the admin panel, and no outside anime API is used.

To set up a hosted database, pass its direct connection string (on Supabase, the one on port 5432, not the pooler on 6543):

```bash
DATABASE_URL="postgresql://..." npm run db:setup
```

5. Start the development server

```bash
npm run dev
```

6. Make yourself an admin: sign in once, then set the `role` of your user to `ADMIN` with `npx prisma studio`.

## Checks

```bash
npm run lint
npx tsc --noEmit
```

`node scripts/check-api.mjs` calls every API route signed out, as another user and as an admin, and fails if one answers with the wrong status. It writes test data, so it only runs against localhost.

## How do I deploy this?

Deploy on [Vercel](https://vercel.com) with the variables from `.env.example`. `vercel.json` runs the functions in Sydney (`syd1`), next to the database. Change `regions` if the database is somewhere else.

## Contributing

Contributions are welcome! Please open an issue if you have any questions or suggestions. Your contributions will be acknowledged.

## License

Licensed under the MIT License. Check the [LICENSE](./LICENSE) file for details.
