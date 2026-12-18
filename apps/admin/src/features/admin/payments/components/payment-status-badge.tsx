import type { PaymentStatus } from "@repo/transactions/types";
import { Badge } from "@repo/ui/components/ui/badge";
import { cn } from "@repo/ui/lib/utils";

const STATUS_STYLE: Record<PaymentStatus, string> = {
  captured:
    "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  pending:
    "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  failed: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
  expired: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
};

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn("font-bold uppercase", STATUS_STYLE[status], className)}
    >
      {status}
    </Badge>
  );
}
