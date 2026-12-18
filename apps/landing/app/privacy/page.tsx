import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PrivacyDynamicContacts } from "@/components/privacy-dynamic-contacts";
import { landingSettings } from "@/config/settings";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: `Privacy Policy — ${landingSettings.appName}`,
  description: `Official Privacy Policy for ${landingSettings.appName} mobile application and website. Minimal data collection (Name and Phone only), in-app authentication, and results-only viewing utility.`,
  alternates: {
    canonical: "/privacy",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function PrivacyPolicyPage() {
  const lastUpdated = "December 8, 2026";

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 font-sans text-slate-800 antialiased selection:bg-blue-100 selection:text-blue-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 md:p-12">
        <header className="mb-8 border-b border-slate-200 pb-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-3 text-xl font-extrabold tracking-tight text-slate-900 transition-opacity hover:opacity-90"
            >
              <div className="relative flex size-10 items-center justify-center overflow-hidden rounded-xl border border-slate-300 bg-slate-900 p-1">
                <Image
                  src={landingSettings.logoSrc}
                  alt={`${landingSettings.appName} logo`}
                  width={36}
                  height={36}
                  className="size-full object-contain"
                  unoptimized
                />
              </div>
              <span>{landingSettings.appName}</span>
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm font-semibold text-blue-600 transition-colors hover:bg-slate-100 hover:text-blue-800"
            >
              ← Back to Home
            </Link>
          </div>

          <h1 className="mb-3 text-2xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Privacy Policy for {landingSettings.appName}
          </h1>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 sm:text-sm">
            <div>
              <span className="font-semibold text-slate-700">
                Effective Date:
              </span>{" "}
              {lastUpdated}
            </div>
            <div>
              <span className="font-semibold text-slate-700">Application:</span>{" "}
              {landingSettings.appName}
            </div>
            <div>
              <span className="font-semibold text-slate-700">
                Official URL:
              </span>{" "}
              <a
                href={landingSettings.privacyPolicyUrl}
                className="text-blue-600 underline"
              >
                {landingSettings.privacyPolicyUrl}
              </a>
            </div>
          </div>
        </header>

        <div className="mb-8 rounded-xl border-2 border-emerald-300 bg-emerald-50/90 p-5 text-sm leading-relaxed text-emerald-950 shadow-xs">
          <p className="mb-1 text-base font-bold text-emerald-900">
            Compliance &amp; App Utility Disclosure
          </p>
          <p className="mb-2 font-medium text-emerald-950">
            The informational <strong>{landingSettings.appName}</strong> mobile
            viewer is designed for viewing market schedules, numbers, and
            historical timing charts.
          </p>
        </div>

        <div className="mb-8 rounded-xl border border-blue-200 bg-blue-50/80 p-5 text-sm leading-relaxed text-blue-950">
          <p className="mb-1 font-bold text-blue-900">
            Data Collection Summary: Minimal Data Only (Name &amp; Phone Number)
          </p>
          <p>
            We limit data collection to what is needed for account
            functionality: your Name and Mobile Phone Number for user account
            creation, profile display, login, and authentication.
          </p>
        </div>

        <section
          id="section-1"
          className="mb-8"
        >
          <h2 className="mb-3 border-b border-slate-200 pb-2 text-lg font-bold text-slate-900 sm:text-xl">
            1. Developer &amp; Platform Identification
          </h2>
          <ul className="list-inside list-disc space-y-1.5 pl-2 text-sm text-slate-700 sm:text-base">
            <li>
              <strong>Application Name:</strong> {landingSettings.appName}
            </li>
            <li>
              <strong>Official Website:</strong>{" "}
              <a
                href={landingSettings.productionUrl}
                className="text-blue-600 underline"
              >
                {landingSettings.productionUrl}
              </a>
            </li>
            <PrivacyDynamicContacts />
          </ul>
        </section>

        <section
          id="section-2"
          className="mb-8"
        >
          <h2 className="mb-3 border-b border-slate-200 pb-2 text-lg font-bold text-slate-900 sm:text-xl">
            2. Information We Collect &amp; Security
          </h2>
          <p className="mb-3 text-sm leading-relaxed text-slate-700 sm:text-base">
            We collect your display name, mobile phone number, and optional push
            notification token exclusively for authentication, profile identity,
            and result notifications. All transport is protected via HTTPS/TLS
            and passwords are stored securely hashed.
          </p>
        </section>

        <section
          id="section-3"
          className="mb-8"
        >
          <div className="rounded-2xl border-2 border-red-300 bg-red-50 p-6 text-red-950 sm:p-7">
            <h2 className="mb-3 text-lg font-extrabold text-red-900 sm:text-xl">
              3. Account Deletion &amp; Data Erasure
            </h2>
            <p className="text-sm leading-relaxed text-red-900 sm:text-base">
              Users may request permanent account deletion at any time using the
              in-app Profile / Settings controls or via our official support
              channels listed on the{" "}
              <a
                href={landingSettings.appUrl}
                className="font-bold underline"
              >
                {landingSettings.appName} portal
              </a>
              .
            </p>
          </div>
        </section>

        <footer className="mt-10 border-t border-slate-200 pt-6 text-center text-xs text-slate-500 sm:text-sm">
          <p>
            © {new Date().getFullYear()} {landingSettings.appName}. All rights
            reserved.
          </p>
          <div className="mt-2 flex items-center justify-center gap-4 text-slate-600">
            <Link
              href="/"
              className="underline hover:text-blue-600"
            >
              Home
            </Link>
            <span>•</span>
            <Link
              href="/privacy"
              className="font-semibold underline hover:text-blue-600"
            >
              Privacy Policy
            </Link>
            <span>•</span>
            <Link
              href="/#support"
              className="underline hover:text-blue-600"
            >
              Official Support
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
