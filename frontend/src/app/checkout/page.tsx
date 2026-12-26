import type { Metadata } from "next";
import { CheckoutView } from "@/components/commerce/checkout-view";

export const metadata: Metadata = {
  title: "Checkout — ShopAI",
  description:
    "Enter your shipping details and choose a sandbox payment method to place your order.",
};

export default function CheckoutPage() {
  return <CheckoutView />;
}
