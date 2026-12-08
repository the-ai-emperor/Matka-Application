"use client";

import * as React from "react";
import { IconBrandWhatsapp, IconCheck } from "@tabler/icons-react";
import { cn } from "@repo/ui/lib/utils";

function cleanPhone(raw?: string | null): string {
  return (raw ?? "").replace(/\D/g, "").slice(-10);
}

function formatIndianPhone(raw?: string | null): string {
  const digits = cleanPhone(raw);
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return raw?.trim() || "—";
}

export interface PhoneLinkProps {
  phone?: string | null;
  className?: string;
  textClassName?: string;
  iconClassName?: string;
}

export function PhoneLink({
  phone,
  className,
  textClassName,
  iconClassName,
}: PhoneLinkProps) {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const raw = phone?.trim() ?? "";
  if (!raw) {
    return (
      <span
        className={cn("font-mono text-xs text-muted-foreground", className)}
      >
        —
      </span>
    );
  }

  const clean10 = cleanPhone(raw);
  const hasValid10 = /^[0-9]{10}$/.test(clean10);
  const display = formatIndianPhone(raw);

  const handleCopy = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const valueToCopy = hasValid10 ? clean10 : raw;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(valueToCopy);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 font-mono text-xs",
        className,
      )}
    >
      {hasValid10 && (
        <a
          href={`https://wa.me/91${clean10}`}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex shrink-0 items-center rounded p-0.5 text-emerald-500 transition-colors hover:bg-emerald-500/10 hover:text-emerald-400"
          title="Chat on WhatsApp"
          aria-label="Chat on WhatsApp"
        >
          <IconBrandWhatsapp className={cn("size-3.5", iconClassName)} />
        </a>
      )}
      <button
        type="button"
        onClick={handleCopy}
        title={copied ? "Copied!" : "Click to copy phone number"}
        className={cn(
          "inline-flex min-w-0 cursor-pointer items-center gap-1 truncate text-left font-mono text-foreground transition-colors hover:text-primary",
          textClassName,
        )}
      >
        <span className="truncate">{display}</span>
        {copied && <IconCheck className="size-3 shrink-0 text-emerald-500" />}
      </button>
    </span>
  );
}
