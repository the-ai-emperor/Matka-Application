"use client";

import { IconChevronDown, IconHelpCircle } from "@tabler/icons-react";
import { landingSettings } from "@/config/settings";
import { useLandingData } from "@/context/landing-data-context";

export function MarketingFaq() {
  const { hasWhatsapp, whatsappLink } = useLandingData();

  return (
    <section
      id="faq"
      className="relative border-t border-border/40 bg-background py-14 sm:py-20"
      aria-labelledby="faq-heading"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mb-10 space-y-2 text-center sm:mb-12">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1 text-[11px] font-bold tracking-widest text-primary uppercase">
            <IconHelpCircle
              className="size-3.5"
              aria-hidden="true"
            />
            <span>Frequently Asked Questions</span>
          </div>
          <h2
            id="faq-heading"
            className="font-heading text-2xl font-black tracking-tight text-foreground uppercase sm:text-3xl md:text-4xl"
          >
            {landingSettings.appName} FAQ
          </h2>
          <p className="mx-auto max-w-xl text-xs text-muted-foreground sm:text-sm">
            Everything you need to know about the {landingSettings.appName}{" "}
            Satta Matka platform, live charts, and APK download.
          </p>
        </div>

        {/* FAQ Accordion */}
        <div
          className="space-y-3"
          itemScope
          itemType="https://schema.org/FAQPage"
        >
          {landingSettings.faqs.map((faq, idx) => (
            <details
              key={faq.question}
              className="group overflow-hidden rounded-2xl border border-border/60 bg-card/80 transition-colors hover:border-primary/40"
              itemScope
              itemProp="mainEntity"
              itemType="https://schema.org/Question"
            >
              <summary
                className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-foreground select-none [&::-webkit-details-marker]:hidden"
                itemProp="name"
              >
                <span className="flex items-center gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-black text-primary">
                    {idx + 1}
                  </span>
                  {faq.question}
                </span>
                <IconChevronDown
                  className="size-4.5 shrink-0 text-primary transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>

              <div
                className="px-5 pt-1 pb-5"
                itemScope
                itemProp="acceptedAnswer"
                itemType="https://schema.org/Answer"
              >
                <p
                  className="text-sm leading-relaxed text-muted-foreground"
                  itemProp="text"
                >
                  {faq.answer}
                </p>
              </div>
            </details>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-10 text-center">
          <p className="text-xs text-muted-foreground">
            Still have questions?{" "}
            {hasWhatsapp ? (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary hover:underline"
              >
                Chat with our support team on WhatsApp
              </a>
            ) : (
              <a
                href={landingSettings.appUrl}
                className="font-semibold text-primary hover:underline"
              >
                Contact support in {landingSettings.appName}
              </a>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
