---
title: Improve
---

# Improve: Final Testing, Feedback, and Changes

[Home](index.md) · [Store Plan](plan.md) · [Build A/B](build-ab.md) · [Research](research.md) · **Improve**

**On this page:** [Links](#links) · [Final choice](#final-version-choice) · [Changes](#changes-made-in-this-stage) · [Checkout test](#demo-checkout-and-order-history-test) · [Final test results](#final-test-results) · [Peer feedback](#peer-feedback-and-reviewer-retests) · [Still missing](#still-missing-before-submission)

## Links

| What                                | Link                                                                                                                                                                                                                                              |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Chosen: Version A (Minimal)**     | [typical728.github.io/is117-brand-studio-avyay/ab/a/](https://typical728.github.io/is117-brand-studio-avyay/ab/a/)                                                                                                                                |
| Alternative: Version B (Streetwear) | [typical728.github.io/is117-brand-studio-avyay/ab/b/](https://typical728.github.io/is117-brand-studio-avyay/ab/b/)                                                                                                                                |
| Both versions side by side          | [typical728.github.io/is117-brand-studio-avyay/ab/](https://typical728.github.io/is117-brand-studio-avyay/ab/)                                                                                                                                    |
| Repository                          | [github.com/Typical728/is117-brand-studio-avyay](https://github.com/Typical728/is117-brand-studio-avyay)                                                                                                                                          |
| Pull requests                       | [#1 Store Plan](https://github.com/Typical728/is117-brand-studio-avyay/pull/1) · [#2 Build A/B](https://github.com/Typical728/is117-brand-studio-avyay/pull/2) · [#3 Live results](https://github.com/Typical728/is117-brand-studio-avyay/pull/3) |
| Issues                              | [All issues](https://github.com/Typical728/is117-brand-studio-avyay/issues?q=is%3Aissue). None have been opened yet.                                                                                                                              |

## Final version choice

**Version A (Minimal).** The [Store Plan](plan.md#decision-design-a-minimal-store) selected this design before either version was built, and the evidence since then supports it:

- Both versions passed the same checkout, validation, and order-history tests. Neither is more reliable than the other.
- Version A puts each price next to a large, plain product image. It fits the audience of budget-minded students who want [clear pricing](research.md#design-decision-from-research).
- The competitor research showed how pack deals and sale messages can hide the price of one shirt. Version A's calm layout keeps it obvious.

**Not yet tested:** whether real shoppers find Version A's extra product-page step slower than Version B's add-from-the-lineup design. A classmate test is needed to confirm or change this choice.

## Changes made in this stage

| Change                                                                                         | Why                                                                         | Where                                                                                                               | How it was checked                                                                                    |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Version A home page now says each price is the full price, with no codes, packs, or countdowns | [Competitor research](research.md#design-decision-from-research) on pricing | [`public/ab/a/index.html`](https://github.com/Typical728/is117-brand-studio-avyay/blob/main/public/ab/a/index.html) | All prepared checks, including the axe accessibility scan, rerun after the change. Results are below. |
| Added the Research page, this Improve page, and a Demo Days script                             | Final presentation and submission                                           | `docs/`                                                                                                             | Links checked                                                                                         |

No change in this stage came from classmate feedback, because none has been received.

## Demo checkout and order-history test

**Who and where:** Claude (AI agent) clicked through the **live** site in the Claude desktop app's built-in browser on 8 December 2026, starting with empty site storage. The checkout has no name, email, address, or payment fields, so no information was needed to place an order.

**Decision (8 December 2026, mine):** keep the checkout with no fields, instead of adding fields for fake customer information. The demo order still records the shirt, size, quantity, total, and reference, and it never asks a shopper for personal details.

| Step                                | Version A                                         | Version B                                   |
| ----------------------------------- | ------------------------------------------------- | ------------------------------------------- |
| 1. Select a T-shirt                 | Gray T-shirt (opened its product page)            | Black T-shirt (on its card in the lineup)   |
| 2. Choose a size                    | M                                                 | L                                           |
| 3. Enter a quantity                 | 2                                                 | 3                                           |
| 4. Correct total                    | **$49.98** (2 × $24.99) in header, cart, checkout | **$84.00** (3 × $28.00) in bag and checkout |
| 5. Place demo order                 | Pass                                              | Pass                                        |
| 6. Order reference shown            | `DEMO-A-676DA1569C6F`, $49.98                     | `DEMO-B-DEE577BD5B2F`, $84.00               |
| 7. Reload the confirmation page     | Same reference and total; no new order created    | Same reference and total                    |
| 8. Open order history and reload it | Listed with $49.98, version A, 2 × Gray (M)       | Both orders listed, newest first            |

These orders exist only in the browser that placed them. On another computer, the reference links show "Demo order not found", as designed.

## Final test results

**Pass** = performed and worked. **Not tested** = nobody has done it yet. "Live" means the published GitHub Pages site.

| Check                                         | Version A  | Version B  | Evidence (8 December 2026 unless noted)                                                                                                                                     |
| --------------------------------------------- | ---------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Both versions load                            | Pass       | Pass       | All 21 store pages, images, scripts, and docs pages on the live site returned HTTP 200                                                                                      |
| Product images and navigation                 | Pass       | Pass       | The four shirt images load live; header links worked during the checkout test. Automated broken-link and broken-image checks pass locally.                                  |
| Size selection                                | Pass       | Pass       | Live: chose M (A) and L (B); size shown in cart and order                                                                                                                   |
| Quantity selection                            | Pass       | Pass       | Live: quantities 2 (A) and 3 (B) added correctly                                                                                                                            |
| Cart totals correct                           | Pass       | Pass       | $49.98 and $84.00 match hand calculations                                                                                                                                   |
| Missing size rejected                         | Pass       | Pass       | Live: "Choose a size: S, M, L, or XL." and the cart stayed at 0                                                                                                             |
| Invalid quantities rejected                   | Pass       | Pass       | Live in A: `0`, `-2`, `abc`, `11` each showed its message and the cart stayed at 0. Live in B: `1.5` rejected. Other cases are covered by the automated tests.              |
| Empty cart can't check out                    | Pass       | Pass\*     | Live in A: "Your cart is empty…" and no order button. \*B uses the same shared checkout code and passed this in the automated tests.                                        |
| Demo checkout                                 | Pass       | Pass       | See the table above                                                                                                                                                         |
| Order history survives reload                 | Pass       | Pass       | See the table above                                                                                                                                                         |
| Mobile navigation                             | Pass\*\*   | Pass\*\*   | Live at 375 × 812: no sideways scrolling; A's Shop, Order history, and Cart links stay visible; B's "View bag" bar opened the bag, and Escape closed it with focus returned |
| Keyboard navigation                           | Pass\*\*\* | Pass\*     | Live in A: Tab reached the first shirt (3px focus outline), Enter opened it, arrow keys changed the size, and Tab plus Enter added it ($28.00). \*B: automated tests only.  |
| Automated suite (local, clean copy of `main`) | Pass       | Pass       | Formatting and lint pass; 24/24 unit and server tests; 61/61 browser tests, including axe WCAG 2.1 AA scans                                                                 |
| Real phone                                    | Not tested | Not tested | Needs a person with a phone                                                                                                                                                 |
| Full keyboard-only walk-through by a person   | Not tested | Not tested | Needs a person                                                                                                                                                              |

\*\* Phone-sized emulation in a desktop browser, not a real phone. \*\*\* In this run, focus was moved into the size group with a script instead of by tabbing to it. Every other step used the keyboard.

## Peer feedback and reviewer retests

**No classmate feedback has been received, and no GitHub issues exist.** Nothing below has been filled in for you. Complete one block per real review.

**How to run a review:** give a classmate both links and one task: _"Buy one Gray T-shirt, size M, quantity 2, in both versions."_ Don't help. Watch where they pause or backtrack. Then open a GitHub issue for each problem they hit.

### Review 1: _to complete_

| Field                                   | Entry |
| --------------------------------------- | ----- |
| Classmate (name or GitHub username)     |       |
| GitHub issue                            |       |
| What the classmate noticed              |       |
| Where the shopper hesitated             |       |
| Why the problem mattered                |       |
| What I decided to change (or not)       |       |
| The actual code or documentation change |       |
| Commit or pull request                  |       |
| How the change was tested               |       |
| Did the reviewer try it again?          |       |
| What happened during the retest         |       |

Reference the issue number in the commit (for example, `Make size buttons larger (#4)`). Leave the issue open until the classmate has retried the change.

## Still missing before submission

- [ ] At least one real classmate review, recorded above with its GitHub issue
- [ ] The reviewer's retest of any change made
- [ ] A test on a real phone, and a keyboard-only purchase done by a person
- [ ] My own check of the [competitor facts](research.md#competitor-comparison) in a browser
- [ ] My confirmation of the final choice (Version A)
