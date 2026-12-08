---
title: Build A/B
---

# Build A/B

[Home](index.md) · [Store Plan](plan.md) · **Build A/B** · [Research](research.md) · [Improve](improve.md)

**On this page:** [Purpose](#purpose) · [Live versions](#live-versions) · [Shared code](#shared-code-and-product-data) · [Differences](#differences-between-version-a-and-version-b) · [Checkout and storage](#checkout-and-localstorage) · [Test results](#test-results) · [Order verification](#demo-order-verification) · [Classmate feedback](#classmate-ab-feedback) · [Final choice](#final-version-choice) · [GitHub](#github-issues-commits-and-revisions) · [AI assistance](#ai-assistance-and-verification)

## Purpose

The [Store Plan](plan.md) compared two design directions on paper: a Minimal Store and a Streetwear Store. This stage builds both as working stores so they can be tested with real shoppers instead of guessed at.

Both versions sell the same four shirts at the same prices and use the same cart, validation, and checkout code. Only the visual design and the shopping path differ. That way, a difference in how classmates use them points to the design, not to different products or prices.

Both stores are demonstrations. They take no payments, ship nothing, and ask for no personal information.

## Live versions

| Version               | Link                                                                                                                 |
| --------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Version A: Minimal    | [typical728.github.io/is117-brand-studio-avyay/ab/a/](https://typical728.github.io/is117-brand-studio-avyay/ab/a/)   |
| Version B: Streetwear | [typical728.github.io/is117-brand-studio-avyay/ab/b/](https://typical728.github.io/is117-brand-studio-avyay/ab/b/)   |
| Side-by-side chooser  | [typical728.github.io/is117-brand-studio-avyay/ab/](https://typical728.github.io/is117-brand-studio-avyay/ab/)       |
| Original storefront   | [typical728.github.io/is117-brand-studio-avyay/](https://typical728.github.io/is117-brand-studio-avyay/) (unchanged) |
| Repository            | [github.com/Typical728/is117-brand-studio-avyay](https://github.com/Typical728/is117-brand-studio-avyay)             |

**Live status:** both versions, the chooser, the original storefront, and these docs were checked on the published site on 2 December 2026 after [PR #2](https://github.com/Typical728/is117-brand-studio-avyay/pull/2) was merged. See [Live check](#live-check).

## Shared code and product data

Everything that decides _what_ is sold and _how much it costs_ lives in one shared folder, `public/ab/shared/`, and both versions load it unchanged.

| File                                                                                                         | What it does                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`catalog.js`](https://github.com/Typical728/is117-brand-studio-avyay/blob/main/public/ab/shared/catalog.js) | The four products, sizes (S, M, L, XL), prices in integer cents, image file, and alt text. The only place prices are written down.                                                                      |
| [`store.js`](https://github.com/Typical728/is117-brand-studio-avyay/blob/main/public/ab/shared/store.js)     | Quantity and size validation, cart merging, pricing in cents, order creation, order reference, and safe reading and writing of `localStorage`. It has no page code, so Node unit tests run it directly. |
| [`app.js`](https://github.com/Typical728/is117-brand-studio-avyay/blob/main/public/ab/shared/app.js)         | Builds the product cards, product form, cart, checkout, confirmation, and order history on whichever page loads it. Each page says which version it is with `data-version="A"` or `"B"`.                |
| `img/*.svg`                                                                                                  | One shirt illustration per color, used by both versions.                                                                                                                                                |

**Products and prices** (fictional demo prices):

| Product       | Price  | Price in cents |
| ------------- | ------ | -------------- |
| White T-shirt | $28.00 | 2800           |
| Black T-shirt | $28.00 | 2800           |
| Gray T-shirt  | $24.99 | 2499           |
| Navy T-shirt  | $31.50 | 3150           |

The shirts are illustrations. The store doesn't list fabric, fit, or care details because none have been supplied; each product description says so.

The product form (size choice, quantity box, error messages, Add to cart button) is one shared component. Version A shows it on a product page; Version B shows it on every card in the lineup. This is the "reusable component" idea from the [Plan's React notes](plan.md#react-documentary-components-and-state), done in plain JavaScript.

## Differences between Version A and Version B

| Area              | Version A: Minimal                                                             | Version B: Streetwear                                                                       |
| ----------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Colors            | Off-white, light gray, near-black                                              | Black background with yellow, orange, cyan, and lime                                        |
| Type              | System sans-serif, sentence case                                               | Heavy display type, uppercase headings                                                      |
| Home page         | Short headline, then a calm grid of large shirt images with name and price     | Large "Plain tees. Loud store." hero with a diagonal stripe, then numbered color tiles      |
| Choosing a shirt  | Click a shirt to open its **product page**, then choose size and quantity      | Choose size and quantity **right on the card** in the lineup (no product page)              |
| Cart              | Separate **Cart page** linked from the header (shows count and total)          | **Slide-out bag** that opens over the page; on phones, a fixed "View bag" bar at the bottom |
| Steps to checkout | Shop → Product → Cart → Checkout → Confirmation                                | Lineup → Bag → Checkout → Confirmation                                                      |
| Shared            | Same products, prices, validation, totals, checkout, order format, and history |                                                                                             |

## Checkout and localStorage

**Demonstration only.** Every page has a banner saying it's a demo store with no real payments, and the checkout page repeats it. The checkout form has **no input fields at all**: no name, email, address, or payment details. Because nothing is asked for, no fake customer information was needed.

**How an order is made**

1. The cart stores only `productId`, `size`, and `quantity`. It never stores a price.
2. At checkout, `priceCart()` looks up each price in `catalog.js` and multiplies in **integer cents** (`2499 × 2 = 4998`). Dollars appear only when the number is formatted for display.
3. Selecting **Place demo order** reads the cart again, builds the order, and creates a reference like `DEMO-A-3F9C2A7B1D04`: `DEMO`, the version letter, and 12 hex characters from `crypto.randomUUID()`. If a browser lacks `randomUUID`, it falls back to `crypto.getRandomValues()`. If the reference already exists in this browser, it picks another.
4. The order is **appended** to the list stored under the `localStorage` key `is117-ab-orders`. Both versions use this same key and add to the list, so an order from one version never replaces an order from the other.
5. The cart is cleared and the browser goes to `confirmation.html?ref=<reference>`.

**Order record:** reference, version (`A` or `B`), date and time (`createdAt`), each item's product, name, size, quantity, unit price, and line total, the item count, and the total in cents.

**Confirmation and history only read.** The confirmation page looks up the reference from the address bar. Reloading it shows the same reference and total, and it never creates a new order. The Order history page lists every saved order from both versions, newest first.

**Bad or missing data**

| Situation                                                          | What happens                                                                                                                                          |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reference not in this browser                                      | "Demo order not found" with a link to order history                                                                                                   |
| Stored history isn't valid JSON                                    | History says it couldn't be read. The next order copies the unreadable text to a backup key before starting a new list, so nothing is silently erased |
| One stored order is malformed or its total doesn't match its lines | That entry is skipped and counted ("1 saved entry couldn't be read")                                                                                  |
| Cart in storage was edited to add a fake price                     | The price is ignored; the total comes from `catalog.js`                                                                                               |
| Browser blocks storage                                             | A warning appears; the cart works for the current page only, and checkout refuses to place an order it can't save                                     |

Stored values are always shown with `textContent`, so edited storage can't insert HTML into the page.

**Limits:** `localStorage` belongs to one browser on one device. Another browser, a private window, or clearing site data won't show these orders. It isn't encrypted or secure, and nothing is sent to me as the store owner. A real store would need a server, a database, and a payment processor.

**Changes from the Plan:** the Plan described one saved order under `is117-demo-order`. This stage needed order _history_, so orders are a list under `is117-ab-orders`. The Plan also listed Bootstrap for layout. I didn't add it: the existing project already had its own CSS and lint rules, and CSS grid and flexbox covered the responsive layouts without a third-party download.

### Invalid entries

| Entry                                 | Message shown                                                           | Added to cart? |
| ------------------------------------- | ----------------------------------------------------------------------- | -------------- |
| No size chosen                        | Choose a size: S, M, L, or XL.                                          | No             |
| Quantity `0`                          | Quantity must be at least 1.                                            | No             |
| Quantity `-2`                         | Quantity can't be negative. Enter 1 or more.                            | No             |
| Quantity `1.5`                        | Quantity must be a whole number, like 1 or 2. Decimals aren't allowed.  | No             |
| Quantity `2a` or `#!`                 | Quantity can only contain the digits 0–9. Remove letters or symbols.    | No             |
| Quantity left blank                   | Enter a quantity, for example 1.                                        | No             |
| Quantity `11`, or a cart line over 10 | This demo allows up to 10 of one shirt and size.                        | No             |
| Checkout with an empty cart           | Your cart is empty. Add a shirt before checking out. (No order button.) | No order made  |

The same rules apply when a quantity is changed in the cart or bag.

## Test results

### Automated tests (local)

Run on 2 December 2026 on macOS, in Chromium through Playwright, against the local preview server (`npm run check` steps).

| Suite                                        | Result                                                                              |
| -------------------------------------------- | ----------------------------------------------------------------------------------- |
| Formatting, ESLint, html-validate, Stylelint | Pass                                                                                |
| Unit and server tests (`npm test`)           | 24 passed, 0 failed (17 new tests for `store.js`)                                   |
| Browser tests (`npx playwright test`)        | 61 passed, 0 failed (51 new A/B tests; the 10 original storefront tests still pass) |

The 51 A/B browser tests are in [`tests/browser/ab.spec.js`](https://github.com/Typical728/is117-brand-studio-avyay/blob/main/tests/browser/ab.spec.js). They include automated accessibility checks (axe, WCAG 2.1 AA rules) on every A/B page, with and without saved data, plus broken-link and broken-image checks.

| Test                       | Version A | Version B | How it was checked                                                                                                       |
| -------------------------- | --------- | --------- | ------------------------------------------------------------------------------------------------------------------------ |
| Product selection          | Pass      | Pass      | Opened the Gray and White shirts (A: product page; B: lineup card)                                                       |
| Size selection             | Pass      | Pass      | Chose M and L; sizes recorded correctly in cart and saved order                                                          |
| Quantity validation        | Pass      | Pass      | `0`, `-2`, `1.5`, `2a`, `#!`, blank, `11` each showed its message and left the cart at 0                                 |
| Correct cart total         | Pass      | Pass      | 2 × Gray ($24.99) + 1 × White ($28.00) = **$77.98**; changing Gray to 3 gave $102.97, back to 2 gave $77.98              |
| Invalid entry handling     | Pass      | Pass      | Missing size, invalid cart update, empty-cart checkout, edited storage prices, missing and broken saved orders           |
| Demo checkout              | Pass      | Pass      | Order placed with no input fields; confirmation showed `DEMO-A-…` or `DEMO-B-…` and $77.98                               |
| Order history after reload | Pass      | Pass      | Reloaded confirmation and history; same reference and total; one saved order with version, date, items                   |
| Mobile layout              | Pass\*    | Pass\*    | 375 × 812 viewport: no sideways scrolling on any A/B page; Version B checkout done using the bottom bag bar              |
| Keyboard navigation        | Pass\*    | Pass\*    | Keyboard-only purchase in A (Tab, Shift+Tab, Enter, arrows); in B, add from card, open bag with Enter, close with Escape |

\* Automated in a desktop browser. **Not yet tested:** a real phone, and a person doing a full keyboard-only walk-through. These still need to be done by hand (see [Remaining manual checks](#remaining-manual-checks)).

Another check confirmed that an order placed in A and then one in B both appear in the history of both versions.

### Live check

Checked on 2 December 2026 against the published site, after the **Check and publish** workflow deployed [PR #2](https://github.com/Typical728/is117-brand-studio-avyay/pull/2) (checks, Pages status, and publish all succeeded).

- **Every file loads:** all 11 A/B pages, both stylesheets, the 3 shared scripts, and the 4 shirt images returned HTTP 200. So did the original storefront, style guide, studio page, and all three docs pages. The live `catalog.js` is byte-for-byte the same as the repository copy, so both versions use the same prices.
- **Scripted live run (Playwright, Chromium): 47 passed, 0 failed.** It included:
  - every A/B page at desktop width with no JavaScript errors, no failed requests, no broken images, and no axe (WCAG 2.1 AA) violations
  - every A/B page in a phone profile (iPhone 13, 375 px wide) with no sideways scrolling
  - in both versions: missing size, quantity `0`, `-1`, `1.5`, and `abc` rejected with their messages; empty-cart checkout blocked; correct cart total; a checkout with no input fields; confirmation and history unchanged after reload
  - both orders kept in one shared history
  - in Version A, Tab and Enter from the top of the page open a product

| Test                       | Version A (live) | Version B (live)    |
| -------------------------- | ---------------- | ------------------- |
| Product selection          | Pass             | Pass                |
| Size selection             | Pass             | Pass                |
| Quantity validation        | Pass             | Pass                |
| Correct cart total         | Pass             | Pass                |
| Invalid entry handling     | Pass             | Pass                |
| Demo checkout              | Pass             | Pass                |
| Order history after reload | Pass             | Pass                |
| Mobile layout              | Pass\*           | Pass\*              |
| Keyboard navigation        | Pass\*           | Not tested live\*\* |

\* Phone-sized browser emulation, not a real phone. \*\* Version B's keyboard flow passed in the local automated tests but was not repeated on the live site.

### Remaining manual checks

- [ ] **Real phone:** open both versions on a phone, buy one shirt, reload the confirmation, and open order history.
- [ ] **Keyboard by a person:** in both versions, use only Tab, Shift+Tab, Enter, Space, and arrow keys to buy a shirt. Note any place where the focus outline is hard to see.
- [ ] **Classmate test:** see below.

## Demo order verification

Each order below was placed on the **live** site with no customer information (the checkout has no fields to fill), then reloaded. Order history was then opened and reloaded.

| Version | How it was placed                               | Items                                       | Reference             | Total  | Same after reload? | In order history after reload?        |
| ------- | ----------------------------------------------- | ------------------------------------------- | --------------------- | ------ | ------------------ | ------------------------------------- |
| A       | Scripted browser run (Playwright)               | 2 × Gray T-shirt (M), 1 × White T-shirt (L) | `DEMO-A-192F981F7D0A` | $77.98 | Yes                | Yes                                   |
| B       | Scripted browser run (Playwright)               | 2 × Gray T-shirt (M), 1 × White T-shirt (L) | `DEMO-B-AB48FE80E352` | $77.98 | Yes                | Yes                                   |
| B       | Clicked through by Claude in the in-app browser | 3 × Black T-shirt (L)                       | `DEMO-B-695F82B6424C` | $84.00 | Yes                | Yes, including in Version A's history |

Expected totals: 2 × $24.99 + $28.00 = $77.98, and 3 × $28.00 = $84.00. In the scripted run, the saved data held exactly two orders (`A … 7798` and `B … 7798` cents), so the B order did not overwrite the A order.

These orders exist only in the browsers that placed them. Opening the links on another computer will show "Demo order not found", as designed.

## Classmate A/B feedback

**No classmate test has happened yet.** Fill this in only with a real session.

**How to run it:** give the classmate the two links and one task: _"Buy one Gray T-shirt, size M, quantity 2, in both versions."_ Don't help or point. Alternate which version they try first between classmates. Note where they pause, backtrack, or ask a question.

| Field                               | Entry |
| ----------------------------------- | ----- |
| Classmate name or GitHub username   |       |
| Date of testing                     |       |
| Shirt, size, and quantity tested    |       |
| Version tried first                 |       |
| Where they hesitated in Version A   |       |
| Where they hesitated in Version B   |       |
| Problems they encountered           |       |
| Which version they preferred        |       |
| Order references they got (A and B) |       |

## Final version choice

**Version A (Minimal)**, the design the Store Plan selected. The reasons, the evidence, and what still needs a classmate test are on the [Improve](improve.md#final-version-choice) page. Final testing from 8 December 2026 is also there.

Things to weigh: the Plan's hypothesis was that Version A's simplicity, readability, and trust fit the target shopper. Version B has fewer steps to checkout (no product page, bag on the same page), which could make it faster. The classmate test should show whether those extra steps in A actually slowed anyone down, and whether B's louder design made prices or sizes harder to find.

## GitHub issues, commits, and revisions

**Issues:** none have been opened for this stage. When a classmate or reviewer reports a problem, open an issue and record:

| Issue | Summary | Decision (implement / investigate / defer / decline) | Reason | Commit or PR | Verification | Reviewer retried? |
| ----- | ------- | ---------------------------------------------------- | ------ | ------------ | ------------ | ----------------- |
|       |         |                                                      |        |              |              |                   |

Accepted fixes should mention the issue number in the commit message or pull request (for example `Fix bag total rounding (#3)`). Leave an issue open until the reviewer has retried the change and confirmed it.

**Commits and pull requests**

| Change                                   | Link                                                                                      |
| ---------------------------------------- | ----------------------------------------------------------------------------------------- |
| Store Plan documentation                 | [PR #1](https://github.com/Typical728/is117-brand-studio-avyay/pull/1)                    |
| Build A/B: both store versions and tests | [PR #2](https://github.com/Typical728/is117-brand-studio-avyay/pull/2) (commit `1c95fa4`) |

**Revisions during the build**

- The browser test helper first clicked the size letter, but the invisible radio button sits on top of it, so the test timed out. A real click hits the radio and works. I changed the test to select the radio directly.
- A screenshot showed Version A's product image blank: it was set to lazy-load and hadn't loaded when the page finished. With only four small images, lazy loading was removed.
- Stylelint flagged two CSS selectors in the wrong order; the total's styling was moved to its own class.

## AI assistance and verification

**Claude Code (Anthropic)** wrote the code, tests, and this page in this stage, working in my repository at my request: the shared catalog and store logic, both store versions, the unit and browser tests, and the Pages deployment check. The Plan stage lists the AI tools used there.

**What was verified and how**

- Claude also merged the pull request, ran the live checks, and placed the live demo orders listed above, with my sign-in in the in-app browser.

- Every result marked Pass above comes from a test that actually ran. The numbers (24 unit and server tests, 61 browser tests) are from the run on 2 December 2026.
- Results marked "Not yet tested" have not been done by anyone.
- No classmate feedback, issues, or reviewer approvals have been made up. Those sections are empty on purpose.

**My responsibility:** I review the code and wording, test both versions myself, run the classmate test, and make the final launch decision.
