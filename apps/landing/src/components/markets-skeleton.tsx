import { IconDice5 } from "@tabler/icons-react";

export function MarketsLoadingSkeleton() {
  return (
    <section
      id="markets"
      aria-label="Loading live market results"
      className="relative border-t border-border/40 bg-card/25 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mb-8 space-y-2 text-center sm:mb-12">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1 text-xs font-bold tracking-wider text-primary uppercase">
            <IconDice5
              className="size-4 animate-spin"
              aria-hidden="true"
            />
            <span>Market Results</span>
          </div>

          <h2 className="font-heading text-2xl font-black tracking-tight text-foreground uppercase sm:text-3xl md:text-4xl">
            Live Market Results
          </h2>

          <p className="mx-auto max-w-lg text-sm text-muted-foreground sm:text-base">
            Today&apos;s live draw results and timings for all markets.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex animate-pulse items-center justify-between rounded-2xl border border-border/50 bg-card/60 p-4 sm:p-5"
            >
              <div className="min-w-0 flex-1 space-y-2.5 pr-3">
                <div className="h-4 w-36 rounded-md bg-muted/60 sm:h-5 sm:w-44" />
                <div className="my-1.5 sm:my-2">
                  <div className="h-6 w-40 rounded-lg bg-muted/40 sm:h-7 sm:w-48" />
                </div>
                <div className="h-3 w-28 rounded-md bg-muted/30 sm:h-3.5 sm:w-36" />
              </div>

              <div className="shrink-0 pl-2">
                <div className="h-8 w-16 rounded-xl bg-muted/40 sm:h-9 sm:w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
