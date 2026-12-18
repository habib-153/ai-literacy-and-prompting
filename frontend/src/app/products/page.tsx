import { RouteShell } from "@/components/layout/route-shell";

export default function ProductsPage() {
  return (
    <RouteShell
      title="Product Catalog"
      route="/products"
      phase="Phase 2"
      owner="Faiyaz"
      description="Searchable, filterable product catalog with category, price range, rating filters, and < 2s skeleton loading."
      endpoints={[
        "GET /api/products?search=&category=&minPrice=&maxPrice=&minRating=&sort=",
        "POST /api/cart/items",
      ]}
      checklist={[
        "Debounced search bar + category filter pills",
        "Min/Max price & minimum rating filter controls",
        "Sort selector (newest, price low-high, price high-low, top rated)",
        "Responsive product cards with quick Add to Cart & skeleton loader",
      ]}
    />
  );
}
