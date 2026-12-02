// Shared page controller for both store versions.
// Each page declares <body data-version="A|B" data-page="...">. The two
// versions differ in markup, CSS, and navigation; this file, the catalog,
// and store.js are identical for both, so prices and totals always match.

import { MAX_QUANTITY_PER_LINE, PRODUCTS, SIZES } from "./catalog.js";
import {
  addToCart,
  createOrder,
  findOrder,
  findProduct,
  formatCents,
  loadCart,
  loadOrders,
  priceCart,
  removeFromCart,
  saveCart,
  saveOrder,
  updateCartQuantity,
  validateSelection,
} from "./store.js";

const version = document.body.dataset.version;
const page = document.body.dataset.page;
const imageBase = "../shared/img/";

function element(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === false || value === null || value === undefined) continue;
    if (name === "className") node.className = value;
    else if (name === "text") node.textContent = value;
    else node.setAttribute(name, value === true ? "" : String(value));
  }
  node.append(...children.filter(Boolean));
  return node;
}

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

const storage = (() => {
  try {
    const test = "__is117-storage-test";
    window.localStorage.setItem(test, test);
    window.localStorage.removeItem(test);
    return window.localStorage;
  } catch {
    document
      .querySelectorAll("[data-storage-warning]")
      .forEach((node) => (node.hidden = false));
    return memoryStorage();
  }
})();

const getCart = () => loadCart(storage, version);

function setCart(cart) {
  saveCart(storage, version, cart);
  updateBadges();
}

function updateBadges() {
  const priced = priceCart(getCart());
  document.querySelectorAll("[data-cart-count]").forEach((node) => {
    node.textContent = String(priced.itemCount);
  });
  document.querySelectorAll("[data-cart-total]").forEach((node) => {
    node.textContent = formatCents(priced.totalCents);
  });
}

function showError(node, message) {
  node.textContent = message ?? "";
  node.hidden = !message;
}

/* ---------- Product form: one component used by both versions ---------- */

function productForm(product, prefix) {
  const sizeError = element("p", {
    id: `${prefix}-size-error`,
    className: "field-error",
    hidden: true,
  });
  const quantityError = element("p", {
    id: `${prefix}-quantity-error`,
    className: "field-error",
    hidden: true,
  });
  const status = element("p", {
    className: "form-status",
    role: "status",
    "aria-live": "polite",
  });
  const sizeOptions = element(
    "div",
    { className: "size-options" },
    ...SIZES.map((size) =>
      element(
        "label",
        { className: "size-option" },
        element("input", { type: "radio", name: "size", value: size }),
        element("span", { text: size }),
      ),
    ),
  );
  const quantity = element("input", {
    id: `${prefix}-quantity`,
    name: "quantity",
    type: "text",
    inputmode: "numeric",
    autocomplete: "off",
    value: "1",
    "aria-describedby": `${prefix}-quantity-hint ${prefix}-quantity-error`,
  });
  const form = element(
    "form",
    {
      className: "product-form",
      novalidate: true,
      "aria-label": `Add ${product.name} to cart`,
    },
    element(
      "fieldset",
      { className: "size-field", "aria-describedby": `${prefix}-size-error` },
      element("legend", { text: "Size" }),
      sizeOptions,
      sizeError,
    ),
    element(
      "div",
      { className: "quantity-field" },
      element("label", { for: `${prefix}-quantity`, text: "Quantity" }),
      quantity,
      element("p", {
        id: `${prefix}-quantity-hint`,
        className: "field-hint",
        text: `Whole number from 1 to ${MAX_QUANTITY_PER_LINE}.`,
      }),
      quantityError,
    ),
    element("button", {
      className: "button add-button",
      type: "submit",
      text: "Add to cart",
    }),
    status,
  );

  const radios = () => [...form.querySelectorAll('input[name="size"]')];
  const clearErrors = () => {
    showError(sizeError);
    showError(quantityError);
    radios().forEach((radio) => radio.removeAttribute("aria-invalid"));
    quantity.removeAttribute("aria-invalid");
  };

  form.addEventListener("change", (event) => {
    if (event.target.name === "size") {
      showError(sizeError);
      radios().forEach((radio) => radio.removeAttribute("aria-invalid"));
    }
  });
  form.addEventListener("input", (event) => {
    if (event.target === quantity) {
      showError(quantityError);
      quantity.removeAttribute("aria-invalid");
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors();
    status.textContent = "";
    const size = form.querySelector('input[name="size"]:checked')?.value;
    const result = validateSelection({
      productId: product.id,
      size,
      quantity: quantity.value,
    });
    if (!result.ok) {
      if (result.errors.size) {
        showError(sizeError, result.errors.size);
        radios().forEach((radio) => radio.setAttribute("aria-invalid", "true"));
      }
      if (result.errors.quantity) {
        showError(quantityError, result.errors.quantity);
        quantity.setAttribute("aria-invalid", "true");
      }
      (result.errors.size ? radios()[0] : quantity).focus();
      return;
    }
    const added = addToCart(getCart(), result.line);
    if (!added.ok) {
      showError(quantityError, added.error);
      quantity.setAttribute("aria-invalid", "true");
      quantity.focus();
      return;
    }
    setCart(added.cart);
    const priced = priceCart(added.cart);
    status.textContent = `Added ${result.line.quantity} × ${product.name}, size ${size}. Cart: ${priced.itemCount} ${priced.itemCount === 1 ? "item" : "items"}, ${formatCents(priced.totalCents)}.`;
    document.dispatchEvent(new CustomEvent("cart:added"));
  });
  return form;
}

/* ---------- Shop grid ---------- */

function productImage(product, className) {
  return element("img", {
    className,
    src: `${imageBase}${product.image}`,
    alt: product.alt,
    width: 640,
    height: 660,
  });
}

function renderGrid(container) {
  const mode = container.dataset.cardMode;
  const cards = PRODUCTS.map((product, index) => {
    const price = element("p", {
      className: "product-price",
      text: formatCents(product.priceCents),
    });
    if (mode === "link") {
      return element(
        "li",
        { className: "product-card" },
        element(
          "a",
          {
            className: "product-link",
            href: `product.html?id=${encodeURIComponent(product.id)}`,
          },
          productImage(product, "product-image"),
          element("h2", { className: "product-name", text: product.name }),
        ),
        element("p", {
          className: "product-color",
          text: `Color: ${product.color}`,
        }),
        price,
      );
    }
    return element(
      "li",
      { className: "product-card" },
      element(
        "div",
        { className: "product-media" },
        element("span", {
          className: "product-number",
          text: String(index + 1).padStart(2, "0"),
          "aria-hidden": "true",
        }),
        productImage(product, "product-image"),
      ),
      element(
        "div",
        { className: "product-body" },
        element("h2", { className: "product-name", text: product.name }),
        price,
        productForm(product, `card-${product.id}`),
      ),
    );
  });
  container.replaceChildren(
    element("ul", { className: "product-grid" }, ...cards),
  );
}

/* ---------- Product detail (Version A) ---------- */

function renderProduct(container) {
  const id = new URLSearchParams(location.search).get("id");
  const product = findProduct(id);
  if (!product) {
    document.title = `Shirt not found · ${document.title}`;
    container.replaceChildren(
      element("h1", { text: "Shirt not found" }),
      element("p", {
        role: "alert",
        text: "That shirt isn't in this store. Choose one from the shop.",
      }),
      element("a", {
        className: "button",
        href: "index.html",
        text: "Back to the shop",
      }),
    );
    return;
  }
  document.title = `${product.name} · ${document.title}`;
  container.replaceChildren(
    element(
      "div",
      { className: "detail-media" },
      productImage(product, "detail-image"),
    ),
    element(
      "div",
      { className: "detail-body" },
      element("h1", { className: "detail-name", text: product.name }),
      element("p", {
        className: "detail-price",
        text: formatCents(product.priceCents),
      }),
      element("p", {
        className: "detail-description",
        text: product.description,
      }),
      element(
        "dl",
        { className: "detail-facts" },
        element("dt", { text: "Color" }),
        element("dd", { text: product.color }),
        element("dt", { text: "Sizes" }),
        element("dd", { text: SIZES.join(", ") }),
        element("dt", { text: "Price" }),
        element("dd", {
          text: `${formatCents(product.priceCents)} (fictional demo price)`,
        }),
      ),
      productForm(product, "detail"),
    ),
  );
}

/* ---------- Cart (Version A page, Version B drawer) ---------- */

function renderCart(container, focusId) {
  const priced = priceCart(getCart());
  const status = document.querySelector("[data-cart-status]");
  if (priced.lines.length === 0) {
    container.replaceChildren(
      element("p", { className: "cart-empty", text: "Your cart is empty." }),
      element("a", {
        className: "button button-secondary",
        href: "index.html#products",
        text: "Browse T-shirts",
      }),
    );
    return;
  }
  const lines = priced.lines.map((line) => {
    const id = `cart-${line.productId}-${line.size}`;
    const error = element("p", {
      id: `${id}-error`,
      className: "field-error",
      hidden: true,
    });
    const input = element("input", {
      id: `${id}-quantity`,
      type: "text",
      inputmode: "numeric",
      autocomplete: "off",
      value: String(line.quantity),
      "aria-describedby": `${id}-error`,
    });
    const form = element(
      "form",
      { className: "cart-line-form", novalidate: true },
      element(
        "label",
        { for: `${id}-quantity` },
        "Qty",
        element("span", {
          className: "visually-hidden",
          text: ` for ${line.name}, size ${line.size}`,
        }),
      ),
      input,
      element("button", {
        className: "text-button",
        type: "submit",
        text: "Update",
        "aria-label": `Update quantity for ${line.name}, size ${line.size}`,
      }),
    );
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const result = updateCartQuantity(
        getCart(),
        line.productId,
        line.size,
        input.value,
      );
      if (!result.ok) {
        showError(error, result.error);
        input.setAttribute("aria-invalid", "true");
        input.focus();
        return;
      }
      setCart(result.cart);
      if (status)
        status.textContent = `Updated ${line.name}, size ${line.size}.`;
      renderCart(container, `${id}-quantity`);
    });
    const remove = element("button", {
      className: "text-button",
      type: "button",
      text: "Remove",
      "aria-label": `Remove ${line.name}, size ${line.size}`,
    });
    remove.addEventListener("click", () => {
      setCart(removeFromCart(getCart(), line.productId, line.size));
      if (status)
        status.textContent = `Removed ${line.name}, size ${line.size}.`;
      renderCart(container, "cart-heading");
    });
    return element(
      "li",
      { className: "cart-line" },
      element(
        "div",
        { className: "cart-line-info" },
        element("p", { className: "cart-line-name", text: line.name }),
        element("p", {
          className: "cart-line-meta",
          text: `Size ${line.size} · ${formatCents(line.unitPriceCents)} each`,
        }),
      ),
      form,
      element("p", {
        className: "cart-line-total",
        text: formatCents(line.lineTotalCents),
      }),
      remove,
      error,
    );
  });
  container.replaceChildren(
    element("ul", { className: "cart-lines" }, ...lines),
    element(
      "dl",
      { className: "cart-summary" },
      element("dt", { text: "Items" }),
      element("dd", { text: String(priced.itemCount) }),
      element("dt", { text: "Total" }),
      element("dd", {
        className: "cart-total",
        text: formatCents(priced.totalCents),
      }),
    ),
    element("a", {
      className: "button checkout-link",
      href: "checkout.html",
      text: "Go to demo checkout",
    }),
  );
  if (focusId) document.getElementById(focusId)?.focus();
}

/* ---------- Checkout ---------- */

function orderLines(items) {
  return element(
    "ul",
    { className: "order-lines" },
    ...items.map((item) =>
      element(
        "li",
        {},
        element("span", {
          text: `${item.quantity} × ${item.name}, size ${item.size} (${formatCents(item.unitPriceCents)} each)`,
        }),
        element("span", {
          className: "order-line-total",
          text: formatCents(item.lineTotalCents),
        }),
      ),
    ),
  );
}

function renderCheckout(container) {
  const priced = priceCart(getCart());
  const error = element("p", {
    className: "checkout-error field-error",
    role: "alert",
    hidden: true,
  });
  if (priced.lines.length === 0) {
    showError(error, "Your cart is empty. Add a shirt before checking out.");
    container.replaceChildren(
      error,
      element("a", {
        className: "button",
        href: "index.html#products",
        text: "Browse T-shirts",
      }),
    );
    return;
  }
  const place = element("button", {
    className: "button place-order",
    type: "button",
    text: "Place demo order",
  });
  place.addEventListener("click", () => {
    place.disabled = true;
    showError(error);
    const existingReferences = loadOrders(storage).orders.map(
      (order) => order.reference,
    );
    const result = createOrder(getCart(), version, { existingReferences });
    if (!result.ok) {
      showError(error, result.error);
      place.disabled = false;
      return;
    }
    if (!saveOrder(storage, result.order)) {
      showError(
        error,
        "This browser didn't let the demo save your order, so no order was placed. Check that site storage is allowed and try again.",
      );
      place.disabled = false;
      return;
    }
    setCart([]);
    location.assign(
      `confirmation.html?ref=${encodeURIComponent(result.order.reference)}`,
    );
  });
  container.replaceChildren(
    element("h2", { className: "section-title", text: "Review your order" }),
    orderLines(priced.lines),
    element(
      "dl",
      { className: "cart-summary" },
      element("dt", { text: "Items" }),
      element("dd", { text: String(priced.itemCount) }),
      element("dt", { text: "Total" }),
      element("dd", {
        className: "checkout-total",
        text: formatCents(priced.totalCents),
      }),
    ),
    element("p", {
      className: "checkout-note",
      text: "No payment, address, or personal details are needed. Placing the order saves it in this browser only.",
    }),
    place,
    error,
  );
}

/* ---------- Confirmation ---------- */

function renderConfirmation(container) {
  const reference = new URLSearchParams(location.search).get("ref") ?? "";
  const order = reference ? findOrder(storage, reference) : null;
  if (!order) {
    container.replaceChildren(
      element("h1", { tabindex: "-1", text: "Demo order not found" }),
      element("p", {
        role: "alert",
        text: reference
          ? "This browser has no saved demo order with that reference. Orders are saved only in the browser that placed them."
          : "No order reference was given.",
      }),
      element("a", {
        className: "button",
        href: "orders.html",
        text: "View order history",
      }),
    );
    return;
  }
  container.replaceChildren(
    element("h1", { tabindex: "-1", text: "Demo order placed" }),
    element(
      "dl",
      { className: "confirmation-facts" },
      element("dt", { text: "Order reference" }),
      element("dd", { className: "order-reference", text: order.reference }),
      element("dt", { text: "Total" }),
      element("dd", {
        className: "order-total",
        text: formatCents(order.totalCents),
      }),
      element("dt", { text: "Placed" }),
      element("dd", { text: new Date(order.createdAt).toLocaleString() }),
      element("dt", { text: "Store version" }),
      element("dd", { text: `Version ${order.version}` }),
    ),
    orderLines(order.items),
    element("p", {
      className: "checkout-note",
      text: "This is a demonstration. Nothing was charged or shipped. Reloading this page shows the same saved order; it does not create a new one.",
    }),
    element(
      "p",
      { className: "button-row" },
      element("a", {
        className: "button",
        href: "orders.html",
        text: "View order history",
      }),
      element("a", {
        className: "button button-secondary",
        href: "index.html",
        text: "Keep shopping",
      }),
    ),
  );
}

/* ---------- Order history ---------- */

function renderHistory(container) {
  const { orders, skipped, unreadable } = loadOrders(storage);
  const notes = [];
  if (unreadable) {
    notes.push(
      element("p", {
        className: "field-error",
        role: "alert",
        text: "Saved order history in this browser couldn't be read, so it isn't shown.",
      }),
    );
  } else if (skipped) {
    notes.push(
      element("p", {
        className: "field-error",
        text: `${skipped} saved ${skipped === 1 ? "entry" : "entries"} couldn't be read and ${skipped === 1 ? "is" : "are"} not shown.`,
      }),
    );
  }
  if (orders.length === 0) {
    container.replaceChildren(
      ...notes,
      element("p", {
        className: "cart-empty",
        text: "No demo orders in this browser yet.",
      }),
      element("a", {
        className: "button",
        href: "index.html#products",
        text: "Browse T-shirts",
      }),
    );
    return;
  }
  const sorted = [...orders].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
  container.replaceChildren(
    ...notes,
    element("p", {
      className: "history-count",
      text: `${orders.length} demo ${orders.length === 1 ? "order" : "orders"} saved in this browser (both store versions).`,
    }),
    element(
      "ol",
      { className: "history-list" },
      ...sorted.map((order) =>
        element(
          "li",
          { className: "history-item" },
          element(
            "p",
            { className: "history-reference" },
            element("a", {
              href: `confirmation.html?ref=${encodeURIComponent(order.reference)}`,
              text: order.reference,
            }),
          ),
          element(
            "dl",
            { className: "history-facts" },
            element("dt", { text: "Total" }),
            element("dd", {
              className: "history-total",
              text: formatCents(order.totalCents),
            }),
            element("dt", { text: "Placed" }),
            element("dd", { text: new Date(order.createdAt).toLocaleString() }),
            element("dt", { text: "Version" }),
            element("dd", { text: order.version }),
            element("dt", { text: "Items" }),
            element("dd", {
              text: order.items
                .map((item) => `${item.quantity} × ${item.name} (${item.size})`)
                .join("; "),
            }),
          ),
        ),
      ),
    ),
  );
}

/* ---------- Version B cart drawer ---------- */

function setUpDrawer() {
  const drawer = document.querySelector("[data-cart-drawer]");
  if (!drawer) return;
  const cart = drawer.querySelector("[data-cart]");
  document.querySelectorAll("[data-open-cart]").forEach((button) => {
    button.addEventListener("click", () => {
      renderCart(cart);
      drawer.showModal();
    });
  });
  drawer
    .querySelector("[data-close-cart]")
    ?.addEventListener("click", () => drawer.close());
  drawer.addEventListener("click", (event) => {
    if (event.target === drawer) drawer.close();
  });
}

/* ---------- Start ---------- */

const pages = {
  shop: () => renderGrid(document.querySelector("[data-product-grid]")),
  product: () => renderProduct(document.querySelector("[data-product-detail]")),
  cart: () => renderCart(document.querySelector("[data-cart]")),
  checkout: () => renderCheckout(document.querySelector("[data-checkout]")),
  confirmation: () =>
    renderConfirmation(document.querySelector("[data-confirmation]")),
  orders: () => renderHistory(document.querySelector("[data-order-history]")),
};

pages[page]?.();
setUpDrawer();
updateBadges();
window.addEventListener("storage", updateBadges);
