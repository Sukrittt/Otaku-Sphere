"use client";

import axios from "axios";
import { Anime } from "@prisma/client";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";

import AnimeCard from "@/components/Cards/AnimeCard";
import AnimeCardSkeleton from "@/components/SkeletonLoaders/AnimeCardSkeleton";

/** Loaded in the browser so that the home page itself can be cached. */
const MadeForYou = () => {
  const { status } = useSession();

  const { data: animes, isLoading } = useQuery({
    queryKey: ["made-for-you"],
    queryFn: async () => (await axios<Anime[]>("/api/anime/for-you")).data,
    enabled: status === "authenticated",
  });

  if (status !== "authenticated") return null;
  if (!isLoading && !animes?.length) return null;

  return (
    <div className="flex flex-col gap-y-2">
      <h2 className="text-2xl font-semibold tracking-tight">Made for you</h2>
      <p className="text-sm text-muted-foreground">Based on what you like.</p>
      {animes ? (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-5">
          {animes.map((anime) => (
            <AnimeCard key={anime.id} anime={anime} />
          ))}
        </div>
      ) : (
        <AnimeCardSkeleton />
      )}
    </div>
  );
};

export default MadeForYou;
