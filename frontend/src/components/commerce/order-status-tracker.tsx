import { Check, Clock, PackageCheck, Truck } from "lucide-react";
import { orderStepIndex } from "@/lib/commerce";
import { ORDER_STATUS_FLOW, statusLabel } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/api";

const STEP_META: Record<
  OrderStatus,
  {
    label: string;
    caption: string;
    icon: typeof Clock;
  }
> = {
  PENDING: {
    label: "Pending",
    caption: "Order received",
    icon: Clock,
  },
  CONFIRMED: {
    label: "Confirmed",
    caption: "Verified & packed",
    icon: PackageCheck,
  },
  SHIPPED: {
    label: "Shipped",
    caption: "In transit",
    icon: Truck,
  },
  DELIVERED: {
    label: "Delivered",
    caption: "Handed over",
    icon: Check,
  },
};

interface OrderStatusTrackerProps {
  status: OrderStatus;
}

export function OrderStatusTracker({ status }: OrderStatusTrackerProps) {
  const currentIndex = orderStepIndex(status);

  return (
    <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
      <p className="sr-only">
        Order status: {statusLabel(status)} (step {currentIndex + 1} of{" "}
        {ORDER_STATUS_FLOW.length})
      </p>
      <ol
        aria-label="Order fulfillment status"
        className="grid grid-cols-1 gap-4 sm:grid-cols-4 sm:gap-2"
      >
        {ORDER_STATUS_FLOW.map((step, index) => {
          const isCompleted = index < currentIndex || (step === "DELIVERED" && status === "DELIVERED");
          const isActive = index === currentIndex && !isCompleted;
          const isPendingActive = isActive && step === "PENDING";
          const meta = STEP_META[step];
          const Icon = isCompleted ? Check : meta.icon;
          const showConnector = index < ORDER_STATUS_FLOW.length - 1;
          const connectorFilled = index < currentIndex;

          return (
            <li
              key={step}
              aria-current={index === currentIndex ? "step" : undefined}
              className="relative flex items-start gap-3 sm:flex-col sm:items-center sm:gap-2 sm:text-center"
            >
              {showConnector && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-4 top-8 h-[calc(100%-0.5rem)] w-px sm:left-[calc(50%+1.25rem)] sm:top-4 sm:h-px sm:w-[calc(100%-2.5rem)]",
                    connectorFilled
                      ? "bg-[var(--accent-forest)]"
                      : "bg-[var(--border-hairline)]"
                  )}
                />
              )}

              <span
                className={cn(
                  "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-medium transition-colors duration-150",
                  isCompleted &&
                    "border-[var(--accent-forest)] bg-[var(--accent-forest)] text-white",
                  isPendingActive &&
                    "border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]",
                  isActive &&
                    !isPendingActive &&
                    "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]",
                  !isCompleted &&
                    !isActive &&
                    "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>

              <div className="min-w-0">
                <p
                  className={cn(
                    "text-xs font-semibold tracking-wide",
                    isCompleted && "text-[var(--accent-forest)]",
                    isPendingActive && "text-[var(--accent-amber)]",
                    isActive && !isPendingActive && "text-[var(--accent-primary)]",
                    !isCompleted && !isActive && "text-[var(--ink-secondary)]"
                  )}
                >
                  {meta.label}
                </p>
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  {meta.caption}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
