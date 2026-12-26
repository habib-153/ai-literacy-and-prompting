import { z } from "zod";
import { ORDER_STATUS_FLOW } from "@/lib/dashboard";
import type { CartItem, OrderStatus, PaymentMethod } from "@/types/api";

export const ESTIMATED_SHIPPING_AMOUNT = 0;

export const checkoutSchema = z.object({
  shippingName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name must be 100 characters or fewer"),
  shippingAddress: z
    .string()
    .trim()
    .min(5, "Street address must be at least 5 characters")
    .max(250, "Street address must be 250 characters or fewer"),
  shippingCity: z
    .string()
    .trim()
    .min(2, "City must be at least 2 characters")
    .max(100, "City must be 100 characters or fewer"),
  shippingPostalCode: z
    .string()
    .trim()
    .min(3, "Postal code must be at least 3 characters")
    .max(20, "Postal code must be 20 characters or fewer"),
  paymentMethod: z.enum(["CARD", "MOCK_WALLET", "COD"], {
    required_error: "Select a payment method",
  }),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  description: string;
}[] = [
  {
    value: "CARD",
    label: "Sandbox Card",
    description: "Simulated credit or debit authorization (no charge).",
  },
  {
    value: "MOCK_WALLET",
    label: "Mock Wallet",
    description: "Instant sandbox wallet confirmation with reference ID.",
  },
  {
    value: "COD",
    label: "Cash on Delivery",
    description: "Pay upon delivery; order is logged immediately.",
  },
];

export function paymentMethodLabel(method: PaymentMethod): string {
  return (
    PAYMENT_METHODS.find((item) => item.value === method)?.label ?? method
  );
}

/** Returns 0-based progress index within PENDING -> CONFIRMED -> SHIPPED -> DELIVERED. */
export function orderStepIndex(status: OrderStatus): number {
  const index = ORDER_STATUS_FLOW.indexOf(status);
  return index === -1 ? 0 : index;
}

export function hasStockConflict(items: CartItem[]): boolean {
  return items.some((item) => item.quantity > item.product.stock);
}

export function computeOrderTotals(subtotal: number) {
  const shipping = ESTIMATED_SHIPPING_AMOUNT;
  const total = Number((subtotal + shipping).toFixed(2));
  return { subtotal, shipping, total };
}

/** Link styled like the primary terracotta Button primitive (avoids nesting <button> inside <a>). */
export const primaryLinkButtonClass =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[var(--accent-primary)] text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] cursor-pointer";
