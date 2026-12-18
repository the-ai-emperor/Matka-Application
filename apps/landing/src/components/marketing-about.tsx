import {
  IconClock,
  IconCurrencyRupee,
  IconDeviceMobile,
  IconServer,
  IconShieldCheck,
  IconStarFilled,
  IconTrophy,
  IconUsers,
} from "@tabler/icons-react";
import { landingSettings } from "@/config/settings";

const statIcons = [IconUsers, IconCurrencyRupee, IconServer, IconStarFilled];

const whyUs = [
  {
    icon: IconShieldCheck,
    title: "Verified & Fair Results",
    desc: "Every market result and historical panel record is published transparently for fast, accurate tracking.",
  },
  {
    icon: IconTrophy,
    title: "India's #1 Ranked Platform",
    desc: `Consistently trusted as a premier Satta Matka platform for speed, clarity, and wide market coverage.`,
  },
  {
    icon: IconDeviceMobile,
    title: "Best-in-Class Android App",
    desc: `Our free Android APK is optimized for all devices — smooth, lightweight, and built for the full ${landingSettings.appName} experience.`,
  },
  {
    icon: IconClock,
    title: "Instant 24/7 Access",
    desc: "Check live market timings, open/close results, and Jodi & Panel charts anytime on web or Android.",
  },
];

export function MarketingAbout() {
  return (
    <section
      id="about"
      className="relative border-t border-border/40 bg-card/40 py-16 sm:py-24"
      aria-labelledby="about-heading"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center"
      >
        <div className="size-[600px] rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-12 space-y-3 text-center sm:mb-16">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1 text-[11px] font-bold tracking-widest text-primary uppercase">
            <span>About {landingSettings.appName}</span>
          </div>
          <h2
            id="about-heading"
            className="font-heading text-2xl font-black tracking-tight text-foreground uppercase sm:text-3xl md:text-4xl"
          >
            India&apos;s Most Trusted Satta Matka Platform
          </h2>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {landingSettings.longDescription}
          </p>
        </div>

        {/* Trust stats */}
        <div className="mb-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {landingSettings.trustStats.map(({ value, label }, idx) => {
            const Icon = statIcons[idx % statIcons.length]!;
            return (
              <div
                key={label}
                className="flex flex-col items-center rounded-2xl border border-primary/30 bg-card/80 p-5 text-center shadow-sm transition-colors hover:border-primary/60 sm:p-6"
              >
                <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Icon
                    className="size-6"
                    aria-hidden="true"
                  />
                </div>
                <span className="font-heading text-2xl font-black text-primary sm:text-3xl">
                  {value}
                  {idx === 3 && <span className="text-amber-400">★</span>}
                </span>
                <span className="mt-1 text-xs font-semibold text-muted-foreground">
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Why choose us */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          {whyUs.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="group flex items-start gap-4 rounded-2xl border border-border/60 bg-card/70 p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 sm:p-6"
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary transition-transform group-hover:scale-105">
                <Icon
                  className="size-5.5"
                  aria-hidden="true"
                />
              </div>
              <div>
                <h3 className="font-heading mb-1 text-sm font-bold text-foreground">
                  {title}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* SEO content block */}
        <div className="mt-12 rounded-2xl border border-border/40 bg-card/50 p-6 sm:p-8">
          <h3 className="font-heading mb-3 text-lg font-bold text-foreground">
            Why {landingSettings.appName} is India&apos;s Leading Satta Matka
            Platform
          </h3>
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              <strong className="text-foreground">
                {landingSettings.appName}
              </strong>{" "}
              serves millions of users searching for accurate{" "}
              <em>Kalyan Matka</em>, <em>Satta Matka</em>, <em>Mumbai Matka</em>
              , and the latest <em>Matka result today</em>.
            </p>
            <p>
              Explore all popular Satta Matka formats including{" "}
              <strong>Single Ank</strong>, <strong>Jodi</strong>,{" "}
              <strong>Single Pana</strong>, <strong>Double Pana</strong>,{" "}
              <strong>Triple Pana</strong>, <strong>Half Sangam</strong>, and{" "}
              <strong>Full Sangam</strong> with transparent market game rates
              and live panel updates.
            </p>
            <p>
              The <strong>{landingSettings.appName} APK</strong> is available as
              a free download for Android devices, while our web app runs
              directly on any browser with instant access to live market charts
              and schedules.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
