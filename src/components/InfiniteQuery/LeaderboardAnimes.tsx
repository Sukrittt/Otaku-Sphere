"use client";
import { FC, useEffect, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import axios from "axios";

import { ExtendedAnime } from "@/types/db";
import { AnimeRanking } from "@/types/item-type";
import { capitalizeFirstCharacter, formatUrl } from "@/lib/utils";
import { DataTable } from "@/components/Rankings/DataTable";
import { columns } from "@/components/Rankings/TableColumn";
import { INFINITE_SCROLLING_PAGINATION_LEADERBOARD } from "@/config";
import { Button } from "@/ui/Button";
import { Icons } from "@/components/Icons";
import { ScrollArea } from "@/ui/ScrollArea";

interface LeaderboardAnimesProps {
  initialLeaderBoardAnimes: ExtendedAnime[];
}

const LeaderboardAnimes: FC<LeaderboardAnimesProps> = ({
  initialLeaderBoardAnimes,
}) => {
  const [leaderboardAnimes, setLeaderboardAnimes] = useState(
    initialLeaderBoardAnimes
  );

  const { data, fetchNextPage, isFetchingNextPage } = useInfiniteQuery(
    [`leaderboard-infinite-query`],
    async ({ pageParam = 1 }) => {
      const queryUrl = `/api/leaderboard?limit=${INFINITE_SCROLLING_PAGINATION_LEADERBOARD}&page=${pageParam}`;
      const { data } = await axios(queryUrl);

      return data as ExtendedAnime[];
    },
    {
      getNextPageParam: (_, pages) => {
        return pages.length + 1;
      },
      initialData: { pages: [initialLeaderBoardAnimes], pageParams: [1] },
    }
  );

  // The list is sorted by rating, so anime with equal totals are neighbours and
  // share the rank of the first of them.
  const rankings: AnimeRanking[] = leaderboardAnimes.map((anime) => {
    const isSameTotal = (other: ExtendedAnime) =>
      other.totalRatings === anime.totalRatings;
    const rank = leaderboardAnimes.findIndex(isSameTotal) + 1;
    const isTie = leaderboardAnimes.filter(isSameTotal).length > 1;

    return {
      anime: anime.name,
      director: anime.director,
      genre: capitalizeFirstCharacter(anime.genre),
      stars: anime.totalRatings,
      rank: isTie ? `${rank} =` : `${rank}`,
      votes: anime._count.rating.toLocaleString("en-US"),
    };
  });

  const animeHrefs: string[] = leaderboardAnimes.flatMap(
    (anime) => `/anime/${formatUrl(anime.name)}`
  );

  useEffect(() => {
    setLeaderboardAnimes(
      data?.pages.flatMap((page) => page) ?? initialLeaderBoardAnimes
    );
  }, [data, initialLeaderBoardAnimes]);

  return (
    <>
      <ScrollArea className="w-full" orientation="horizontal">
        <div className="w-full">
          <DataTable
            columns={columns}
            data={rankings}
            animeHrefs={animeHrefs}
          />
        </div>
      </ScrollArea>
      <div className="w-full flex justify-end -mt-4">
        <Button
          onClick={() => fetchNextPage()}
          size="sm"
          variant="outline"
          disabled={isFetchingNextPage}
        >
          {isFetchingNextPage && (
            <Icons.spinner className="h-4 w-4 mr-2 animate-spin" />
          )}
          Show more
        </Button>
      </div>
    </>
  );
};

export default LeaderboardAnimes;
