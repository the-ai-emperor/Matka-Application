"use client";

import { IconBrandWhatsapp, IconDownload } from "@tabler/icons-react";
import { landingSettings } from "@/config/settings";
import { useLandingData } from "@/context/landing-data-context";

export function MarketingFloatingActions() {
  const { hasWhatsapp, whatsappLink } = useLandingData();
  const hasApk = landingSettings.showApkDownload;

  if (!hasWhatsapp && !hasApk) return null;

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6 sm:gap-3">
      {hasWhatsapp && (
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-xl shadow-emerald-600/30 transition-all hover:scale-105 hover:bg-emerald-500 active:scale-95"
          title="Chat on WhatsApp"
          aria-label="Chat on WhatsApp"
        >
          <IconBrandWhatsapp
            className="size-5"
            aria-hidden="true"
          />
          <span className="hidden group-hover:inline-block">
            WhatsApp Support
          </span>
        </a>
      )}
      {hasApk && (
        <a
          href={landingSettings.apkDownloadUrl}
          download={landingSettings.apkFilename}
          className="flex items-center gap-2 rounded-full border border-primary/50 bg-primary px-4 py-2.5 text-xs font-black tracking-wider text-primary-foreground uppercase shadow-2xl shadow-primary/30 transition-all hover:scale-105 hover:brightness-110 active:scale-95"
          title="Download Android APK"
          aria-label="Download Android APK"
        >
          <IconDownload
            className="size-4.5"
            aria-hidden="true"
          />
          <span>Download APK</span>
        </a>
      )}
    </div>
  );
}
