---
title: T-Shirt Store Plan
---

# T-Shirt Store Plan

[Home](index.md) · **Store Plan** · [Build A/B](build-ab.md) · [Research](research.md) · [Improve](improve.md)

**Course:** IS117 · **Repository:** [Typical728/is117-brand-studio-avyay](https://github.com/Typical728/is117-brand-studio-avyay) · **Status:** Planning document. Nothing in the checkout, confirmation, or persistence sections has been implemented yet.

**On this page:** [Shopper and brand](#target-shopper-and-brand) · [Design comparison](#design-comparison) · [Persuasion](#honest-persuasion) · [Tools](#tools) · [User stories](#user-stories-and-acceptance-checks) · [Demo checkout](#demo-checkout-plan) · [React](#react-documentary-components-and-state) · [Accessibility and privacy](#accessibility-and-privacy-testing) · [Analytics](#analytics-measurement-plan) · [AI assistance](#ai-assistance) · [Peer feedback](#peer-feedback-log) · [Open items](#open-items-before-submission)

### How to read status labels

| Label           | Meaning                                                     |
| --------------- | ----------------------------------------------------------- |
| **Proposed**    | My current plan or hypothesis. Not validated.               |
| **Planned**     | A test or feature I intend to do. Not done yet.             |
| **Completed**   | Done, with a date and the actual result written next to it. |
| **Not decided** | A decision I still need to make.                            |

---

## Target shopper and brand

### Where this project stands today

The store starts from the IS117 Brand Studio template. Its current storefront (`public/index.html`) shows one plain white T-shirt with a fictional demo price of $28, a size choice of S, M, L, or XL, and a temporary demo bag that resets when the page reloads.

In [`SPEC.md`](https://github.com/Typical728/is117-brand-studio-avyay/blob/main/SPEC.md), every Brand Studio decision is still marked **Not chosen yet**. That includes the persona cards, brand name, archetype, voice traits, logo, and visual direction. This plan does not fill those in for me. The audience and promise below are my **proposals**, not research findings.

### Proposed target shopper

| Item                                  | Proposal                                                                                                     |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Who                                   | College students and young adults                                                                            |
| What they want                        | Affordable, comfortable T-shirts they can wear every day                                                     |
| Likely concerns                       | Getting the right size, knowing the full price up front, knowing what the shirt is made of                   |
| What the page should help them decide | Which shirt and size to pick, and what it will cost                                                          |
| Evidence                              | **Assumption.** I have not interviewed or surveyed shoppers. This should be treated as a hypothesis to test. |

### Proposed brand promise

> Stylish, comfortable T-shirts at reasonable prices, with simple shopping and clear product information.

Every part of this promise has to be backed up by the actual site. "Clear product information" means I can only list facts I can support. "Comfortable" and "stylish" are opinions, so the page should show real images and accurate details and let shoppers judge for themselves.

**Not decided:** brand name, brand archetype, three voice traits, and logo. These go in `SPEC.md` once I choose them.

---

## Design comparison

I compared two directions for the same store and the same product.

| Feature      | Design A: Minimal Store                     | Design B: Streetwear Store                    |
| ------------ | ------------------------------------------- | --------------------------------------------- |
| Colors       | Neutral (white, off-white, gray, black)     | Bold, high-contrast, saturated                |
| Navigation   | Simple, few links                           | More sections, more visual elements           |
| Product view | Large product images with space around them | Large graphics, product shares space with art |
| Typography   | Clean, readable sans-serif                  | Expressive display type                       |
| Layout       | Predictable grid                            | More expressive, less predictable layouts     |
| Checkout     | Short and easy to find                      | Can be hidden by visual effects               |
| Branding     | Calm, plain                                 | Trend-focused                                 |

### Decision: Design A (Minimal Store)

I chose **Design A** because it fits the proposed shopper and the brand promise:

1. **Simplicity.** A shopper looking for an everyday shirt needs to see the shirt, pick a size, and check the price. Fewer elements on the page means fewer distractions from those steps.
2. **Readability.** Neutral colors and clean type make it easier to meet color-contrast requirements and make prices and sizes easier to read on a phone.
3. **Trust.** When the page is plain, the product photo and the facts carry the message. That matches a promise built on clear information instead of hype.

**Trade-off I'm accepting:** a minimal store can look generic. Design B would stand out more and might appeal to shoppers who see clothing as self-expression. If that turns out to matter to my audience, I can bring in some personality through photography and wording without giving up the simple layout.

**Connection to Brand Studio:** the Brand Studio also asks for a modernist vs. postmodernist hero comparison using identical content and real design references. That comparison has **not been done yet** (see [open items](#open-items-before-submission)). Design A lines up most closely with the modernist direction.

---

## Honest persuasion

Both methods below are meant to help a shopper make an informed choice. They do not rely on pressure, made-up popularity, or invented urgency.

### Method 1: Clear pricing, sizing, and product descriptions

- **What the shopper sees:** the price on every product card, the selected size and quantity in the cart, and a cart total that updates as items change. Size names (S, M, L, XL) are shown as choices before anything is added.
- **Why it helps:** shoppers know the cost before they commit, and choosing a size is a deliberate step. No surprise charges show up at checkout.
- **Rule:** I will not post size measurements or fit claims until I have real measurements for the actual shirts. Until then, the page should say that size details are not available.

### Method 2: Real product images and accurate material information

- **What the shopper sees:** photos of the actual shirts, and material or care information only if it comes from the real product.
- **Why it helps:** shoppers can judge style and quality themselves instead of relying on my description.
- **Rule:** the current storefront uses an SVG illustration (`public/assets/white-shirt.svg`), which does not show real fabric. Any illustration or sample image will be labeled as one. I will not claim a fabric type, sustainability, or certification I can't verify.

### What I will not use

No invented customer reviews, ratings, or customer counts; no fake discounts, countdown timers, or "only 3 left" messages; no certifications, endorsements, or product claims I can't back up.

---

## Tools

| Tool                       | Why I plan to use it                                                                                                                                                                                                                                                                                                                    |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **HTML**                   | Gives the page its structure and meaning: headings, product lists, forms, buttons, and labels. Good HTML is also the base of accessibility (for example, `<fieldset>` and `<legend>` for size choices).                                                                                                                                 |
| **CSS**                    | Controls the visual design: the neutral palette, typography, spacing, and focus outlines. Shared CSS variables keep the store and style guide consistent.                                                                                                                                                                               |
| **Bootstrap**              | Provides a tested responsive grid and components so product cards can go from one column on a phone to several on a laptop. **Note:** the current template uses its own CSS and has no Bootstrap. Adding it is a proposal; I'll check that it doesn't conflict with the existing styles or the prepared lint checks before adopting it. |
| **JavaScript**             | Handles cart behavior: adding items, changing quantities, calculating totals, and running the demo checkout and confirmation page.                                                                                                                                                                                                      |
| **GitHub**                 | Version control. Each change gets an issue, a branch, a commit that references the issue, and a pull request, so there is a record of what changed and why.                                                                                                                                                                             |
| **GitHub Pages**           | Free static hosting for the store and this documentation. Because it is static, it can't run a server, store a database, or process payments.                                                                                                                                                                                           |
| **Browser `localStorage`** | Keeps the demo order in the shopper's own browser so the confirmation page still shows the same order after a reload. It is for the demonstration only (see [limits](#limits-of-localstorage)).                                                                                                                                         |

---

## User stories and acceptance checks

Every check below is **Planned**. None has been run. When I run one, I'll fill in the date, the browser and device, and what actually happened.

### Story 1: Browse T-shirts

> As a shopper, I want to browse T-shirts so I can find a style I like.

**Note:** the current store has one shirt. Browsing more than one requires adding clearly labeled sample products first.

| Step | Action                               | Expected result                                            |
| ---- | ------------------------------------ | ---------------------------------------------------------- |
| 1    | Open the store home page.            | Every product shows an image, a name, and a price.         |
| 2    | Check each image.                    | Each image has alt text that describes the shirt.          |
| 3    | Resize to phone width (about 375px). | Cards stack into one column. Nothing scrolls sideways.     |
| 4    | Press Tab through the product list.  | Every product link or button gets a visible focus outline. |

**Result:** Not run yet.

### Story 2: Select a size

> As a shopper, I want to select a size so I can order the correct fit.

| Step | Action                                      | Expected result                                                                         |
| ---- | ------------------------------------------- | --------------------------------------------------------------------------------------- |
| 1    | Try adding a shirt without choosing a size. | An error message says to choose a size. The cart count does not change. (Negative case) |
| 2    | Choose M, then add to cart.                 | The cart shows the shirt with size M. (Positive case)                                   |
| 3    | Add the same shirt in size L.               | The cart shows two separate lines, M and L.                                             |
| 4    | Select a size using only the arrow keys.    | Size can be chosen without a mouse.                                                     |

**Result:** Not run yet. (The existing storefront already has a size-required message. Its prepared Playwright test is the template's check, not a test I've written.)

### Story 3: See the cart total

> As a shopper, I want to see my cart total so I understand the cost.

Using the fictional demo price of $28.00 (2800 cents):

| Step | Action                            | Expected result                                                                   |
| ---- | --------------------------------- | --------------------------------------------------------------------------------- |
| 1    | Add one shirt.                    | Total shows **$28.00**.                                                           |
| 2    | Change quantity to 3.             | Total shows **$84.00** (3 × 2800 = 8400 cents).                                   |
| 3    | Remove the item.                  | Total shows **$0.00** and an empty-cart message.                                  |
| 4    | Try a quantity of 0, -1, or text. | Rejected or reset to a valid value. Total never shows `NaN` or a negative amount. |

If I add products at prices like $19.99, I'll also check a sum such as 2 × $19.99 + $28.00 = **$67.98** to confirm there is no floating-point rounding error.

**Result:** Not run yet.

### Story 4: Complete a demo checkout

> As a shopper, I want to complete a demo checkout so I can see an order confirmation.

| Step | Action                               | Expected result                                                                     |
| ---- | ------------------------------------ | ----------------------------------------------------------------------------------- |
| 1    | Add items and open checkout.         | Page clearly says **"Demo checkout. No payment will be taken."**                    |
| 2    | Look at the checkout form.           | There are no fields for card number, address, phone, or other sensitive data.       |
| 3    | Select "Place demo order."           | Confirmation page shows an order reference and the same total that was in the cart. |
| 4    | Try checking out with an empty cart. | Checkout is blocked with a message. No order is created. (Negative case)            |

**Result:** Not run yet.

### Story 5: Reload the confirmation page

> As a returning shopper, I want to reload the confirmation page and see the same order reference and total.

| Step | Action                                                                 | Expected result                                                                                 |
| ---- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 1    | After Story 4, write down the order reference and total.               | —                                                                                               |
| 2    | Reload the confirmation page (F5 or Cmd+R).                            | The **same** reference and total appear. No new reference is created.                           |
| 3    | Close the tab, reopen the confirmation URL in the same browser.        | Same reference and total.                                                                       |
| 4    | In DevTools → Application → Local Storage, check the stored order key. | One saved order object whose reference and total match the page.                                |
| 5    | Delete the key, then reload.                                           | A friendly "No demo order found" message with a link back to the store. No crash, no new order. |
| 6    | Replace the stored value with invalid text (e.g. `{broken`), reload.   | Same friendly message. No JavaScript error in the console.                                      |
| 7    | Open the confirmation URL in a different browser or private window.    | "No demo order found." This confirms the order only exists in the first browser.                |

**Result:** Not run yet.

---

## Demo checkout plan

**This is a design, not code.** I'll write the code after this plan is reviewed.

### Ground rules

- GitHub Pages only serves static files, so the checkout is a **demonstration**. It does not process payments and does not send orders anywhere.
- Every checkout and confirmation screen shows a visible label: **Demo checkout. No payment is taken and no order is placed.**
- The checkout form will not have fields for card numbers, billing or shipping addresses, phone numbers, or any other sensitive details.

### Money as integer cents

All prices are stored and added as **whole numbers of cents** (for example, `2800` for $28.00). JavaScript decimal math can produce results like `0.1 + 0.2 = 0.30000000000000004`, so adding dollar amounts directly can create rounding errors. Integers avoid that. The value is converted to dollars only for display, using `Intl.NumberFormat` with `currency: "USD"`.

```text
lineTotalCents = unitPriceCents × quantity
totalCents     = sum of every lineTotalCents
display        = format(totalCents / 100) → "$84.00"
```

The total is always calculated from the product catalog's prices, not from text shown on the page.

### Planned order object

```json
{
  "version": 1,
  "demo": true,
  "reference": "DEMO-3f2a9c1e-7b4d-4e8a-9c1f-2b6d8e0a4c57",
  "createdAt": "2026-12-01T15:04:05.000Z",
  "items": [
    {
      "productId": "white-tee",
      "name": "White T-shirt",
      "size": "M",
      "quantity": 3,
      "unitPriceCents": 2800,
      "lineTotalCents": 8400
    }
  ],
  "totalCents": 8400
}
```

This is example data showing the shape, not a real order. It will be saved under one `localStorage` key, for example `is117-demo-order`.

### Planned flow

1. **Checkout page:** read the cart. If it is empty, show a message and stop.
2. **Calculate** each line total and the overall total in cents.
3. **Create a reference:** use `crypto.randomUUID()` when the browser supports it, prefixed with `DEMO-`. If not, fall back to a reference built from `crypto.getRandomValues()` and the current time. Either way, the reference is only for the demo. It is not a secure ID.
4. **Save** the order object with `localStorage.setItem(key, JSON.stringify(order))` inside `try/catch`. Saving can fail if storage is disabled or full. If it does, show the order on screen with a note that it couldn't be saved for reload.
5. **Go to the confirmation page** only after the order is created.
6. **Confirmation page:** read the saved order and show its reference and formatted total. This page **never creates an order**. It only reads one. Reloading it shows the same saved order.
7. **Clear the cart** once the order is saved, so going back and checking out again doesn't create a duplicate by accident.

### Handling missing or invalid data

The confirmation page will check the stored data before showing it:

- Key missing → "No demo order found" plus a link back to the store.
- `JSON.parse` fails → same message (caught with `try/catch`).
- Wrong shape → same message. Checks: `reference` is a non-empty string; `items` is a non-empty array; every `quantity` is a positive whole number; every price is a non-negative whole number; `totalCents` equals the sum of the line totals.
- Data from storage is shown with `textContent`, never `innerHTML`, so edited storage can't inject HTML into the page.

In none of these cases does the page crash or make up a new order.

### Limits of localStorage

- **Browser-specific.** The order exists only in the browser and device that created it. A different browser, a private window, or cleared site data won't have it.
- **Not secure.** Anyone using that browser can read or edit it in DevTools. It is not encrypted.
- **Not a database.** Nothing reaches me as the store owner, and nothing is shared between shoppers.

A real store would need a server, a database, and a payment processor. That is outside this project's scope.

---

## React documentary components and state

**Reference:** [How A Small Team of Developers Created React at Facebook | React.js: The Documentary](https://www.youtube.com/watch?v=8pDqJVdNa44) (CultRepo on YouTube).

**Viewing status:** Not confirmed. I'll update this line after I watch it. The notes below explain React ideas in my own project terms and do not summarize the film.

- **Component:** a reusable piece of a website. In this store, a **product card** (image, name, price, size choice, "Add to cart" button) is a good example. It is written once and reused for every shirt.
- **State:** information that changes while someone uses the page, such as the selected size, the quantity, and what's in the cart. When state changes, the parts of the page that depend on it should update to match.
- **Why it matters here:** if every shirt uses the same product-card component, every card has the same layout, labels, and accessibility features. A fix in one place reaches every card. Without components, I would copy HTML for each shirt and risk the copies drifting apart.

**Scope:** I'm not planning to rebuild the store in React. These ideas guide how I organize plain JavaScript, for example one function that builds a product card and one cart object that holds the state.

---

## Accessibility and privacy testing

All tests here are **Planned**. Results get recorded in the tables once I actually run them.

### Keyboard-only navigation test

Unplug or ignore the mouse/trackpad and use only the keyboard.

| Step | Keys                       | Pass when                                                            |
| ---- | -------------------------- | -------------------------------------------------------------------- |
| 1    | **Tab** from the top       | Focus moves through links, size choices, buttons in a logical order. |
| 2    | **Shift+Tab**              | Focus moves backward in the same order.                              |
| 3    | Watch the focused element  | A visible focus outline is always present.                           |
| 4    | **Enter** on links/buttons | Links open; "Add to cart" and "Place demo order" work.               |
| 5    | Arrow keys in size options | Size can be changed (standard radio-button behavior).                |
| 6    | Whole checkout journey     | Browse → size → cart → checkout → confirmation without a mouse.      |
| 7    | Watch for traps            | Focus never gets stuck in one spot.                                  |

| Date | Browser | Result      | Problems found |
| ---- | ------- | ----------- | -------------- |
| —    | —       | Not run yet | —              |

### Mobile test

1. **Browser DevTools:** device toolbar at about 375px, 768px, and full desktop width. Check for sideways scrolling, overlapping text, readable prices, and buttons large enough to tap.
2. **Real phone (when available):** open the published site and complete the full journey from Story 4.

| Date | Device / tool | Width | Result      | Problems found |
| ---- | ------------- | ----- | ----------- | -------------- |
| —    | DevTools      | —     | Not run yet | —              |
| —    | Real phone    | —     | Not run yet | —              |

### Privacy check

| Check                                                                    | Result      |
| ------------------------------------------------------------------------ | ----------- |
| No input fields for card numbers, CVV, bank details, or payment info     | Not run yet |
| No input fields for addresses, phone numbers, birth dates, or ID numbers | Not run yet |
| Stored order (DevTools → Local Storage) contains only demo order data    | Not run yet |
| DevTools → Network shows no order data sent to any server                | Not run yet |
| Checkout and confirmation pages show the "Demo checkout" label           | Not run yet |

**Automated checks:** the repository's `npm run check` runs formatting, linting, and a Playwright browser test with axe accessibility checks. A pass is evidence for what those tests check. It doesn't prove the whole site is accessible, so the manual tests above are still needed.

---

## Analytics measurement plan

**This is a proposal only. No tracking code has been added.**

- **Question:** how often do shoppers start the demo checkout?
- **Event:** `Begin Demo Checkout`, recorded when someone opens the checkout page or selects the checkout button with items in the cart.
- **Measure:** checkout-start rate = sessions with `Begin Demo Checkout` ÷ sessions that viewed a product page.
- **Proposed tool:** [Plausible Analytics](https://plausible.io/), which is designed to work without cookies and without collecting personal data. Before adding it I need to confirm it's available to me (it's a paid hosted service unless self-hosted) and that the course allows third-party scripts.
- **What I won't collect:** names, emails, order contents, or anything typed into forms.
- **Disclosure:** if I add analytics, the site will say so in a short note.

Because this is a class demo with very little traffic, the numbers would show whether the setup works, not how real shoppers behave.

---

## AI assistance

ChatGPT and Codex helped me with this project by:

- organizing research and course material,
- comparing design options (the Minimal vs. Streetwear table), and
- drafting and structuring this plan.

**My responsibility:** I review every AI suggestion before using it. I check facts against original sources instead of trusting an AI summary. I make the final decisions on audience, brand, design, and features. If an AI suggestion is wrong or doesn't fit the project, I change it or leave it out. The repository's [`LEARNING.md`](https://github.com/Typical728/is117-brand-studio-avyay/blob/main/LEARNING.md) holds the Brand Studio's record of AI help for that part of the course.

---

## Peer feedback log

**No peer feedback has been received yet.** The table below is empty on purpose. I'll fill it in only with real feedback.

| Field                                                | Entry 1 |
| ---------------------------------------------------- | ------- |
| Classmate name or GitHub username                    | —       |
| User story reviewed                                  | —       |
| Feedback received                                    | —       |
| GitHub issue number                                  | —       |
| Decision (implement / investigate / defer / decline) | —       |
| Reason for decision                                  | —       |
| Related commit or pull request                       | —       |
| Actual verification results                          | —       |
| Reviewer confirmation                                | —       |

### Process

1. Each piece of feedback gets its own **GitHub issue** that quotes or summarizes it and names the user story.
2. I record a decision: **implement**, **investigate**, **defer**, or **decline**, with a reason.
3. Accepted changes reference the issue number in the commit message or pull request (for example, `Fix cart total rounding (#12)`).
4. The reviewer **retries the change** on the published site or branch and confirms the result in the issue.
5. The issue is closed **only after** the reviewer confirms. I then fill in the verification result and confirmation columns above.

---

## Open items before submission

### Missing research and Brand Studio information

These are blank in `SPEC.md` and are not filled in by this plan:

- [ ] Primary and secondary persona cards
- [ ] Brand name
- [ ] Brand archetype and three voice traits
- [ ] Original SVG logo (the current `wordmark.svg` is the template placeholder)
- [ ] Modernist vs. postmodernist hero comparison with real design references
- [ ] Ethical persuasion table in `SPEC.md`
- [ ] Any real shopper research (interviews, surveys) to support the target audience
- [ ] Real product photos, measurements, and material information

### Before submitting to Canvas

- [ ] Review this plan and change anything that doesn't match my own decisions.
- [ ] Confirm whether I've watched the React documentary and update that section.
- [ ] Confirm that the AI tools listed are the ones I actually used.
- [ ] Commit the docs on a branch, open a pull request, and merge to `main`.
- [ ] Turn on GitHub Pages (Settings → Pages → Source → **GitHub Actions**) and run the **Check and publish** workflow.
- [ ] Open the published Plan page, confirm it loads, and test the Home ↔ Plan links.
- [ ] Submit the verified Plan URL.
- [ ] Add real peer feedback when I receive it.

[Back to top](#t-shirt-store-plan) · [Home](index.md)
