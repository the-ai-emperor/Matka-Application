"use client";

import { ErrorScreen } from "@repo/common/components/error-screen";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorScreen
      error={error}
      reset={reset}
      homeHref="/"
      homeLabel="Return to Admin Home"
    />
  );
}
