import { test } from "node:test";
import assert from "node:assert/strict";
import { PRODUCTS } from "../public/ab/shared/catalog.js";
import {
  ORDERS_KEY,
  addToCart,
  cartKey,
  createOrder,
  createOrderReference,
  findOrder,
  formatCents,
  isValidOrder,
  loadCart,
  loadOrders,
  parseQuantity,
  priceCart,
  sanitizeCart,
  saveCart,
  saveOrder,
  updateCartQuantity,
  validateSelection,
} from "../public/ab/shared/store.js";

const memory = () => {
  const data = new Map();
  return {
    data,
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
};

test("catalog prices are whole cents and ids are unique", () => {
  for (const product of PRODUCTS) {
    assert.ok(Number.isSafeInteger(product.priceCents), product.id);
  }
  assert.equal(new Set(PRODUCTS.map((p) => p.id)).size, PRODUCTS.length);
});

test("quantity accepts whole numbers 1–10", () => {
  assert.deepEqual(parseQuantity("1"), { ok: true, value: 1 });
  assert.deepEqual(parseQuantity(" 10 "), { ok: true, value: 10 });
});

test("quantity rejects zero, negative, decimal, letters, symbols, blank, and too many", () => {
  const cases = {
    "": /Enter a quantity/,
    0: /at least 1/,
    "-1": /can't be negative/,
    "-2.5": /can't be negative/,
    1.5: /whole number/,
    ".5": /whole number/,
    "2a": /digits 0–9/,
    abc: /digits 0–9/,
    "1e2": /digits 0–9/,
    "+3": /digits 0–9/,
    11: /up to 10/,
  };
  for (const [input, message] of Object.entries(cases)) {
    const result = parseQuantity(input);
    assert.equal(result.ok, false, `input ${JSON.stringify(input)}`);
    assert.match(result.error, message, `input ${JSON.stringify(input)}`);
  }
});

test("selection needs a real product, a listed size, and a valid quantity", () => {
  const bad = validateSelection({
    productId: "nope",
    size: "XXL",
    quantity: "0",
  });
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.product && bad.errors.size && bad.errors.quantity);
  const good = validateSelection({
    productId: "gray-tee",
    size: "M",
    quantity: "2",
  });
  assert.deepEqual(good, {
    ok: true,
    line: { productId: "gray-tee", size: "M", quantity: 2 },
  });
});

test("totals are integer cents from the catalog, without floating-point drift", () => {
  const cart = [
    { productId: "gray-tee", size: "M", quantity: 2 },
    { productId: "white-tee", size: "L", quantity: 1 },
  ];
  const priced = priceCart(cart);
  assert.equal(priced.totalCents, 2 * 2499 + 2800);
  assert.equal(priced.totalCents, 7798);
  assert.equal(formatCents(priced.totalCents), "$77.98");
  assert.equal(priced.itemCount, 3);
  // 0.1 + 0.2 style sums stay exact in cents.
  const many = priceCart([{ productId: "gray-tee", size: "S", quantity: 3 }]);
  assert.equal(many.totalCents, 7497);
});

test("prices stored with a cart line are ignored", () => {
  const tampered = [
    { productId: "navy-tee", size: "S", quantity: 1, priceCents: 1 },
  ];
  assert.equal(priceCart(tampered).totalCents, 3150);
  assert.deepEqual(sanitizeCart(tampered), [
    { productId: "navy-tee", size: "S", quantity: 1 },
  ]);
});

test("sanitizeCart drops unknown products, sizes, and bad quantities, and merges duplicates", () => {
  const cart = sanitizeCart([
    { productId: "white-tee", size: "M", quantity: 2 },
    { productId: "white-tee", size: "M", quantity: 3 },
    { productId: "ghost-tee", size: "M", quantity: 1 },
    { productId: "white-tee", size: "XXL", quantity: 1 },
    { productId: "white-tee", size: "S", quantity: -4 },
    { productId: "white-tee", size: "S", quantity: 1.5 },
    null,
  ]);
  assert.deepEqual(cart, [{ productId: "white-tee", size: "M", quantity: 5 }]);
  assert.deepEqual(sanitizeCart("not a cart"), []);
});

test("adding the same shirt and size merges lines and respects the limit", () => {
  let result = addToCart([], {
    productId: "black-tee",
    size: "L",
    quantity: 6,
  });
  result = addToCart(result.cart, {
    productId: "black-tee",
    size: "L",
    quantity: 3,
  });
  assert.deepEqual(result.cart, [
    { productId: "black-tee", size: "L", quantity: 9 },
  ]);
  const over = addToCart(result.cart, {
    productId: "black-tee",
    size: "L",
    quantity: 2,
  });
  assert.equal(over.ok, false);
  assert.match(over.error, /limit is 10/);
  assert.equal(over.cart[0].quantity, 9);
});

test("updating a cart quantity validates the typed value", () => {
  const cart = [{ productId: "black-tee", size: "L", quantity: 2 }];
  assert.equal(updateCartQuantity(cart, "black-tee", "L", "0").ok, false);
  assert.equal(updateCartQuantity(cart, "black-tee", "L", "x").ok, false);
  assert.equal(
    updateCartQuantity(cart, "black-tee", "L", "4").cart[0].quantity,
    4,
  );
});

test("an empty cart cannot become an order", () => {
  const result = createOrder([], "A");
  assert.equal(result.ok, false);
  assert.match(result.error, /cart is empty/);
});

test("an order records items, sizes, quantities, total, date, and version", () => {
  const now = new Date("2026-12-02T15:00:00.000Z");
  const { ok, order } = createOrder(
    [{ productId: "gray-tee", size: "M", quantity: 2 }],
    "B",
    { now },
  );
  assert.ok(ok);
  assert.match(order.reference, /^DEMO-B-[0-9A-F]{12}$/);
  assert.equal(order.version, "B");
  assert.equal(order.createdAt, now.toISOString());
  assert.equal(order.totalCents, 4998);
  assert.equal(order.demo, true);
  assert.deepEqual(order.items[0], {
    productId: "gray-tee",
    name: "Gray T-shirt",
    size: "M",
    quantity: 2,
    unitPriceCents: 2499,
    lineTotalCents: 4998,
  });
  assert.ok(isValidOrder(order));
});

test("references use randomUUID, fall back to getRandomValues, and avoid duplicates", () => {
  const uuid = { randomUUID: () => "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee" };
  assert.equal(createOrderReference("A", [], uuid), "DEMO-A-AAAAAAAABBBB");
  const values = {
    getRandomValues: (bytes) => bytes.fill(0xab),
  };
  assert.equal(createOrderReference("A", [], values), "DEMO-A-ABABABABABAB");
  let calls = 0;
  const sequence = {
    randomUUID: () =>
      calls++ === 0
        ? "11111111-1111-4111-8111-111111111111"
        : "22222222-2222-4222-8222-222222222222",
  };
  assert.equal(
    createOrderReference("A", ["DEMO-A-111111111111"], sequence),
    "DEMO-A-222222222222",
  );
});

test("a tampered order total is rejected", () => {
  const { order } = createOrder(
    [{ productId: "white-tee", size: "S", quantity: 1 }],
    "A",
  );
  assert.equal(isValidOrder({ ...order, totalCents: 1 }), false);
  assert.equal(isValidOrder({ ...order, reference: "<img>" }), false);
  assert.equal(isValidOrder({ ...order, items: [] }), false);
});

test("orders from both versions are appended, never overwritten, and found after reload", () => {
  const storage = memory();
  const a = createOrder(
    [{ productId: "white-tee", size: "M", quantity: 1 }],
    "A",
  ).order;
  const b = createOrder(
    [{ productId: "navy-tee", size: "XL", quantity: 3 }],
    "B",
  ).order;
  assert.ok(saveOrder(storage, a));
  assert.ok(saveOrder(storage, b));
  const { orders } = loadOrders(storage);
  assert.deepEqual(
    orders.map((order) => order.reference),
    [a.reference, b.reference],
  );
  // A "reload" reads the same stored text again.
  assert.equal(findOrder(storage, a.reference).totalCents, 2800);
  assert.equal(findOrder(storage, b.reference).totalCents, 9450);
  assert.equal(findOrder(storage, "DEMO-A-000000000000"), null);
});

test("unreadable order history is reported and backed up before a new order is saved", () => {
  const storage = memory();
  storage.setItem(ORDERS_KEY, "{broken");
  assert.deepEqual(loadOrders(storage), {
    orders: [],
    skipped: 0,
    unreadable: true,
  });
  const order = createOrder(
    [{ productId: "white-tee", size: "M", quantity: 1 }],
    "A",
  ).order;
  assert.ok(saveOrder(storage, order));
  const backups = [...storage.data.keys()].filter((key) =>
    key.startsWith(`${ORDERS_KEY}-unreadable-`),
  );
  assert.equal(backups.length, 1);
  assert.equal(storage.getItem(backups[0]), "{broken");
  assert.equal(loadOrders(storage).orders.length, 1);
});

test("invalid entries in history are skipped and counted", () => {
  const storage = memory();
  const order = createOrder(
    [{ productId: "white-tee", size: "M", quantity: 1 }],
    "A",
  ).order;
  storage.setItem(ORDERS_KEY, JSON.stringify([order, { reference: "x" }, 5]));
  const result = loadOrders(storage);
  assert.equal(result.orders.length, 1);
  assert.equal(result.skipped, 2);
});

test("each version keeps its own cart key; storage failures don't throw", () => {
  const storage = memory();
  saveCart(storage, "A", [{ productId: "white-tee", size: "M", quantity: 1 }]);
  assert.equal(loadCart(storage, "A").length, 1);
  assert.equal(loadCart(storage, "B").length, 0);
  assert.notEqual(cartKey("A"), cartKey("B"));
  const broken = {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("blocked");
    },
  };
  assert.deepEqual(loadCart(broken, "A"), []);
  assert.equal(saveCart(broken, "A", []), false);
  assert.equal(saveOrder(broken, {}), false);
  assert.equal(loadOrders(broken).unreadable, true);
});
