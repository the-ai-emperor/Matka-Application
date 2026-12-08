import type { BonusKind } from "@repo/bonuses/types";
import { BONUS_KIND_META } from "@repo/bonuses/types";
import { cn } from "@repo/ui/lib/utils";

interface BonusKindBadgeProps {
  kind: BonusKind;
  className?: string;
  showDot?: boolean;
}

export function BonusKindBadge({
  kind,
  className,
  showDot = true,
}: BonusKindBadgeProps) {
  const meta = BONUS_KIND_META[kind] ?? {
    label: kind,
    badgeColor: "bg-muted text-muted-foreground border-border",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold tracking-wide",
        meta.badgeColor,
        className,
      )}
    >
      {showDot && <span className="size-1.5 shrink-0 rounded-full bg-current" />}
      <span className="truncate">{meta.label}</span>
    </span>
  );
}

