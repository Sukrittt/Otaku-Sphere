import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { NextAuthOptions, getServerSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GithubProvider from "next-auth/providers/github";
import { randomBytes } from "crypto";
import { cache } from "react";

import { isDatabaseDown } from "./api";
import { db } from "./db";

function getGoogleCredentials() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || clientId.length === 0) {
    throw new Error("Missing GOOGLE_CLIENT_ID");
  }

  if (!clientSecret || clientSecret.length === 0) {
    throw new Error("Missing GOOGLE_CLIENT_SECRET");
  }

  return { clientId, clientSecret };
}

function getGithubCredentials() {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!clientId || clientId.length === 0) {
    throw new Error("Missing GITHUB_CLIENT_ID");
  }

  if (!clientSecret || clientSecret.length === 0) {
    throw new Error("Missing GITHUB_CLIENT_SECRET");
  }

  return { clientId, clientSecret };
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/sign-in",
    error: "/sign-in",
  },
  providers: [
    GoogleProvider({
      clientId: getGoogleCredentials().clientId,
      clientSecret: getGoogleCredentials().clientSecret,
    }),
    GithubProvider({
      clientId: getGithubCredentials().clientId,
      clientSecret: getGithubCredentials().clientSecret,
    }),
  ],
  callbacks: {
    async session({ token, session }) {
      if (token) {
        session.user.id = token.id;
        session.user.name = token.name;
        session.user.email = token.email;
        session.user.image = token.picture;
        session.user.username = token.username;
        session.user.role = token.role;
      }

      return session;
    },
    async jwt({ token, user }) {
      // `user` is only passed at sign-in. Look the account up by id: GitHub
      // accounts can have no public email, so an email lookup could match
      // somebody else's row.
      const id = user?.id ?? token.id;

      let dbUser;
      try {
        dbUser = await db.user.findUnique({ where: { id } });

        if (dbUser && !dbUser.username) {
          dbUser = await db.user.update({
            where: { id },
            data: { username: randomBytes(5).toString("hex") },
          });
        }
      } catch (error) {
        // Without the database, keep the session as it was instead of
        // signing everybody out.
        if (!isDatabaseDown(error)) throw error;
        return { ...token, id };
      }

      if (!dbUser) {
        throw new Error("This account no longer exists");
      }

      return {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        picture: dbUser.image,
        username: dbUser.username,
        role: dbUser.role,
      };
    },
    redirect() {
      return "/";
    },
  },
};

// Layout, page and server components all ask for the session; one lookup is
// enough per request.
export const getAuthSession = cache(() => getServerSession(authOptions));
