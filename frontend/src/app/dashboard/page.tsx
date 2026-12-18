import { RouteShell } from "@/components/layout/route-shell";

export default function DashboardPage() {
  return (
    <RouteShell
      title="Seller / Admin Dashboard"
      route="/dashboard"
      phase="Phase 3"
      owner="Rishi"
      description="Manage store inventory (Product CRUD + stock levels) and advance customer order fulfillment statuses."
      endpoints={[
        "GET /api/products",
        "POST /api/products",
        "PATCH /api/products/:id",
        "DELETE /api/products/:id",
        "GET /api/orders",
        "PATCH /api/orders/:id/status",
      ]}
      checklist={[
        "Role guard restricting access to SELLER and ADMIN accounts",
        "Product management table with Create, Edit, Stock, and Delete actions",
        "Order fulfillment table with status dropdown (PENDING -> DELIVERED)",
      ]}
    />
  );
}
