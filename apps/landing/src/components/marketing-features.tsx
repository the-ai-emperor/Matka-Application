import {
  IconBolt,
  IconCurrencyRupee,
  IconDeviceMobile,
  IconHeadset,
  IconShieldCheck,
  IconTrophy,
} from "@tabler/icons-react";
import { landingSettings } from "@/config/settings";

const icons = [
  IconShieldCheck,
  IconBolt,
  IconHeadset,
  IconDeviceMobile,
  IconCurrencyRupee,
  IconTrophy,
];

export function MarketingFeatures() {
  return (
    <section
      id="features"
      className="relative border-t border-border/40 bg-background py-14 sm:py-20"
      aria-labelledby="features-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 space-y-2 text-center sm:mb-12">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1 text-[11px] font-bold tracking-widest text-primary uppercase">
            <span>Platform Features</span>
          </div>
          <h2
            id="features-heading"
            className="font-heading text-2xl font-black tracking-tight text-foreground uppercase sm:text-3xl md:text-4xl"
          >
            Why Millions Choose {landingSettings.appName}
          </h2>
          <p className="mx-auto max-w-lg text-xs text-muted-foreground sm:text-sm">
            India&apos;s feature-rich Satta Matka platform — built for speed,
            accuracy, and seamless mobile access.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {landingSettings.features.map(({ title, description }, idx) => {
            const Icon = icons[idx % icons.length]!;
            return (
              <div
                key={title}
                className="group relative flex flex-col items-center rounded-2xl border border-border/70 bg-card/80 p-6 text-center shadow-sm backdrop-blur-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/10"
              >
                <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-primary/40 bg-primary/10 text-primary shadow-inner transition-transform group-hover:scale-110">
                  <Icon
                    className="size-7"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-heading mb-2 text-base font-bold text-foreground">
                  {title}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
