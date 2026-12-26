import type { Metadata } from "next";
import { CartView } from "@/components/commerce/cart-view";

export const metadata: Metadata = {
  title: "Shopping Cart — ShopAI",
  description:
    "Review items in your shopping cart, update quantities, and proceed to checkout.",
};

export default function CartPage() {
  return <CartView />;
}
