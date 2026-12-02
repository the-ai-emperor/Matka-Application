"use client";

import * as React from "react";
import { IconChevronDown } from "@tabler/icons-react";
import type {
  ResolvedSettingItem,
  SettingParsedValue,
} from "@repo/settings/types";
import { cn } from "@repo/ui/lib/utils";
import { AdminSettingRow } from "./admin-setting-row";

export interface AdminCategoryAccordionProps {
  categoryKey: string;
  title: string;
  icon: React.ReactNode;
  items: ResolvedSettingItem[];
  isOpen: boolean;
  onToggle: () => void;
  onSave: (slug: string, value: SettingParsedValue) => Promise<void>;
  onReset: (slug: string) => Promise<void>;
  savingSlug: string | null;
  resettingSlug: string | null;
}

export function AdminCategoryAccordion({
  title,
  icon,
  items,
  isOpen,
  onToggle,
  onSave,
  onReset,
  savingSlug,
  resettingSlug,
}: AdminCategoryAccordionProps) {
  if (items.length === 0) return null;

  return (
    <div className="overflow-hidden rounded-xl border border-border/70 bg-card shadow-2xs transition-all duration-200">
      {/* Accordion Header */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full cursor-pointer items-center justify-between p-3 text-left transition-colors select-none hover:bg-muted/30 focus:outline-hidden sm:px-4"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-6 shrink-0 items-center justify-center rounded-md border border-primary/20 bg-primary/10">
            {icon}
          </div>
          <span className="text-sm font-semibold tracking-tight text-foreground">
            {title}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden text-xs font-medium text-muted-foreground sm:inline">
            {isOpen ? "Shrink" : "Expand"}
          </span>
          <div
            className={cn(
              "rounded-md p-1 text-muted-foreground transition-transform duration-200",
              isOpen && "rotate-180",
            )}
          >
            <IconChevronDown className="size-4" />
          </div>
        </div>
      </button>

      {/* Accordion Content */}
      {isOpen ? (
        <div className="divide-y divide-border/30 border-t border-border/50 bg-card/60">
          {items.map((item) => (
            <AdminSettingRow
              key={item.slug}
              item={item}
              onSave={onSave}
              onReset={onReset}
              isSaving={savingSlug === item.slug}
              isResetting={resettingSlug === item.slug}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

