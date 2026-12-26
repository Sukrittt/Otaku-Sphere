"use client";

import { useRouter } from "next/navigation";
import { startTransition } from "react";

import { Shell } from "@/components/Shell";
import { Button } from "@/ui/Button";

export default function SiteError({ reset }: { reset: () => void }) {
  const router = useRouter();

  return (
    <Shell layout="centered">
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-24 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          We can&rsquo;t load this page right now
        </h1>
        <p className="text-sm text-muted-foreground">
          Something went wrong on our side. Please try again in a few minutes.
        </p>
        <Button
          size="sm"
          onClick={() =>
            startTransition(() => {
              router.refresh();
              reset();
            })
          }
        >
          Try again
        </Button>
      </div>
    </Shell>
  );
}
