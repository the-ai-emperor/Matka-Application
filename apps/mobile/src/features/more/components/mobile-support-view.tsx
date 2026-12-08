"use client";

import * as React from "react";
import {
  SupportView,
  type SupportConfig,
} from "@repo/common/components/support-view";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { fetchMobilePublicSettingsApi } from "@/lib/mobile-api";

export function MobileSupportView() {
  const [config, setConfig] = React.useState<SupportConfig>({});
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const controller = new AbortController();
    let active = true;

    void fetchMobilePublicSettingsApi(controller.signal)
      .then((res) => {
        if (active) setConfig(res.support);
      })
      .catch(() => {
        // Keep empty support config cleanly
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-8 w-40 rounded" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>
    );
  }

  return <SupportView config={config} />;
}

