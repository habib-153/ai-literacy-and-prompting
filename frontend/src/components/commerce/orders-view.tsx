"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  MapPin,
  PackageCheck,
  ReceiptText,
  RotateCcw,
} from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/auth-context";
import { api, ApiError } from "@/lib/api";
import { canOptimizeImage, formatPrice } from "@/lib/catalog";
import {
  paymentMethodLabel,
  primaryLinkButtonClass,
} from "@/lib/commerce";
import { formatDate, isSellerOrAdmin, shortId, statusLabel } from "@/lib/dashboard";
import type { Order, OrderStatus } from "@/types/api";
import { OrderStatusTracker } from "./order-status-tracker";

const STATUS_BADGE_VARIANT: Record<
  OrderStatus,
  NonNullable<BadgeProps["variant"]>
> = {
  PENDING: "warning",
  CONFIRMED: "secondary",
  SHIPPED: "default",
  DELIVERED: "success",
};

export function OrdersView() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await api.get<Order[]>("/orders");
      setOrders(data);
    } catch (err) {
      setLoadError(
        err instanceof ApiError
          ? err.message
          : "Unable to load your orders. Please check that the backend is running."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login?next=/orders");
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    void loadOrders();
  }, [authLoading, isAuthenticated, loadOrders]);

  if (authLoading || !isAuthenticated || (isLoading && !orders)) {
    return <OrdersSkeleton />;
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <Card>
          <CardHeader>
            <CardTitle>Could not load orders</CardTitle>
            <CardDescription className="text-[var(--accent-danger)]">
              {loadError}
            </CardDescription>
          </CardHeader>
          <CardFooter className="justify-center">
            <Button onClick={() => void loadOrders()}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Try again
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  const orderList = orders ?? [];
  const privilegedView = isSellerOrAdmin(user);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
            Orders
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            {privilegedView
              ? `Showing ${orderList.length} ${orderList.length === 1 ? "order" : "orders"} across the storefront.`
              : `Track fulfillment status and payment references for your ${orderList.length} ${orderList.length === 1 ? "order" : "orders"}.`}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadOrders()}
          disabled={isLoading}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {orderList.length === 0 ? (
        <Card className="mx-auto max-w-xl py-10 text-center">
          <CardHeader className="items-center">
            <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]">
              <PackageCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <CardTitle>No orders yet</CardTitle>
            <CardDescription className="max-w-sm">
              When you complete checkout, your order receipt, payment reference,
              and live fulfillment progress will appear here.
            </CardDescription>
          </CardHeader>
          <CardFooter className="justify-center">
            <Link
              href="/products"
              className={`${primaryLinkButtonClass} h-10 px-5`}
            >
              Start Shopping
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </CardFooter>
        </Card>
      ) : (
        <div className="space-y-6">
          {orderList.map((order) => {
            const totalUnits = order.items.reduce(
              (sum, item) => sum + item.quantity,
              0
            );

            return (
              <Card key={order.id} className="overflow-hidden">
                <CardHeader className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="font-mono text-base">
                          Order #{shortId(order.id)}
                        </CardTitle>
                        <Badge variant={STATUS_BADGE_VARIANT[order.status]}>
                          {statusLabel(order.status)}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ink-secondary)]">
                        <span>Placed {formatDate(order.createdAt)}</span>
                        <span className="inline-flex items-center gap-1 font-mono text-[var(--ink-primary)]">
                          <ReceiptText
                            className="h-3.5 w-3.5 text-[var(--ink-secondary)]"
                            aria-hidden="true"
                          />
                          {order.paymentRef}
                        </span>
                        <span>{paymentMethodLabel(order.paymentMethod)}</span>
                      </div>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-[11px] uppercase tracking-wide text-[var(--ink-secondary)]">
                        Total ({totalUnits}{" "}
                        {totalUnits === 1 ? "item" : "items"})
                      </p>
                      <p className="font-mono text-xl font-semibold tabular-nums text-[var(--ink-primary)]">
                        {formatPrice(order.totalAmount)}
                      </p>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-5 pt-6">
                  <OrderStatusTracker status={order.status} />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                    <div className="rounded-md border border-[var(--border-hairline)] p-4 text-sm sm:col-span-5">
                      <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-[var(--ink-secondary)]">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        Shipping To
                      </p>
                      <p className="mt-2 font-medium text-[var(--ink-primary)]">
                        {order.shippingName}
                      </p>
                      <p className="text-[var(--ink-secondary)]">
                        {order.shippingAddress}
                      </p>
                      <p className="text-[var(--ink-secondary)]">
                        {order.shippingCity} {order.shippingPostalCode}
                      </p>
                      {privilegedView && order.user && (
                        <p className="mt-2 border-t border-[var(--border-hairline)] pt-2 font-mono text-[11px] text-[var(--ink-secondary)]">
                          Account: {order.user.email}
                        </p>
                      )}
                    </div>

                    <div className="rounded-md border border-[var(--border-hairline)] p-4 sm:col-span-7">
                      <p className="mb-3 text-xs font-medium uppercase tracking-wide text-[var(--ink-secondary)]">
                        Line Items
                      </p>
                      <ul className="divide-y divide-[var(--border-hairline)]">
                        {order.items.map((item) => {
                          const lineTotal = item.quantity * item.unitPrice;
                          return (
                            <li
                              key={item.id}
                              className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                            >
                              <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                                {item.product?.imageUrl ? (
                                  <Image
                                    src={item.product.imageUrl}
                                    alt=""
                                    fill
                                    sizes="64px"
                                    unoptimized={
                                      !canOptimizeImage(item.product.imageUrl)
                                    }
                                    className="object-cover"
                                  />
                                ) : null}
                              </div>
                              <div className="min-w-0 flex-1">
                                <Link
                                  href={`/products/${item.productId}`}
                                  className="line-clamp-1 text-sm font-medium text-[var(--ink-primary)] hover:underline"
                                >
                                  {item.product?.title ?? "Product"}
                                </Link>
                                <p className="mt-0.5 font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
                                  {item.quantity} ×{" "}
                                  {formatPrice(item.unitPrice)}
                                </p>
                              </div>
                              <p className="shrink-0 font-mono text-sm font-semibold tabular-nums text-[var(--ink-primary)]">
                                {formatPrice(lineTotal)}
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function OrdersSkeleton() {
  return (
    <div
      className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading orders"
    >
      <div className="space-y-2 border-b border-[var(--border-hairline)] pb-6">
        <Skeleton className="h-9 w-36" />
        <Skeleton className="h-4 w-72" />
      </div>
      {[1, 2].map((idx) => (
        <Card key={idx} className="overflow-hidden">
          <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 p-6">
            <div className="flex justify-between gap-4">
              <div className="space-y-2">
                <Skeleton className="h-5 w-44" />
                <Skeleton className="h-4 w-64" />
              </div>
              <Skeleton className="h-8 w-24" />
            </div>
          </div>
          <div className="space-y-4 p-6">
            <Skeleton className="h-24 w-full" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <Skeleton className="h-32 sm:col-span-5" />
              <Skeleton className="h-32 sm:col-span-7" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
