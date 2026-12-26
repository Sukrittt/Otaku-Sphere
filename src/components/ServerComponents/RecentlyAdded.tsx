import { db } from "@/lib/db";
import { publicData } from "@/lib/public-data";
import AnimeCard from "@/components/Cards/AnimeCard";
import DataUnavailable from "@/components/DataUnavailable";

const RecentlyAdded = async () => {
  const animes = await publicData(() =>
    db.anime.findMany({
      take: 5,
      orderBy: {
        createdAt: "desc",
      },
    })
  );

  if (!animes) return <DataUnavailable />;

  if (animes.length === 0) {
    return <p className="text-sm text-muted-foreground">No anime added yet.</p>;
  }

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-5">
      {animes.map((anime) => (
        <AnimeCard key={anime.id} anime={anime} />
      ))}
    </div>
  );
};

export default RecentlyAdded;
