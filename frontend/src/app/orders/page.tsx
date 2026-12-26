import type { Metadata } from "next";
import { OrdersView } from "@/components/commerce/orders-view";

export const metadata: Metadata = {
  title: "Orders — ShopAI",
  description:
    "Track fulfillment progress, payment references, and line items for your orders.",
};

export default function OrdersPage() {
  return <OrdersView />;
}
