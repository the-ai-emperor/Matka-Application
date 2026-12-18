"use client";

import {
  IconBrandWhatsapp,
  IconDeviceGamepad2,
  IconDownload,
  IconPlayerPlay,
  IconUserPlus,
} from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";
import { landingSettings } from "@/config/settings";
import { useLandingData } from "@/context/landing-data-context";

const stepIcons = [IconDownload, IconUserPlus, IconDeviceGamepad2];

export function MarketingHowToPlay() {
  const { hasWhatsapp, whatsappLink } = useLandingData();

  return (
    <section
      id="how-to-play"
      aria-labelledby="how-to-play-heading"
      className="relative border-t border-border/40 bg-background py-14 sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mb-12 space-y-2 text-center">
          <h2
            id="how-to-play-heading"
            className="font-heading text-2xl font-black tracking-tight text-foreground uppercase sm:text-3xl md:text-4xl"
          >
            How It Works
          </h2>
          <p className="text-xs font-medium text-muted-foreground sm:text-sm">
            Get started on {landingSettings.appName} in 3 simple steps
          </p>
        </div>

        {/* 3-step cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {landingSettings.howToPlay.map(
            ({ number, title, description }, idx) => {
              const Icon = stepIcons[idx % stepIcons.length]!;
              return (
                <div
                  key={number}
                  className="relative flex flex-col items-center rounded-2xl border border-border/70 bg-card/80 p-6 text-center shadow-sm backdrop-blur-xs transition-all hover:border-primary/50"
                >
                  <div className="font-heading absolute -top-4 flex size-8 items-center justify-center rounded-full bg-primary text-sm font-black text-primary-foreground shadow-md shadow-primary/30">
                    {number}
                  </div>
                  <div className="mt-2 mb-4 flex size-14 items-center justify-center rounded-2xl border border-primary/40 bg-primary/10 text-primary">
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
            },
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          {landingSettings.showApkDownload && (
            <a
              href={landingSettings.apkDownloadUrl}
              download={landingSettings.apkFilename}
            >
              <Button
                size="lg"
                className="h-11 bg-primary px-6 font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-transform hover:brightness-110 active:scale-95"
              >
                <IconDownload
                  className="size-4"
                  aria-hidden="true"
                />
                Download APK
              </Button>
            </a>
          )}

          <a href={landingSettings.appUrl}>
            <Button
              size="lg"
              variant={landingSettings.showApkDownload ? "outline" : "default"}
              className={cn(
                "h-11 px-6 font-bold transition-transform active:scale-95",
                landingSettings.showApkDownload
                  ? "border-primary/60 text-foreground hover:bg-primary/10"
                  : "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:brightness-110",
              )}
            >
              <IconPlayerPlay
                className="size-4 fill-current"
                aria-hidden="true"
              />
              Play Online Now
            </Button>
          </a>

          {hasWhatsapp && (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                size="lg"
                className="h-11 border border-emerald-400 bg-emerald-600 px-6 font-bold text-white hover:bg-emerald-500"
              >
                <IconBrandWhatsapp
                  className="size-4"
                  aria-hidden="true"
                />
                WhatsApp Help
              </Button>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
