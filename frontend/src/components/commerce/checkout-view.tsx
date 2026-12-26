"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  RotateCcw,
  ShoppingCart,
  Wallet,
} from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/auth-context";
import { api, ApiError } from "@/lib/api";
import {
  canOptimizeImage,
  formatPrice,
  outlineLinkButtonClass,
} from "@/lib/catalog";
import {
  checkoutSchema,
  computeOrderTotals,
  hasStockConflict,
  PAYMENT_METHODS,
  paymentMethodLabel,
  primaryLinkButtonClass,
  type CheckoutFormValues,
} from "@/lib/commerce";
import { shortId } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import type { CartResponse, Order, PaymentMethod } from "@/types/api";

const PAYMENT_ICONS: Record<PaymentMethod, typeof CreditCard> = {
  CARD: CreditCard,
  MOCK_WALLET: Wallet,
  COD: Banknote,
};

const REDIRECT_DELAY_MS = 3500;

export function CheckoutView() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const hasPrefilledRef = useRef(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      shippingName: "",
      shippingAddress: "",
      shippingCity: "",
      shippingPostalCode: "",
      paymentMethod: "CARD",
    },
  });

  const selectedMethod = watch("paymentMethod");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login?next=/checkout");
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!user || hasPrefilledRef.current) return;
    hasPrefilledRef.current = true;
    reset({
      shippingName: user.name ?? "",
      shippingAddress: user.shippingAddress ?? "",
      shippingCity: "",
      shippingPostalCode: "",
      paymentMethod: "CARD",
    });
  }, [user, reset]);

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
          : "Unable to load your cart for checkout."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    void loadCart();
  }, [authLoading, isAuthenticated, loadCart]);

  useEffect(() => {
    if (!confirmedOrder) return;
    const timer = window.setTimeout(() => {
      router.push("/orders");
    }, REDIRECT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [confirmedOrder, router]);

  async function onSubmit(values: CheckoutFormValues) {
    setSubmitError(null);
    try {
      const order = await api.post<Order>("/orders/checkout", values);
      setConfirmedOrder(order);
    } catch (err) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : "Could not complete checkout. Please try again."
      );
    }
  }

  if (authLoading || !isAuthenticated || (isLoading && !cart && !confirmedOrder)) {
    return <CheckoutSkeleton />;
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <Card>
          <CardHeader className="items-center text-center">
            <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-forest)] bg-[var(--accent-forest-soft)] text-[var(--accent-forest)]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <Badge variant="success">Order Confirmed</Badge>
            <CardTitle className="mt-2 text-2xl">
              Thank you, {confirmedOrder.shippingName}
            </CardTitle>
            <CardDescription className="max-w-md">
              Your order has been recorded and stock has been deducted.
              Redirecting to your orders page shortly.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
              <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-[var(--ink-secondary)]">
                    Payment Reference
                  </dt>
                  <dd className="mt-1 font-mono text-base font-semibold text-[var(--ink-primary)]">
                    {confirmedOrder.paymentRef}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-[var(--ink-secondary)]">
                    Order ID
                  </dt>
                  <dd className="mt-1 font-mono text-base font-medium text-[var(--ink-primary)]">
                    #{shortId(confirmedOrder.id)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-[var(--ink-secondary)]">
                    Payment Method
                  </dt>
                  <dd className="mt-1 text-[var(--ink-primary)]">
                    {paymentMethodLabel(confirmedOrder.paymentMethod)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-[var(--ink-secondary)]">
                    Total Charged (Sandbox)
                  </dt>
                  <dd className="mt-1 font-mono font-semibold tabular-nums text-[var(--ink-primary)]">
                    {formatPrice(confirmedOrder.totalAmount)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-md border border-[var(--border-hairline)] p-4 text-sm">
              <p className="text-xs uppercase tracking-wide text-[var(--ink-secondary)]">
                Shipping Destination
              </p>
              <p className="mt-1 font-medium text-[var(--ink-primary)]">
                {confirmedOrder.shippingName}
              </p>
              <p className="text-[var(--ink-secondary)]">
                {confirmedOrder.shippingAddress}, {confirmedOrder.shippingCity}{" "}
                {confirmedOrder.shippingPostalCode}
              </p>
            </div>
          </CardContent>

          <CardFooter className="flex-wrap justify-between gap-3">
            <p role="status" className="text-xs text-[var(--ink-secondary)]">
              Redirecting to <span className="font-mono">/orders</span>…
            </p>
            <Link
              href="/orders"
              className={`${primaryLinkButtonClass} h-10 px-5`}
            >
              View Orders Now
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
            <CardTitle>Unable to start checkout</CardTitle>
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
              href="/cart"
              className={`${outlineLinkButtonClass} h-10 px-4`}
            >
              Back to Cart
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  const items = cart?.items ?? [];
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <Card>
          <CardHeader className="items-center">
            <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]">
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            </span>
            <CardTitle>Nothing to check out</CardTitle>
            <CardDescription>
              Add at least one item to your cart before proceeding to checkout.
            </CardDescription>
          </CardHeader>
          <CardFooter className="justify-center">
            <Link
              href="/products"
              className={`${primaryLinkButtonClass} h-10 px-5`}
            >
              Browse Catalog
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  const { subtotal, shipping, total } = computeOrderTotals(cart?.subtotal ?? 0);
  const stockConflict = hasStockConflict(items);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
            Checkout
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            Enter shipping details and select a sandbox payment method to place
            your order.
          </p>
        </div>

        <Link
          href="/cart"
          className={`${outlineLinkButtonClass} h-9 px-3.5 text-xs`}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Cart
        </Link>
      </div>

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
            One or more cart items exceed current stock.{" "}
            <Link href="/cart" className="font-semibold underline">
              Return to cart
            </Link>{" "}
            to adjust quantities before placing your order.
          </p>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="rounded-md border border-[var(--accent-danger)] bg-[var(--accent-danger-soft)] px-4 py-3 text-sm text-[var(--accent-danger)]"
        >
          {submitError}
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        <div className="space-y-6 lg:col-span-8">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Shipping Details</CardTitle>
                  <CardDescription>
                    Pre-filled from your account profile when available.
                  </CardDescription>
                </div>
                <Link
                  href="/profile"
                  className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
                >
                  Edit saved address
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="shippingName">Full Name</Label>
                <Input
                  id="shippingName"
                  autoComplete="name"
                  placeholder="Alice Customer"
                  aria-invalid={Boolean(errors.shippingName)}
                  aria-describedby={
                    errors.shippingName ? "shippingName-error" : undefined
                  }
                  {...register("shippingName")}
                />
                {errors.shippingName && (
                  <p
                    id="shippingName-error"
                    className="text-xs text-[var(--accent-danger)]"
                  >
                    {errors.shippingName.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="shippingAddress">Street Address</Label>
                <Input
                  id="shippingAddress"
                  autoComplete="street-address"
                  placeholder="42 University Ave, Apt 3B"
                  aria-invalid={Boolean(errors.shippingAddress)}
                  aria-describedby={
                    errors.shippingAddress ? "shippingAddress-error" : undefined
                  }
                  {...register("shippingAddress")}
                />
                {errors.shippingAddress && (
                  <p
                    id="shippingAddress-error"
                    className="text-xs text-[var(--accent-danger)]"
                  >
                    {errors.shippingAddress.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="shippingCity">City</Label>
                  <Input
                    id="shippingCity"
                    autoComplete="address-level2"
                    placeholder="Dhaka"
                    aria-invalid={Boolean(errors.shippingCity)}
                    aria-describedby={
                      errors.shippingCity ? "shippingCity-error" : undefined
                    }
                    {...register("shippingCity")}
                  />
                  {errors.shippingCity && (
                    <p
                      id="shippingCity-error"
                      className="text-xs text-[var(--accent-danger)]"
                    >
                      {errors.shippingCity.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="shippingPostalCode">Postal Code</Label>
                  <Input
                    id="shippingPostalCode"
                    autoComplete="postal-code"
                    placeholder="1212"
                    aria-invalid={Boolean(errors.shippingPostalCode)}
                    aria-describedby={
                      errors.shippingPostalCode
                        ? "shippingPostalCode-error"
                        : undefined
                    }
                    {...register("shippingPostalCode")}
                  />
                  {errors.shippingPostalCode && (
                    <p
                      id="shippingPostalCode-error"
                      className="text-xs text-[var(--accent-danger)]"
                    >
                      {errors.shippingPostalCode.message}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sandbox Payment Method</CardTitle>
              <CardDescription>
                Simulated checkout — no real payment is processed. Every order
                receives a unique <span className="font-mono">MOCK-*</span>{" "}
                reference.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <fieldset className="space-y-3">
                <legend className="sr-only">Payment method</legend>
                {PAYMENT_METHODS.map((method) => {
                  const Icon = PAYMENT_ICONS[method.value];
                  const active = selectedMethod === method.value;
                  const inputId = `payment-${method.value}`;

                  return (
                    <label
                      key={method.value}
                      htmlFor={inputId}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors duration-150 focus-within:ring-2 focus-within:ring-[var(--accent-primary)] focus-within:ring-offset-2 focus-within:ring-offset-[var(--bg-surface)]",
                        active
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)]"
                      )}
                    >
                      <input
                        id={inputId}
                        type="radio"
                        value={method.value}
                        className="mt-1 h-4 w-4 cursor-pointer accent-[var(--accent-primary)]"
                        {...register("paymentMethod")}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Icon
                            className={cn(
                              "h-4 w-4",
                              active
                                ? "text-[var(--accent-primary)]"
                                : "text-[var(--ink-secondary)]"
                            )}
                            aria-hidden="true"
                          />
                          <span className="text-sm font-semibold text-[var(--ink-primary)]">
                            {method.label}
                          </span>
                          <Badge variant="outline" className="font-mono text-[10px]">
                            {method.value}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                          {method.description}
                        </p>
                      </div>
                    </label>
                  );
                })}
                {errors.paymentMethod && (
                  <p className="text-xs text-[var(--accent-danger)]">
                    {errors.paymentMethod.message}
                  </p>
                )}
              </fieldset>
            </CardContent>
          </Card>
        </div>

        <aside className="lg:col-span-4">
          <Card className="lg:sticky lg:top-24">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
              <CardDescription>
                {cart?.itemCount ?? 0}{" "}
                {(cart?.itemCount ?? 0) === 1 ? "item" : "items"} in order
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="divide-y divide-[var(--border-hairline)]">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                      <Image
                        src={item.product.imageUrl}
                        alt=""
                        fill
                        sizes="64px"
                        unoptimized={!canOptimizeImage(item.product.imageUrl)}
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-xs font-medium text-[var(--ink-primary)]">
                        {item.product.title}
                      </p>
                      <p className="mt-0.5 font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
                        {item.quantity} × {formatPrice(item.product.price)}
                      </p>
                    </div>
                    <p className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--ink-primary)]">
                      {formatPrice(item.quantity * item.product.price)}
                    </p>
                  </li>
                ))}
              </ul>

              <dl className="space-y-2 border-t border-[var(--border-hairline)] pt-4 text-sm">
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

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={isSubmitting || stockConflict}
              >
                {isSubmitting ? (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Lock className="h-4 w-4" aria-hidden="true" />
                )}
                {isSubmitting ? "Placing Order…" : "Place Order"}
              </Button>
            </CardContent>
          </Card>
        </aside>
      </form>
    </div>
  );
}

function CheckoutSkeleton() {
  return (
    <div
      className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading checkout"
    >
      <div className="space-y-2 border-b border-[var(--border-hairline)] pb-6">
        <Skeleton className="h-9 w-36" />
        <Skeleton className="h-4 w-80" />
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
        <div className="lg:col-span-4">
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    </div>
  );
}
