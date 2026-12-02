// Shared cart, pricing, validation, and demo-order logic.
// No DOM access here, so the same functions run in both store versions
// and in Node unit tests. Money is always handled as integer cents.

import { CURRENCY, MAX_QUANTITY_PER_LINE, PRODUCTS, SIZES } from "./catalog.js";

export const ORDERS_KEY = "is117-ab-orders";
export const VERSIONS = Object.freeze(["A", "B"]);
export const cartKey = (version) => `is117-ab-cart-${version.toLowerCase()}`;

const isWholeCents = (value) => Number.isSafeInteger(value) && value >= 0;
const isQuantity = (value) =>
  Number.isSafeInteger(value) && value >= 1 && value <= MAX_QUANTITY_PER_LINE;

export function findProduct(id) {
  return PRODUCTS.find((product) => product.id === id) ?? null;
}

export function formatCents(cents) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: CURRENCY,
  }).format(cents / 100);
}

/** Turn whatever the shopper typed into a quantity, or a helpful error. */
export function parseQuantity(raw) {
  const text = String(raw ?? "").trim();
  if (text === "") {
    return { ok: false, error: "Enter a quantity, for example 1." };
  }
  if (/^-\s*\d+(\.\d+)?$/.test(text)) {
    return {
      ok: false,
      error: "Quantity can't be negative. Enter 1 or more.",
    };
  }
  if (/^\d*[.,]\d+$/.test(text)) {
    return {
      ok: false,
      error:
        "Quantity must be a whole number, like 1 or 2. Decimals aren't allowed.",
    };
  }
  if (!/^\d+$/.test(text)) {
    return {
      ok: false,
      error:
        "Quantity can only contain the digits 0–9. Remove letters or symbols.",
    };
  }
  const value = Number(text);
  if (value === 0) {
    return { ok: false, error: "Quantity must be at least 1." };
  }
  if (value > MAX_QUANTITY_PER_LINE) {
    return {
      ok: false,
      error: `This demo allows up to ${MAX_QUANTITY_PER_LINE} of one shirt and size.`,
    };
  }
  return { ok: true, value };
}

/** Validate a product, size, and typed quantity before adding to the cart. */
export function validateSelection({ productId, size, quantity }) {
  const errors = {};
  if (!findProduct(productId)) {
    errors.product = "Choose a shirt from the store.";
  }
  if (!SIZES.includes(size)) {
    errors.size = "Choose a size: S, M, L, or XL.";
  }
  const parsed = parseQuantity(quantity);
  if (!parsed.ok) errors.quantity = parsed.error;
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, line: { productId, size, quantity: parsed.value } };
}

/** Keep only well-formed cart lines and merge duplicates. */
export function sanitizeCart(value) {
  if (!Array.isArray(value)) return [];
  const cart = [];
  for (const line of value) {
    if (
      !line ||
      !findProduct(line.productId) ||
      !SIZES.includes(line.size) ||
      !isQuantity(line.quantity)
    ) {
      continue;
    }
    const existing = cart.find(
      (item) => item.productId === line.productId && item.size === line.size,
    );
    if (existing) {
      existing.quantity = Math.min(
        existing.quantity + line.quantity,
        MAX_QUANTITY_PER_LINE,
      );
    } else {
      cart.push({
        productId: line.productId,
        size: line.size,
        quantity: line.quantity,
      });
    }
  }
  return cart;
}

export function addToCart(cart, line) {
  const next = sanitizeCart(cart);
  const existing = next.find(
    (item) => item.productId === line.productId && item.size === line.size,
  );
  const combined = (existing?.quantity ?? 0) + line.quantity;
  if (combined > MAX_QUANTITY_PER_LINE) {
    return {
      ok: false,
      cart: next,
      error: `Your cart already has ${existing.quantity} of this shirt in size ${line.size}. The demo limit is ${MAX_QUANTITY_PER_LINE}.`,
    };
  }
  if (existing) existing.quantity = combined;
  else next.push({ ...line });
  return { ok: true, cart: next };
}

export function updateCartQuantity(cart, productId, size, raw) {
  const parsed = parseQuantity(raw);
  if (!parsed.ok)
    return { ok: false, cart: sanitizeCart(cart), error: parsed.error };
  return {
    ok: true,
    cart: sanitizeCart(cart).map((item) =>
      item.productId === productId && item.size === size
        ? { ...item, quantity: parsed.value }
        : item,
    ),
  };
}

export function removeFromCart(cart, productId, size) {
  return sanitizeCart(cart).filter(
    (item) => !(item.productId === productId && item.size === size),
  );
}

/** Price a cart from the shared catalog. Never uses prices from the page. */
export function priceCart(cart) {
  const lines = sanitizeCart(cart).map((item) => {
    const product = findProduct(item.productId);
    return {
      productId: product.id,
      name: product.name,
      size: item.size,
      quantity: item.quantity,
      unitPriceCents: product.priceCents,
      lineTotalCents: product.priceCents * item.quantity,
    };
  });
  return {
    lines,
    itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
    totalCents: lines.reduce((sum, line) => sum + line.lineTotalCents, 0),
  };
}

function randomHex(cryptoObject) {
  if (typeof cryptoObject?.randomUUID === "function") {
    return cryptoObject.randomUUID().replaceAll("-", "");
  }
  if (typeof cryptoObject?.getRandomValues === "function") {
    const bytes = cryptoObject.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
      "",
    );
  }
  // Last resort for very old browsers. Demo use only; not a secure ID.
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`.padEnd(
    32,
    "0",
  );
}

/** A readable demo reference such as DEMO-A-3F9C2A7B1D04. */
export function createOrderReference(
  version,
  existingReferences = [],
  cryptoObject = globalThis.crypto,
) {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const reference = `DEMO-${version}-${randomHex(cryptoObject)
      .slice(0, 12)
      .toUpperCase()}`;
    if (!existingReferences.includes(reference)) return reference;
  }
  throw new Error("Could not create a unique demo order reference.");
}

export function createOrder(
  cart,
  version,
  { now = new Date(), existingReferences = [], cryptoObject } = {},
) {
  if (!VERSIONS.includes(version)) {
    return { ok: false, error: "Unknown store version." };
  }
  const priced = priceCart(cart);
  if (priced.lines.length === 0) {
    return {
      ok: false,
      error: "Your cart is empty. Add a shirt before checking out.",
    };
  }
  return {
    ok: true,
    order: {
      schema: 1,
      demo: true,
      reference: createOrderReference(
        version,
        existingReferences,
        cryptoObject,
      ),
      version,
      createdAt: now.toISOString(),
      currency: CURRENCY,
      items: priced.lines,
      itemCount: priced.itemCount,
      totalCents: priced.totalCents,
    },
  };
}

/** Check a stored order's shape and that its total matches its lines. */
export function isValidOrder(order) {
  if (!order || typeof order !== "object") return false;
  if (
    typeof order.reference !== "string" ||
    !/^DEMO-[AB]-[0-9A-F]{12}$/.test(order.reference)
  ) {
    return false;
  }
  if (!VERSIONS.includes(order.version)) return false;
  if (Number.isNaN(Date.parse(order.createdAt))) return false;
  if (!Array.isArray(order.items) || order.items.length === 0) return false;
  let total = 0;
  for (const item of order.items) {
    if (
      !item ||
      typeof item.name !== "string" ||
      !SIZES.includes(item.size) ||
      !isQuantity(item.quantity) ||
      !isWholeCents(item.unitPriceCents) ||
      item.lineTotalCents !== item.unitPriceCents * item.quantity
    ) {
      return false;
    }
    total += item.lineTotalCents;
  }
  return isWholeCents(order.totalCents) && order.totalCents === total;
}

/** Read the order list. Invalid entries are skipped, never "repaired". */
export function parseOrders(raw) {
  if (raw === null || raw === undefined) {
    return { orders: [], skipped: 0, unreadable: false };
  }
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    return { orders: [], skipped: 0, unreadable: true };
  }
  if (!Array.isArray(value))
    return { orders: [], skipped: 0, unreadable: true };
  const orders = value.filter(isValidOrder);
  return { orders, skipped: value.length - orders.length, unreadable: false };
}

export function loadCart(storage, version) {
  try {
    return sanitizeCart(JSON.parse(storage.getItem(cartKey(version))));
  } catch {
    return [];
  }
}

export function saveCart(storage, version, cart) {
  try {
    storage.setItem(cartKey(version), JSON.stringify(sanitizeCart(cart)));
    return true;
  } catch {
    return false;
  }
}

export function loadOrders(storage) {
  try {
    return parseOrders(storage.getItem(ORDERS_KEY));
  } catch {
    return { orders: [], skipped: 0, unreadable: true };
  }
}

/**
 * Append an order to the shared history without overwriting earlier orders.
 * If the stored history is unreadable, it is copied to a backup key first.
 */
export function saveOrder(storage, order) {
  try {
    const raw = storage.getItem(ORDERS_KEY);
    let list = [];
    if (raw !== null) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) list = parsed;
        else throw new Error("not a list");
      } catch {
        storage.setItem(`${ORDERS_KEY}-unreadable-${Date.now()}`, raw);
      }
    }
    list.push(order);
    storage.setItem(ORDERS_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export function findOrder(storage, reference) {
  return (
    loadOrders(storage).orders.find((order) => order.reference === reference) ??
    null
  );
}
