---
title: Research and Design Decisions
---

# Research and Design Decisions

[Home](index.md) · [Store Plan](plan.md) · [Build A/B](build-ab.md) · **Research** · [Improve](improve.md)

**On this page:** [Audience and promise](#audience-and-brand-promise) · [How the research was done](#how-the-research-was-done) · [Competitor comparison](#competitor-comparison) · [Observations vs. assumptions](#observations-vs-assumptions) · [Design decision from research](#design-decision-from-research) · [Why the layout fits](#why-the-chosen-layout-fits-the-audience)

## Audience and brand promise

| Item                | Decision                                                                   | Evidence                                                                                                                                                                                                    |
| ------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Target audience** | College students and young adults looking for affordable everyday T-shirts | **Assumption.** No interviews or surveys have been done. It refines the shopper proposed in the [Store Plan](plan.md#proposed-target-shopper).                                                              |
| **Brand promise**   | Comfortable, stylish T-shirts with clear pricing and simple shopping       | "Clear pricing" and "simple shopping" are features of the site that can be checked. "Comfortable" and "stylish" are opinions: the demo shirts are illustrations, so the site makes no fabric or fit claims. |

## How the research was done

- **Sites:** Fresh Clean Threads, True Classic, and Buck Mason. I looked at each homepage and one basic crew-neck T-shirt page.
- **Date:** 8 December 2026. Prices, sales, and banners change often, so these notes describe that day only.
- **Method:** the pages were fetched as text by an AI research tool (Claude), which reported only what appeared on the pages, with the source URL for each fact. It could not see the visual layout, and some content that loads with JavaScript (for example, some True Classic prices and sizes) did not appear. Anything not seen is marked **not observed**.
- **Not done yet:** I have not checked these notes myself in a browser. Before presenting, I should open each link and confirm the facts I quote.

## Competitor comparison

| What I looked at         | [Fresh Clean Threads](https://freshcleantees.com/products/cream-crew-neck-1)                           | [True Classic](https://trueclassictees.com/)                                                                              | [Buck Mason](https://www.buckmason.com/products/pima-classic-tee)                  |
| ------------------------ | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Product looked at        | Cream Crew Neck                                                                                        | Classic Crew Neck (product block on the homepage)                                                                         | Pima Classic Tee                                                                   |
| Single-shirt price       | $23.00                                                                                                 | **Not clearly observed.** The page led with packs. The product page's prices loaded with JavaScript and weren't captured. | $48                                                                                |
| Packs and discounts      | Pack cards say "Save 24%" or "Save 25%" "with code"; site banner "25% OFF SITEWIDE - USE CODE: GIFT25" | 3-, 6-, 10- and 15-packs ("3-Pack Save $34"); "Up to 76% OFF"; a "Holiday Sale Daily Deal … Ends in" countdown label      | None observed                                                                      |
| Sizes                    | S–4XL, plus Short / Regular / Tall length                                                              | S–4XL                                                                                                                     | XS–XXL                                                                             |
| Size help                | "Sizing guide" link and a size-chart heading                                                           | "Size Guide" text                                                                                                         | "Fit" and "Sizing" sections in the description; no size-guide link observed        |
| Quantity control         | Not observed                                                                                           | "Quantity" shown, but unclear whether it means shirts or pack size                                                        | Not observed                                                                       |
| Material claim           | 60% cotton / 40% polyester                                                                             | 60% cotton / 40% polyester                                                                                                | 100% pima (Supima) cotton, made in Mohnton, PA                                     |
| Reviews and social proof | Footer link to reviews only                                                                            | "4.5 out of 5 stars, 70749 Reviews", "7M+ Customers", "#1 Best Seller" badges                                             | None observed                                                                      |
| Shipping and returns     | "100-Day Satisfaction Guarantee", free returns and exchanges                                           | Cart: "You're $99 away from FREE Shipping"; some items marked final sale                                                  | No threshold observed                                                              |
| Main navigation          | MEN, WOMEN, FEATURED, NEW ARRIVALS, WHY FCT                                                            | Men, Women, Kids, Live Show, Holiday Gifts, Our Story                                                                     | Rendered menu not observed (text version listed Men's, Women's, Unisex categories) |

Source pages: [freshcleantees.com](https://freshcleantees.com/) and its [Cream Crew Neck](https://freshcleantees.com/products/cream-crew-neck-1) page; [trueclassictees.com](https://trueclassictees.com/) and its [Short Sleeve Classic Crew](https://trueclassictees.com/pages/pdp/short-sleeve-classic-crew) page; [buckmason.com](https://www.buckmason.com/) and its [Pima Classic Tee](https://www.buckmason.com/products/pima-classic-tee) page.

## Observations vs. assumptions

**Observed on the pages (8 December 2026):**

- Two of the three stores surround the single-shirt price with pack deals, discount codes, or sale timers. On True Classic, the price of one shirt was not clearly visible in what was captured.
- Buck Mason showed one price per shirt with no pack or discount text.
- All three list sizes clearly, and two link to a size guide.
- Two of the three state the fabric blend; Buck Mason also states where the shirt is made.

**Assumptions (not tested with shoppers):**

- College students on a budget want to see the real price of one shirt without working out pack math or finding a code.
- Discount timers and huge review counts can feel like pressure, which works against a promise of "simple shopping".
- A store with no real shirts must not copy competitors' material, review, or shipping claims. It has nothing to back them up.

## Design decision from research

**Decision: state plainly that each price is the full price.**

- **What the research showed:** competitors put codes, pack savings, and countdowns next to their prices. On one site, the price of a single shirt was hard to find.
- **What I changed:** Version A already showed one fixed price per shirt. After this research, its home page now says: _"The price on each shirt is the full price: no discount codes, packs, or countdown timers."_
- **Why:** it puts the "clear pricing" part of the brand promise into words, and it's true for every shirt in the store. It doesn't invent a discount, review, or deadline.
- **Timing, stated honestly:** the store was built before this research. The research confirmed the existing one-price design and led to this one wording change. It did not shape the original build.

**Also noted, not changed:** every competitor offers size help. My store has no real shirt measurements, so it can't publish a size chart without inventing one. Each product description says fit details haven't been supplied. A real size chart is listed as a next step.

## Why the chosen layout fits the audience

The Store Plan chose **Version A (Minimal)** for this audience, and that is the version I recommend launching:

- **Price first:** each card shows the shirt, its color, and its price, with nothing competing for attention. That suits shoppers comparing cost.
- **Predictable steps:** Shop → Product → Cart → Checkout. Each step does one thing, and the cart total is always in the header.
- **Readable on phones:** neutral colors and plain type keep prices and size buttons easy to read. Automated checks found no contrast problems on any Version A page.
- **Trade-off:** Version A takes one more step than Version B, which lets you add from the lineup. Whether that extra step slows real shoppers down is what the classmate test still needs to show (see [Improve](improve.md)).
