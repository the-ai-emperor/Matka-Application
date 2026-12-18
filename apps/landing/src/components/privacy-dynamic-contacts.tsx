"use client";

import * as React from "react";
import { landingSettings } from "@/config/settings";
import {
  EMPTY_SUPPORT_CONFIG,
  fetchPublicSettingsApi,
  formatPhoneDisplay,
  getEffectiveWhatsappLink,
  type LandingSupportConfig,
} from "@/lib/landing-api";

export function PrivacyDynamicContacts() {
  const [support, setSupport] =
    React.useState<LandingSupportConfig>(EMPTY_SUPPORT_CONFIG);

  React.useEffect(() => {
    const controller = new AbortController();
    void fetchPublicSettingsApi(controller.signal)
      .then((res) => setSupport(res.support))
      .catch(() => {
        // Ignore if settings API is unreachable
      });

    return () => controller.abort();
  }, []);

  const whatsappUrl = getEffectiveWhatsappLink(support);
  const email = support.supportEmail.trim();
  const phone = support.whatsappNumber.trim() || support.supportPhone.trim();

  if (!email && !phone && !whatsappUrl) {
    return null;
  }

  return (
    <>
      {email ? (
        <li>
          <strong>Privacy Support Email:</strong>{" "}
          <a
            href={`mailto:${email}?subject=${encodeURIComponent(`Account & Privacy Inquiry - ${landingSettings.appName}`)}`}
            className="text-blue-600 underline"
          >
            {email}
          </a>
        </li>
      ) : null}
      {phone ? (
        <li>
          <strong>Helpline / WhatsApp:</strong>{" "}
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              className="text-blue-600 underline"
            >
              {formatPhoneDisplay(phone)}
            </a>
          ) : (
            formatPhoneDisplay(phone)
          )}
        </li>
      ) : null}
    </>
  );
}
