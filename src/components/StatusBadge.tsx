import { Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_META, ORDERED_STATUSES, type OrderStatus } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status];
  return <Badge variant={meta.badgeVariant}>{meta.label}</Badge>;
}

export function OrderStatusStepper({ status }: { status: OrderStatus }) {
  const currentStep = ORDER_STATUS_META[status].stepIndex;

  return (
    <ol
      aria-label="Progression de la commande"
      className="grid grid-cols-1 gap-3 sm:grid-cols-5"
    >
      {ORDERED_STATUSES.map((stepStatus, idx) => {
        const meta = ORDER_STATUS_META[stepStatus];
        const isDone = idx < currentStep;
        const isCurrent = idx === currentStep;
        return (
          <li
            key={stepStatus}
            aria-current={isCurrent ? "step" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg border px-3 py-2.5 text-xs transition-colors sm:flex-col sm:items-start sm:gap-2",
              isCurrent
                ? "border-neon-violet/60 bg-neon-violet/12 text-foreground"
                : isDone
                  ? "border-success/40 bg-success/10 text-foreground"
                  : "border-border/60 bg-surface/50 text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                isCurrent
                  ? "bg-neon-gradient text-primary-foreground"
                  : isDone
                    ? "bg-success text-success-foreground"
                    : "bg-muted text-muted-foreground",
              )}
            >
              {isDone ? <Check className="size-3.5" aria-hidden="true" /> : idx + 1}
            </span>
            <span className="font-medium leading-tight">{meta.label}</span>
          </li>
        );
      })}
    </ol>
  );
}