import { IconHeadset } from "@tabler/icons-react";

export function SupportLoadingSkeleton() {
  return (
    <section
      id="support"
      aria-label="Loading official support channels"
      className="relative border-t border-border/40 bg-card/40 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 space-y-3 text-center sm:mb-12">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[11px] font-bold tracking-wider text-primary uppercase">
              <IconHeadset
                className="size-3.5"
                aria-hidden="true"
              />
              <span>Official Support</span>
            </div>
          </div>

          <h2 className="font-heading text-2xl font-black tracking-tight text-foreground uppercase sm:text-3xl md:text-4xl">
            Official Community &amp; Helpline
          </h2>
          <p className="mx-auto max-w-md text-xs text-muted-foreground sm:text-sm">
            Stay connected with us across verified channels for 24/7 assistance,
            daily updates, and community support.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex h-48 animate-pulse flex-col justify-between rounded-2xl border border-border/50 bg-card/60 p-5"
            >
              <div className="space-y-3">
                <div className="size-11 rounded-xl bg-muted/50" />
                <div className="h-4 w-32 rounded-md bg-muted/60" />
                <div className="h-3 w-44 rounded-md bg-muted/30" />
              </div>
              <div className="mt-4 h-8 w-full rounded-xl bg-muted/40" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
