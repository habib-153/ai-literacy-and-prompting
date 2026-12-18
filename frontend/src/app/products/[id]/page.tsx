import { RouteShell } from "@/components/layout/route-shell";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <RouteShell
      title={`Product Details (${id})`}
      route="/products/[id]"
      phase="Phase 2"
      owner="Faiyaz"
      description="Detailed product view displaying gallery image, full description, stock availability, seller details, and Add to Cart."
      endpoints={[
        `GET /api/products/${id}`,
        "POST /api/cart/items",
      ]}
      checklist={[
        "Fetch product by ID with loading skeleton and 404 fallback",
        "Quantity picker bounded by live product stock",
        "Add to Cart button wired to /api/cart/items",
        "Message Seller shortcut linking to /messages?room=product-<id>",
      ]}
    />
  );
}
