import { Shell } from "@/components/Shell";
import TopRated from "@/components/ServerComponents/TopRated";
import RecentlyAdded from "@/components/ServerComponents/RecentlyAdded";
import MadeForYou from "@/components/MadeForYou";
import Overview from "@/components/ServerComponents/Overview";
import CommunityCategories from "@/components/Footer/CommunityCategories";

// Same for everyone, so serve it from the CDN and refresh it every 5 minutes.
export const revalidate = 300;

export default function Home() {
  return (
    <Shell>
      <section
        id="hero"
        aria-labelledby="hero-heading"
        className="mx-auto flex w-full max-w-[64rem] flex-col items-center justify-center gap-4 pb-8 pt-6 text-center md:pb-12 md:pt-10 lg:pt-24 lg:pb-10"
      >
        <h1 className="text-3xl font-bold leading-tight tracking-tighter md:text-5xl lg:text-6xl lg:leading-[1.1]">
          Discover, Connect, and Explore the Fascinating World of Anime
        </h1>
        <p className="text-balance max-w-[46rem] text-lg text-muted-foreground sm:text-xl">
          Unleash your Otaku Spirit and Dive into a Captivating Universe of
          Animated Wonders, Where Imagination Knows No Bounds
        </p>
      </section>
      <Overview />

      <div className="flex flex-col gap-y-2">
        <h2 className="text-2xl font-semibold tracking-tight">Top Rated</h2>
        <p className="text-sm text-muted-foreground">
          Top picks for you. Updated daily.
        </p>
        <TopRated />
      </div>
      <div className="flex flex-col gap-y-2">
        <h2 className="text-2xl font-semibold tracking-tight">
          Recently Added
        </h2>
        <p className="text-sm text-muted-foreground">
          Stay tuned with the latest anime.
        </p>

        <RecentlyAdded />
      </div>

      <MadeForYou />

      <CommunityCategories />
    </Shell>
  );
}
