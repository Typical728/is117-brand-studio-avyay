import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Version-specific steps; every assertion after them is shared.
const versions = {
  A: {
    base: "/ab/a/",
    async openProduct(page, name) {
      await page.goto("/ab/a/");
      await page.getByRole("link", { name }).click();
      await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
      return page.getByRole("form", { name: `Add ${name} to cart` });
    },
    cartCount: (page) => page.locator(".cart-count"),
    async openCart(page) {
      await page.getByRole("link", { name: /^Cart/ }).click();
      await expect(page).toHaveURL(/cart\.html$/);
    },
  },
  B: {
    base: "/ab/b/",
    async openProduct(page, name) {
      if (
        !page.url().includes("/ab/b/index.html") &&
        !page.url().endsWith("/ab/b/")
      ) {
        await page.goto("/ab/b/");
      }
      return page.getByRole("form", { name: `Add ${name} to cart` });
    },
    cartCount: (page) => page.locator(".bag-count"),
    async openCart(page) {
      await page.locator(".bag-button").click();
      await expect(
        page.getByRole("dialog", { name: "Your bag" }),
      ).toBeVisible();
    },
  },
};

async function add(form, size, quantity) {
  if (size) await form.getByRole("radio", { name: size, exact: true }).check();
  await form.getByLabel("Quantity").fill(quantity);
  await form.getByRole("button", { name: "Add to cart" }).click();
}

for (const [name, v] of Object.entries(versions)) {
  test.describe(`Version ${name}`, () => {
    test("invalid entries show helpful errors and never reach the cart", async ({
      page,
    }) => {
      const form = await v.openProduct(page, "Gray T-shirt");
      const quantityError = form.locator('[id$="-quantity-error"]');
      const sizeError = form.locator('[id$="-size-error"]');

      await add(form, null, "1");
      await expect(sizeError).toHaveText("Choose a size: S, M, L, or XL.");
      await expect(v.cartCount(page)).toHaveText("0");

      const cases = [
        ["0", "Quantity must be at least 1."],
        ["-2", "Quantity can't be negative. Enter 1 or more."],
        [
          "1.5",
          "Quantity must be a whole number, like 1 or 2. Decimals aren't allowed.",
        ],
        [
          "2a",
          "Quantity can only contain the digits 0–9. Remove letters or symbols.",
        ],
        [
          "#!",
          "Quantity can only contain the digits 0–9. Remove letters or symbols.",
        ],
        ["", "Enter a quantity, for example 1."],
        ["11", "This demo allows up to 10 of one shirt and size."],
      ];
      for (const [typed, message] of cases) {
        await add(form, "M", typed);
        await expect(
          quantityError,
          `typed ${JSON.stringify(typed)}`,
        ).toHaveText(message);
        await expect(form.getByLabel("Quantity")).toHaveAttribute(
          "aria-invalid",
          "true",
        );
        await expect(v.cartCount(page)).toHaveText("0");
      }
      expect(
        await page.evaluate(
          (key) => localStorage.getItem(key),
          `is117-ab-cart-${name.toLowerCase()}`,
        ),
      ).toBeNull();
    });

    test("empty cart cannot check out", async ({ page }) => {
      await page.goto(`${v.base}checkout.html`);
      await expect(page.getByRole("alert")).toHaveText(
        "Your cart is empty. Add a shirt before checking out.",
      );
      await expect(
        page.getByRole("button", { name: "Place demo order" }),
      ).toHaveCount(0);
      expect(
        await page.evaluate(() => localStorage.getItem("is117-ab-orders")),
      ).toBeNull();
    });

    test("browse, choose size and quantity, see the correct total, check out, and find the same order after reload", async ({
      page,
    }) => {
      const gray = await v.openProduct(page, "Gray T-shirt");
      await add(gray, "M", "2");
      await expect(gray.getByRole("status")).toContainText(
        "Added 2 × Gray T-shirt, size M",
      );
      await expect(v.cartCount(page)).toHaveText("2");

      const white = await v.openProduct(page, "White T-shirt");
      await add(white, "L", "1");
      await expect(v.cartCount(page)).toHaveText("3");

      await v.openCart(page);
      // 2 × $24.99 + 1 × $28.00 = $77.98, computed in cents.
      await expect(page.locator(".cart-total")).toHaveText("$77.98");

      // Update a quantity, reject a bad one, then put it back.
      const qty = page.getByLabel("Qty for Gray T-shirt, size M");
      await qty.fill("0");
      await page
        .getByRole("button", {
          name: "Update quantity for Gray T-shirt, size M",
        })
        .click();
      await expect(page.locator("#cart-gray-tee-M-error")).toHaveText(
        "Quantity must be at least 1.",
      );
      await expect(page.locator(".cart-total")).toHaveText("$77.98");
      await qty.fill("3");
      await page
        .getByRole("button", {
          name: "Update quantity for Gray T-shirt, size M",
        })
        .click();
      await expect(page.locator(".cart-total")).toHaveText("$102.97");
      await page.getByLabel("Qty for Gray T-shirt, size M").fill("2");
      await page
        .getByRole("button", {
          name: "Update quantity for Gray T-shirt, size M",
        })
        .click();
      await expect(page.locator(".cart-total")).toHaveText("$77.98");

      await page.getByRole("link", { name: "Go to demo checkout" }).click();
      await expect(page.getByText("No payment is taken")).toBeVisible();
      await expect(page.locator(".checkout-total")).toHaveText("$77.98");
      await expect(page.locator("input")).toHaveCount(0); // no personal or payment fields
      await page.getByRole("button", { name: "Place demo order" }).click();

      await expect(page).toHaveURL(/confirmation\.html\?ref=DEMO-/);
      const reference = await page.locator(".order-reference").textContent();
      expect(reference).toMatch(new RegExp(`^DEMO-${name}-[0-9A-F]{12}$`));
      await expect(page.locator(".order-total")).toHaveText("$77.98");
      await expect(v.cartCount(page)).toHaveText("0");

      await page.reload();
      await expect(page.locator(".order-reference")).toHaveText(reference);
      await expect(page.locator(".order-total")).toHaveText("$77.98");

      await page.getByRole("link", { name: "View order history" }).click();
      await page.reload();
      const entry = page
        .locator(".history-item")
        .filter({ hasText: reference });
      await expect(entry).toHaveCount(1);
      await expect(entry.locator(".history-total")).toHaveText("$77.98");

      const stored = await page.evaluate(() =>
        JSON.parse(localStorage.getItem("is117-ab-orders")),
      );
      expect(stored).toHaveLength(1);
      expect(stored[0]).toMatchObject({
        reference,
        version: name,
        totalCents: 7798,
        items: [
          {
            productId: "gray-tee",
            size: "M",
            quantity: 2,
            unitPriceCents: 2499,
          },
          {
            productId: "white-tee",
            size: "L",
            quantity: 1,
            unitPriceCents: 2800,
          },
        ],
      });
      expect(Date.parse(stored[0].createdAt)).not.toBeNaN();
    });

    test("prices edited in storage are ignored; totals come from the shared catalog", async ({
      page,
    }) => {
      await page.goto(v.base);
      await page.evaluate((key) => {
        localStorage.setItem(
          key,
          JSON.stringify([
            { productId: "navy-tee", size: "S", quantity: 2, priceCents: 1 },
          ]),
        );
      }, `is117-ab-cart-${name.toLowerCase()}`);
      await page.goto(`${v.base}checkout.html`);
      await expect(page.locator(".checkout-total")).toHaveText("$63.00");
    });

    test("missing or broken saved orders are handled without crashing", async ({
      page,
    }) => {
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(
        `${v.base}confirmation.html?ref=DEMO-${name}-000000000000`,
      );
      await expect(
        page.getByRole("heading", { name: "Demo order not found" }),
      ).toBeVisible();
      await page.evaluate(() =>
        localStorage.setItem("is117-ab-orders", "{broken"),
      );
      await page.goto(`${v.base}orders.html`);
      await expect(page.getByRole("alert")).toContainText("couldn't be read");
      expect(errors).toEqual([]);
    });
  });
}

test("orders from Version A and Version B share history without overwriting each other", async ({
  page,
}) => {
  const refs = [];
  for (const [name, v] of Object.entries(versions)) {
    const form = await v.openProduct(page, "Black T-shirt");
    await add(form, "S", "1");
    await page.goto(`${v.base}checkout.html`);
    await page.getByRole("button", { name: "Place demo order" }).click();
    await expect(page.locator(".order-reference")).toHaveText(
      new RegExp(`^DEMO-${name}-`),
    );
    refs.push(await page.locator(".order-reference").textContent());
  }
  for (const base of ["/ab/a/", "/ab/b/"]) {
    await page.goto(`${base}orders.html`);
    await expect(page.locator(".history-item")).toHaveCount(2);
    for (const ref of refs)
      await expect(page.getByRole("link", { name: ref })).toBeVisible();
  }
});

test("Version A keyboard only: Tab to a shirt, choose size and quantity, add, and reach the cart", async ({
  page,
}) => {
  await page.goto("/ab/a/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  for (let i = 0; i < 25; i += 1) {
    await page.keyboard.press("Tab");
    if (
      await page
        .getByRole("link", { name: "White T-shirt" })
        .evaluate((el) => el === document.activeElement)
    )
      break;
  }
  await expect(page.getByRole("link", { name: "White T-shirt" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/product\.html\?id=white-tee/);
  await page.locator('input[name="size"][value="S"]').focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('input[name="size"][value="M"]')).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Quantity")).toBeFocused();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("2");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Add to cart" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".cart-count")).toHaveText("2");
  await page.getByRole("link", { name: /^Cart/ }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".cart-total")).toHaveText("$56.00");
  await page.getByRole("link", { name: "Go to demo checkout" }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Place demo order" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".order-total")).toHaveText("$56.00");
});

test("Version B keyboard only: add from the lineup, open the bag, and close it with Escape", async ({
  page,
}) => {
  await page.goto("/ab/b/");
  const form = page.getByRole("form", { name: "Add Navy T-shirt to cart" });
  await form.locator('input[name="size"][value="S"]').focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(form.locator('input[name="size"][value="L"]')).toBeChecked();
  await page.keyboard.press("Tab");
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("3");
  await page.keyboard.press("Tab");
  await expect(form.getByRole("button", { name: "Add to cart" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".bag-count")).toHaveText("3");
  await page.locator(".bag-button").focus();
  await page.keyboard.press("Enter");
  const bag = page.getByRole("dialog", { name: "Your bag" });
  await expect(bag).toBeVisible();
  await expect(bag.locator(".cart-total")).toHaveText("$94.50");
  await page.keyboard.press("Escape");
  await expect(bag).toBeHidden();
  await expect(page.locator(".bag-button")).toBeFocused();
});

test("Version B on a phone: the bottom bag bar opens the bag and checkout works", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/ab/b/");
  const form = page.getByRole("form", { name: "Add White T-shirt to cart" });
  await add(form, "XL", "1");
  await expect(page.locator(".site-header .bag-button")).toBeHidden();
  await page.getByRole("button", { name: /View bag/ }).click();
  await page.getByRole("link", { name: "Go to demo checkout" }).click();
  await page.getByRole("button", { name: "Place demo order" }).click();
  await expect(page.locator(".order-total")).toHaveText("$28.00");
});

const routes = [
  "/ab/",
  "/ab/a/",
  "/ab/a/product.html?id=white-tee",
  "/ab/a/product.html?id=missing",
  "/ab/a/cart.html",
  "/ab/a/checkout.html",
  "/ab/a/confirmation.html",
  "/ab/a/orders.html",
  "/ab/b/",
  "/ab/b/checkout.html",
  "/ab/b/confirmation.html",
  "/ab/b/orders.html",
];

async function seed(page) {
  // Put something in both carts and one saved order so pages render full content.
  await page.goto("/ab/");
  await page.evaluate(() => {
    const cart = JSON.stringify([
      { productId: "white-tee", size: "M", quantity: 1 },
      { productId: "gray-tee", size: "L", quantity: 2 },
    ]);
    localStorage.setItem("is117-ab-cart-a", cart);
    localStorage.setItem("is117-ab-cart-b", cart);
    localStorage.setItem(
      "is117-ab-orders",
      JSON.stringify([
        {
          schema: 1,
          demo: true,
          reference: "DEMO-A-0123456789AB",
          version: "A",
          createdAt: "2026-12-02T15:00:00.000Z",
          currency: "USD",
          items: [
            {
              productId: "white-tee",
              name: "White T-shirt",
              size: "M",
              quantity: 1,
              unitPriceCents: 2800,
              lineTotalCents: 2800,
            },
          ],
          itemCount: 1,
          totalCents: 2800,
        },
      ]),
    );
  });
}

for (const route of routes) {
  for (const empty of [false, true]) {
    test(`A/B page integrity and automated accessibility: ${route}${empty ? " (empty storage)" : ""}`, async ({
      page,
    }) => {
      const failures = [];
      page.on("pageerror", (error) => failures.push(error.message));
      page.on("response", (response) => {
        if (
          response.url().startsWith("http://127.0.0.1:5174") &&
          response.status() >= 400
        ) {
          failures.push(`${response.status()} ${response.url()}`);
        }
      });
      if (!empty) await seed(page);
      const target =
        route.endsWith("confirmation.html") && !empty
          ? `${route}?ref=DEMO-A-0123456789AB`
          : route;
      await page.goto(target);
      await expect(page.getByRole("main")).toBeVisible();
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      const brokenImages = await page
        .locator("img")
        .evaluateAll((images) =>
          images
            .filter((image) => !image.complete || image.naturalWidth === 0)
            .map((image) => image.src),
        );
      expect(brokenImages).toEqual([]);
      const links = await page
        .locator("a[href]")
        .evaluateAll((anchors) =>
          anchors.map((anchor) => anchor.getAttribute("href")),
        );
      for (const href of links) {
        if (href.startsWith("#")) {
          expect(
            await page.locator(`[id="${href.slice(1)}"]`).count(),
            href,
          ).toBeGreaterThan(0);
        } else if (!/^(https?:|mailto:)/.test(href)) {
          const response = await page.request.get(
            new URL(href, page.url()).href,
          );
          expect(response.ok(), href).toBeTruthy();
        }
      }
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(results.violations).toEqual([]);
      expect(failures).toEqual([]);
    });
  }

  test(`A/B narrow screen without horizontal overflow: ${route}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await seed(page);
    await page.goto(route);
    await expect(page.getByRole("main")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBeTruthy();
  });
}

test("Version B bag drawer passes automated accessibility checks when open", async ({
  page,
}) => {
  await seed(page);
  await page.goto("/ab/b/");
  await page.locator(".bag-button").click();
  await expect(page.getByRole("dialog", { name: "Your bag" })).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
