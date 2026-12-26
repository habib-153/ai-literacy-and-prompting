"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { StockBadge } from "@/components/catalog/stock-badge";
import { Badge } from "@/components/ui/badge";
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
import {
  canOptimizeImage,
  formatPrice,
  MAX_CART_QUANTITY,
  outlineLinkButtonClass,
} from "@/lib/catalog";
import {
  computeOrderTotals,
  hasStockConflict,
  primaryLinkButtonClass,
} from "@/lib/commerce";
import type { CartItem, CartResponse } from "@/types/api";

export function CartView() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);

  const loadCart = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await api.get<CartResponse>("/cart");
      setCart(data);
    } catch (err) {
      setLoadError(
        err instanceof ApiError
          ? err.message
          : "Unable to load your cart. Please check that the backend is running."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }
    void loadCart();
  }, [authLoading, isAuthenticated, loadCart]);

  async function updateQuantity(item: CartItem, nextQuantity: number) {
    if (nextQuantity < 1 || nextQuantity > MAX_CART_QUANTITY) return;
    if (nextQuantity > item.product.stock) {
      setNotice({
        tone: "error",
        text: `Only ${item.product.stock} unit(s) available for ${item.product.title}.`,
      });
      return;
    }

    setBusyItemId(item.id);
    setNotice(null);
    try {
      const updated = await api.patch<CartResponse>(`/cart/items/${item.id}`, {
        quantity: nextQuantity,
      });
      setCart(updated);
      setNotice({
        tone: "ok",
        text: `Updated ${item.product.title} quantity to ${nextQuantity}.`,
      });
    } catch (err) {
      setNotice({
        tone: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "Could not update item quantity.",
      });
    } finally {
      setBusyItemId(null);
    }
  }

  async function removeItem(item: CartItem) {
    setBusyItemId(item.id);
    setNotice(null);
    try {
      const updated = await api.delete<CartResponse>(`/cart/items/${item.id}`);
      setCart(updated);
      setNotice({
        tone: "ok",
        text: `Removed ${item.product.title} from your cart.`,
      });
    } catch (err) {
      setNotice({
        tone: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "Could not remove item from cart.",
      });
    } finally {
      setBusyItemId(null);
    }
  }

  if (authLoading || (isAuthenticated && isLoading && !cart)) {
    return <CartSkeleton />;
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <Card>
          <CardHeader className="items-center">
            <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--accent-primary)]">
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            </span>
            <CardTitle>Sign in to view your cart</CardTitle>
            <CardDescription>
              Your cart is saved to your account so items stay synced across
              sessions.
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex-wrap justify-center gap-3">
            <Link
              href="/login?next=/cart"
              className={`${primaryLinkButtonClass} h-10 px-4`}
            >
              Sign In
            </Link>
            <Link
              href="/products"
              className={`${outlineLinkButtonClass} h-10 px-4`}
            >
              Browse Catalog
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <Card>
          <CardHeader>
            <CardTitle>Could not load cart</CardTitle>
            <CardDescription className="text-[var(--accent-danger)]">
              {loadError}
            </CardDescription>
          </CardHeader>
          <CardFooter className="justify-center gap-3">
            <Button onClick={() => void loadCart()}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Try again
            </Button>
            <Link
              href="/products"
              className={`${outlineLinkButtonClass} h-10 px-4`}
            >
              Browse Catalog
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  const items = cart?.items ?? [];
  const itemCount = cart?.itemCount ?? 0;
  const { subtotal, shipping, total } = computeOrderTotals(cart?.subtotal ?? 0);
  const stockConflict = hasStockConflict(items);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
            Shopping Cart
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            {items.length === 0
              ? "No items currently saved in your cart."
              : `${itemCount} ${itemCount === 1 ? "item" : "items"} ready for review and checkout.`}
          </p>
        </div>

        <Link
          href="/products"
          className={`${outlineLinkButtonClass} h-9 px-3.5 text-xs`}
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          Continue Shopping
        </Link>
      </div>

      <div aria-live="polite">
        {notice && (
          <p
            role={notice.tone === "error" ? "alert" : "status"}
            className={
              notice.tone === "ok"
                ? "rounded-md border border-[var(--accent-forest)] bg-[var(--accent-forest-soft)] px-3.5 py-2.5 text-sm text-[var(--accent-forest)]"
                : "rounded-md border border-[var(--accent-danger)] bg-[var(--accent-danger-soft)] px-3.5 py-2.5 text-sm text-[var(--accent-danger)]"
            }
          >
            {notice.text}
          </p>
        )}
      </div>

      {items.length === 0 ? (
        <Card className="mx-auto max-w-xl py-10 text-center">
          <CardHeader className="items-center">
            <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]">
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            </span>
            <CardTitle>Your cart is empty</CardTitle>
            <CardDescription className="max-w-sm">
              Explore the catalog to add electronics, audio gear, wearables, and
              workspace accessories.
            </CardDescription>
          </CardHeader>
          <CardFooter className="justify-center">
            <Link
              href="/products"
              className={`${primaryLinkButtonClass} h-10 px-5`}
            >
              Browse Products
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </CardFooter>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <section
            aria-label="Cart items"
            className="space-y-4 lg:col-span-8"
          >
            {stockConflict && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-md border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-4 py-3 text-sm text-[var(--accent-amber)]"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <p>
                  One or more items exceed available stock. Adjust quantities or
                  remove unavailable items before proceeding to checkout.
                </p>
              </div>
            )}

            {items.map((item) => {
              const isBusy = busyItemId === item.id;
              const lineTotal = item.quantity * item.product.price;
              const exceedsStock = item.quantity > item.product.stock;
              const maxAllowed = Math.min(
                item.product.stock,
                MAX_CART_QUANTITY
              );

              return (
                <Card key={item.id} className="overflow-hidden">
                  <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:p-5">
                    <Link
                      href={`/products/${item.product.id}`}
                      tabIndex={-1}
                      aria-hidden="true"
                      className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] sm:w-36"
                    >
                      <Image
                        src={item.product.imageUrl}
                        alt=""
                        fill
                        sizes="(min-width: 640px) 144px, 100vw"
                        unoptimized={!canOptimizeImage(item.product.imageUrl)}
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col gap-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="secondary">
                              {item.product.category}
                            </Badge>
                            <StockBadge stock={item.product.stock} />
                          </div>
                          <h2 className="text-base font-semibold leading-snug text-[var(--ink-primary)]">
                            <Link
                              href={`/products/${item.product.id}`}
                              className="rounded-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                            >
                              {item.product.title}
                            </Link>
                          </h2>
                          <p className="text-xs text-[var(--ink-secondary)]">
                            Unit price:{" "}
                            <span className="font-mono tabular-nums text-[var(--ink-primary)]">
                              {formatPrice(item.product.price)}
                            </span>
                          </p>
                        </div>

                        <p className="font-mono text-lg font-semibold tabular-nums text-[var(--ink-primary)]">
                          {formatPrice(lineTotal)}
                        </p>
                      </div>

                      {exceedsStock && (
                        <p className="text-xs font-medium text-[var(--accent-amber)]">
                          Only {item.product.stock} left in stock. Please reduce
                          quantity or remove this item.
                        </p>
                      )}

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[var(--ink-secondary)]">
                            Qty
                          </span>
                          <div
                            role="group"
                            aria-label={`Quantity for ${item.product.title}`}
                            className="inline-flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                          >
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-r-none"
                              disabled={isBusy || item.quantity <= 1}
                              aria-label={`Decrease quantity of ${item.product.title}`}
                              onClick={() =>
                                void updateQuantity(item, item.quantity - 1)
                              }
                            >
                              <Minus
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </Button>
                            <span
                              aria-live="polite"
                              className="min-w-[2.25rem] border-x border-[var(--border-hairline)] px-2 text-center font-mono text-sm font-medium tabular-nums text-[var(--ink-primary)]"
                            >
                              {isBusy ? (
                                <Loader2
                                  className="mx-auto h-3.5 w-3.5 animate-spin text-[var(--ink-secondary)]"
                                  aria-hidden="true"
                                />
                              ) : (
                                item.quantity
                              )}
                            </span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-l-none"
                              disabled={isBusy || item.quantity >= maxAllowed}
                              aria-label={`Increase quantity of ${item.product.title}`}
                              onClick={() =>
                                void updateQuantity(item, item.quantity + 1)
                              }
                            >
                              <Plus
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </Button>
                          </div>
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => void removeItem(item)}
                          className="text-[var(--ink-secondary)] hover:bg-[var(--accent-danger-soft)] hover:text-[var(--accent-danger)]"
                          aria-label={`Remove ${item.product.title} from cart`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </section>

          <aside className="lg:col-span-4">
            <Card className="lg:sticky lg:top-24">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
                <CardDescription>
                  {itemCount} {itemCount === 1 ? "item" : "items"} in your cart
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <dl className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-[var(--ink-secondary)]">Subtotal</dt>
                    <dd className="font-mono font-medium tabular-nums text-[var(--ink-primary)]">
                      {formatPrice(subtotal)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-[var(--ink-secondary)]">
                      Estimated shipping
                    </dt>
                    <dd className="font-mono font-medium tabular-nums text-[var(--accent-forest)]">
                      {shipping === 0 ? "Free" : formatPrice(shipping)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-3 text-base">
                    <dt className="font-semibold text-[var(--ink-primary)]">
                      Total
                    </dt>
                    <dd className="font-mono text-xl font-semibold tabular-nums text-[var(--ink-primary)]">
                      {formatPrice(total)}
                    </dd>
                  </div>
                </dl>

                {stockConflict ? (
                  <Button type="button" className="w-full" disabled>
                    Proceed to Checkout
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                ) : (
                  <Link
                    href="/checkout"
                    className={`${primaryLinkButtonClass} h-11 w-full px-4`}
                  >
                    Proceed to Checkout
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}

                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  Complimentary standard shipping. Inventory is verified and
                  reserved transactionally when you place your order.
                </p>
              </CardContent>
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}

function CartSkeleton() {
  return (
    <div
      className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading shopping cart"
    >
      <div className="space-y-2 border-b border-[var(--border-hairline)] pb-6">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {[1, 2, 3].map((idx) => (
            <Card key={idx} className="p-5">
              <div className="flex flex-col gap-4 sm:flex-row">
                <Skeleton className="aspect-[4/3] w-full shrink-0 sm:w-36" />
                <div className="flex flex-1 flex-col gap-3">
                  <div className="flex gap-2">
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-5 w-16" />
                  </div>
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-28" />
                  <div className="mt-auto flex items-center justify-between border-t border-[var(--border-hairline)] pt-3">
                    <Skeleton className="h-8 w-28" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
        <div className="lg:col-span-4">
          <Card className="space-y-4 p-6">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-4 w-28" />
            <div className="space-y-3 pt-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-7 w-full" />
            </div>
            <Skeleton className="h-11 w-full" />
          </Card>
        </div>
      </div>
    </div>
  );
}
