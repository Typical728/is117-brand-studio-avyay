# Demo Days script (about 5 minutes)

Presenter notes for the IS117 T-shirt store. This file stays in the repository and is **not** published on the docs site.

**Before you start**

- Open these tabs in this order: [Version A](https://typical728.github.io/is117-brand-studio-avyay/ab/a/), [Version B](https://typical728.github.io/is117-brand-studio-avyay/ab/b/), [Research](https://typical728.github.io/is117-brand-studio-avyay/docs/research.html), [Improve](https://typical728.github.io/is117-brand-studio-avyay/docs/improve.html), and [Issues](https://github.com/Typical728/is117-brand-studio-avyay/issues).
- Decide whether to start with an empty order history. Old demo orders from testing are still saved in your browser, which is fine: it shows that history persists.
- Check the Wi-Fi. The store is a static site, so once a page has loaded it doesn't need a server.

## 1. Introduction (0:00–0:45)

> "Buying a plain T-shirt online should be easy, but a lot of stores bury the price of one shirt under pack deals, discount codes, and sale timers. My store is for college students and young adults who want affordable everyday T-shirts. Its promise is comfortable, stylish shirts with clear pricing and simple shopping. It's a class demo: no real payments and no shipping."

## 2. Research and design (0:45–1:45)

Show the **Research** page, competitor table.

> "I compared Fresh Clean Threads, True Classic, and Buck Mason. Fresh Clean Threads had a sitewide discount code and 'Save 24% with code' on its packs. True Classic led with 3- to 15-packs, 'Up to 76% OFF', and a sale countdown, and I couldn't clearly find the price of one shirt. Buck Mason just showed $48 for its tee."

> "So I kept one plain price per shirt, and after the research I added a line saying the price is the full price, with no codes, packs, or timers. I chose the minimal version because budget shoppers need to see the shirt, the size, and the price, and nothing else competing for attention."

Be honest if asked: the store was built before the competitor research. The research confirmed the design and led to that one wording change.

## 3. Live demonstration (1:45–3:30)

1. **Version B tab:** "This is the streetwear version: bold type and colors, and you add shirts right from the lineup into a slide-out bag." Scroll once. Don't buy here.
2. **Version A tab:** "This is the minimal version, which I'd launch." Point to the full-price line.
3. Click **Gray T-shirt**. Click **Add to cart** without a size: "It won't let me add it without a size." Type `0` in Quantity: "It won't accept zero either."
4. Choose **M**, quantity **2**, **Add to cart**. "The header shows 2 items, $49.98. That's 2 × $24.99, calculated in cents so there's no rounding error."
5. **Cart** → **Go to demo checkout**: "There are no name, address, or card fields. It's a demo, so I don't collect personal information at all."
6. **Place demo order.** Read the reference aloud (DEMO-A-…) and the total, $49.98.
7. **Reload the page** (Cmd+R): "Same reference, same total. Reloading doesn't create a new order."
8. **Order history** → reload: "It's saved in this browser's localStorage, so it's still here after a reload."

## 4. Feedback and improvements (3:30–4:20)

**If you have done a real classmate test** (fill in before presenting):

> "When [classmate] tried the store, they hesitated at ___. That mattered because _**. I opened issue #**_ ," (show it) "and changed ___ in commit ___. When they tried again, ___."

**If no classmate test has happened yet, say so plainly:**

> "I haven't had a classmate test yet, so I'm not going to claim any feedback. What I can show is my own testing." (Show the **Improve** page's results table.) "Every check marked Pass was actually run. A real phone test and a classmate test are still marked 'Not tested'."

## 5. Conclusion (4:20–5:00)

> "What worked: one shared code base for two very different designs. Both use the same prices, validation, and checkout, so the comparison is about design only. What I learned: ___ (your own words). Next, I'd run the classmate test, try it on a real phone, and add a size chart once I have real shirt measurements."

## Likely questions

**How do you know the total is right?**
Prices are stored as whole cents (2499, not 24.99) and multiplied in cents. Automated tests check totals like $77.98, and I checked $49.98 and $84.00 by hand on the live site.

**How did you test it?**
There's an automated suite: 24 unit tests and 61 browser tests, including accessibility scans, all passing on 8 December. The live site was also clicked through on 8 December. A real phone test and a classmate test haven't been done, and the Improve page says so.

**What did you do, and what did AI do?**
Answer from your own record. The documentation says Claude Code wrote the store code, the tests, and most of the documentation from your requirements; that you set the audience, promise, and requirements and chose the minimal design; and that ChatGPT and Codex helped with research and planning. Correct anything that isn't accurate before you present.

**Why no payment or address fields?**
It's a class demo. Asking for personal data with nowhere safe to send it would be a privacy risk with no benefit.

**What are the limits?**
Orders are saved only in one browser (localStorage). There's no server, no real inventory, and no real payment. The shirts are illustrations, so there are no fabric or fit claims and no size chart.

**Why not the streetwear version?**
It has one fewer step, but my audience is shopping on price, and the minimal layout keeps the price and size easy to read. A classmate test would show whether that extra step actually slows people down.
