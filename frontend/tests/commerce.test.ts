import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  checkoutSchema,
  computeOrderTotals,
  hasStockConflict,
  orderStepIndex,
  paymentMethodLabel,
} from "../src/lib/commerce";
import type { CartItem } from "../src/types/api";

function makeCartItem(quantity: number, stock: number): CartItem {
  return {
    id: `item-${quantity}-${stock}`,
    userId: "user-1",
    productId: "prod-1",
    quantity,
    product: {
      id: "prod-1",
      title: "Studio Headphones",
      slug: "studio-headphones",
      description: "Clean acoustic reference headphones.",
      price: 199.99,
      category: "Audio",
      imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
      stock,
      rating: 4.7,
      reviewCount: 12,
      sellerId: "seller-1",
      createdAt: "2026-12-01T00:00:00.000Z",
    },
  };
}

describe("Commerce helpers & checkout schema", () => {
  it("validates checkout shipping details and payment method", () => {
    const valid = checkoutSchema.safeParse({
      shippingName: "Alice Customer",
      shippingAddress: "42 University Ave, Apt 3B",
      shippingCity: "Dhaka",
      shippingPostalCode: "1212",
      paymentMethod: "CARD",
    });
    assert.equal(valid.success, true);

    assert.equal(
      checkoutSchema.safeParse({
        shippingName: "A",
        shippingAddress: "123 St",
        shippingCity: "Dhaka",
        shippingPostalCode: "1212",
        paymentMethod: "CARD",
      }).success,
      false
    );

    assert.equal(
      checkoutSchema.safeParse({
        shippingName: "Alice Customer",
        shippingAddress: "42 University Ave",
        shippingCity: "Dhaka",
        shippingPostalCode: "12",
        paymentMethod: "MOCK_WALLET",
      }).success,
      false
    );

    assert.equal(
      checkoutSchema.safeParse({
        shippingName: "Alice Customer",
        shippingAddress: "42 University Ave",
        shippingCity: "Dhaka",
        shippingPostalCode: "1212",
        paymentMethod: "CRYPTO",
      }).success,
      false
    );
  });

  it("maps order statuses to 0-based progression steps", () => {
    assert.equal(orderStepIndex("PENDING"), 0);
    assert.equal(orderStepIndex("CONFIRMED"), 1);
    assert.equal(orderStepIndex("SHIPPED"), 2);
    assert.equal(orderStepIndex("DELIVERED"), 3);
  });

  it("computes totals matching backend subtotal and detects stock conflicts", () => {
    assert.deepEqual(computeOrderTotals(249.5), {
      subtotal: 249.5,
      shipping: 0,
      total: 249.5,
    });
    assert.equal(hasStockConflict([makeCartItem(2, 5)]), false);
    assert.equal(hasStockConflict([makeCartItem(3, 2)]), true);
  });

  it("formats sandbox payment method labels", () => {
    assert.equal(paymentMethodLabel("CARD"), "Sandbox Card");
    assert.equal(paymentMethodLabel("MOCK_WALLET"), "Mock Wallet");
    assert.equal(paymentMethodLabel("COD"), "Cash on Delivery");
  });
});
