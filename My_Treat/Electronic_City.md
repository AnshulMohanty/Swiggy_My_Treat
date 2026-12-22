# My Treat in Electronic City

Private Food for Thought 2.0 working case · 22 December 2026

[Open the home page](index.html) · [Scroll through the pitch](index.html#/deck) · [Check every source](Electronic_City.csv) · [Reconcile each bill](Electronic_City_finance.csv)

## The decision

Test one promise first. A student can say “pick any of these” without risking an awkward bill at the table. The birthday host gets a conservative maximum, friends get real choice and each extra has one payer. Concentrate the pilot on cafés with spare seats and a willingness to honour fixed, all-in menus. Defer the subscription until repeat demand is observable.

There is a threshold a cost-for-two estimate misses. At [California Burrito in Electronic City](https://www.swiggy.com/city/bangalore/california-burrito-electronic-city-rest73044), the captured Burrito Bowls and Cali Burritos sections have 16 regular options from ₹279 to ₹329. A Fanta can lists for ₹66.50. Five of the most expensive combinations cost ₹1,977.50. Six of the cheapest cost ₹2,073. Adding just one friend makes every regular combination with this drink exceed ₹2,000 before offers. A smaller size, shared side or different menu can keep the invitation viable.

This is arithmetic on a public delivery listing. It does not establish that students want the feature. [The challenge](https://www.foodforthoughtchallenge.in/) weights the business case at 70% and calls for campus evidence and an explanation of what changed. The [fieldwork protocol](Fieldwork.md) keeps prices constant to isolate the value of the planning experience. No campus outcome or café commitment has been recorded.

## Run the example in 90 seconds

1. On Home, change the party size to six, then return to four. Follow the three steps under **How a treat works** and press **Try this plan**. Alternatively choose **Host → California Burrito → Drinks for everyone**.
2. Show the ₹1,462 maximum, including four cans. Open **See savings**. Set the latest order count to 60 against 40 and the offer falls from ₹120 to ₹60. Reset to 30 and update. The numbers represent comparable local sitting demand in a simulation.
3. Select **Create invitation → Open as a friend**. Choose the fourth item, Grilled Barbeque Chicken Rice Bowl (Regular), to match the deck. Scroll to pairings or filter personal extras to ₹100 or less. Try the optional gift, billed as ₹449 plus ₹39 delivery on the friend’s side. Confirm and return to the host. Three sample picks plus this one cost the host ₹1,362.
4. In **Pitch Deck → The math**, add plain nachos to the quoted menu. While the group is quiet, the host spends ₹89 more, Swiggy earns ₹7.03 more contribution and the restaurant earns ₹40.76 more. Remove them, switch to the busy sitting and compare the funding. All three scenarios use the same four choices.
5. On localhost, **Check Food** compares a delivery price with its snapshot. **Check table time** checks the Dineout ID and requested time. A failed match is a useful reason to pause the real visit. The sample experience can be rehearsed offline.

The direct Friend route opens a sample if no invitation is active. A real local link accepts one response for 15 minutes or until the sitting starts, whichever comes first. Other seats are explicitly simulated. A refresh clears the local draft. Hosts can adjust the sample picks on review. An invitation excludes the host’s cap and funding calculation. The host review illustrates the separate personal bill. No bank details, payment, order, reservation, inventory hold or claimed merchant agreement.

## The business case in rupees

Use pre-invitation prices for this comparison. A group of four chooses two ₹279 and two ₹329 dishes plus four cans at ₹66.50. Cheapest possible meal total ₹1,382, highest ₹1,582, chosen ₹1,482. The host cap is ₹2,000. Cake and individual extras are separate.

| Per attended party | Quiet | Busy | Quiet with nachos |
|---|---:|---:|---:|
| Local count against usual 40 | 30 | 60 | 30 |
| Actual listed basket | 1,482 | 1,482 | 1,581 |
| Restaurant funding | 85 | 45 | 95 |
| Swiggy funding | 35 | 15 | 35 |
| Maximum on the invitation | 1,462 | 1,522 | 1,551 |
| Actual host payment | 1,362 | 1,422 | 1,451 |
| Swiggy fee | 118.56 | 118.56 | 126.48 |
| Swiggy contribution | 29.94 | 49.34 | 36.97 |
| Restaurant contribution | 336.88 | 374.97 | 377.64 |

**The commercial challenge** is incremental attendance. At equal exposure, the ₹120 offer needs 49.34 ÷ 29.94 = 1.65 times the attended conversion of the ₹60 offer to earn the same platform contribution. There is no observed lift yet. Test the two subsidy levels within comparable quiet windows. Comparing a busy service against a quiet one directly would confound demand with the offer. A side at the right price can help fund the experience without increasing platform subsidy.

**How the money moves.** All percentages, costs and tax inputs below are pilot scenarios. The earlier [finance report](../My_Treat_Finance.pdf) models the separate Koramangala fixed-package arrangement. The Electronic City price list needs a variable fee because a coffee and a family meal have very different values.

- Swiggy keeps an assumed 8% of pre-offer list, less its funding, 1% of the host payment, ₹10 support, ₹5 failed-booking reserve and ₹25 displaced contribution. For the quiet basket, ₹118.56 − ₹35 − ₹13.62 − ₹10 − ₹5 − ₹25 = ₹29.94.
- The café invoice is the host payment plus platform subsidy. Divide ₹1,397 by 1.05 to model tax-exclusive revenue of ₹1,330.48. Subtract ₹518.70 food cost at 35% of list, ₹80 labour, ₹5 reserve, ₹139.90 fee including modelled 18% tax and ₹250 displaced trade to obtain ₹336.88.
- Each reserve assumes 80% attendance and ₹20 cost per failed party, or 20% ÷ 80% × ₹20 per attendance. Contribution excludes pilot staff and fixed overhead. The example treats displayed dish prices as proposed all-in amounts. Any compulsory charge needs to be included in a signed menu before making a real guarantee.
- Cake is a separate simulated bakery service. A host cake including delivery counts toward the maximum, a friend’s gift does not. Only one is allowed. Outside cakes require an eligible route of at most 2 km and a delivery window within five minutes of the meal. Electronic City uses example distances of 0.8 and 1.4 km. No real logistics are assumed. Food is served at the table, with no meal delivery charge.

## Offer rules

[The implementation](party.js) prices a basket with the [shared signals](menu.js). The rate starts at 7.5%. The demand adjustment in percentage points is six times one minus recent divided by usual, limited to −3.5 through +2.5 points. Baselines under ten are ignored. The default latest and usual counts are labelled examples. Manual values or a local five-week CSV can replace them.

The price-access adjustment is 0.02 percentage points per rupee by which the local median exceeds the campus reference, up to 1.5 points. Use the median of 29 outlet-level price medians for primary-category items of at least ₹50, falling back to the full menu if necessary. This convenience sample includes cafés and dessert shops. It needs a comparable meal benchmark for a real trial. Neither personal income nor the spending limit sets the rate. Each three recent completed orders add 0.10 percentage points up to one point, with rounding down to basis points. Each percentage point of rain probability subtracts 0.015 points before rounding. Missing weather has no effect.

1. Clamp the rate between 0 and 12%. Apply it to the cheapest permitted combination plus shared items. Limit to ₹45 per diner and round down to ₹5.
2. Start with 30% funded by the platform rounded down to ₹5. The restaurant covers the remainder. Shift at most ₹25 from platform to restaurant funding in whole rupees if needed, subject to merchant approval in a real contract. Drop the reward by ₹5 until the lowest meal clears ₹15 platform and ₹100 restaurant contribution. Show list prices with a warning when the business floors fail.
3. The maximum equals the highest covered price times the count, plus every shared line and any host cake including delivery, less the locked saving. No choice or an over-budget result blocks invitation. Suggested pre-invite pairings must preserve the cap and improve both minimum contributions.
4. After invitation the initial award is frozen. Optional host add-ons at review get a separate restaurant-funded amount rounded down to ₹5 at the locked rate. For example, ₹99 plain nachos then cost ₹94 at 9%. Adding them before invitation costs ₹89 in the example because the whole basket is repriced. Friend extras use their own listed prices. No double redemption or assumed cashback.

## Which prices are reliable?

The [source register](Electronic_City.csv) holds outlet URLs, dates, coverage, ratings where known, independent Dineout links and delivery-only references. [The catalogue](catalog.cjs) holds all 2,514 named rows, prices, sections and optional dietary and rating fields. The 16 snapshots with reconciled section counts contain 1,674 rows. The other 13 menus contain 840 rows from accessible portions of public Swiggy listings. The Full snapshots filter excludes all partial menus.

- Swiggy Food dates are access dates for public pages or indexed excerpts. Cached information may be older. [California Burrito](https://www.swiggy.com/city/bangalore/california-burrito-electronic-city-rest73044) has 115 rows. [Truffles](https://www.swiggy.com/city/bangalore/truffles-doddathogur-village-electronic-city-rest358341) has 88 visible rows and [Frozen Bottle](https://www.swiggy.com/city/bangalore/frozen-bottle-milkshakes-desserts-and-ice-cream-1st-phase-electronic-city-rest53996) has 53. These latter two are partial.
- The 15 [IndiaRestros listings, including Nandhana Palace](https://indiarestros.com/r/nandhana-palace-electronic-city-hgajeyqang/menu), use the directory’s published October dates. Nandhana has 184 priced rows. Counts reconcile with the cited versions. Prices, variants, modifiers, taxes, stock and current in-person menus need fresh confirmation. All images are illustrations. A full snapshot means all priced rows in that source version.
- Ratings are channel-specific. The two filters exclude missing ratings. Dietary markers follow public labels, clearly marked section or dish names and all-vegetarian listings. Conflicting and unknown markers are excluded by the vegetarian filter. Confirm ingredients and allergy handling with the venue.
- Thirteen records have a same-brand Electronic City Dineout reference. This identifies a place to check, with no assumption that a delivery outlet and dining room share a kitchen or ID. [Truffles](https://indiarestros.com/r/truffles-cloud-kitchen-electronic-city-xmx4rgd1cx) and [Thali And Meals Box](https://indiarestros.com/r/thali-and-meals-box-electronic-city-7cy8n084f0) are identified as delivery-only. Their menu simulations block invitations. Other unverified locations require confirmation.

## What MCP does in the demo

The [official challenge](https://www.foodforthoughtchallenge.in/) evaluates how the working journey uses Swiggy capabilities. The menu answers what a group could afford. Swiggy can answer whether that outlet is visible, whether it lists a dish, and whether a real time and deal are being returned. A local price model cannot answer those questions.

| Screen | Read-only call | Boundary |
|---|---|---|
| Host → Check Food | [search_restaurants](https://mcp.swiggy.com/builders/docs/reference/food/search_restaurants/) then [get_restaurant_menu](https://mcp.swiggy.com/builders/docs/reference/food/get_restaurant_menu/) | Public Electronic City coordinates, selected Food ID and category pagination. At most ten items per category and five nested groups can be returned. |
| Search a live dish | [search_menu](https://mcp.swiggy.com/builders/docs/reference/food/search_menu/) | Scope to the chosen restaurant and returned offset. Show a price delta only for the same Food ID and a unique matching item name. Stock and variants can change. |
| Host menu or review → Check table time | [Dineout discovery, details and slots](https://mcp.swiggy.com/builders/docs/reference/dineout/) | Search again, require the referenced Dineout ID, compare the exact date and IST timestamp, show fee and eligibility caveats. Group size and inventory hold remain unconfirmed. |
| See savings → Import recent orders | [Food order history](https://mcp.swiggy.com/builders/docs/reference/food/get_food_orders/) | Separate opt-in. Only a lower-bound count of 90-day completions from up to 15 records enters pricing. Order details stay off the client. |

For example, Food ID 73044 supplies a provisional menu while [Dineout ID 866099](https://www.swiggy.com/restaurants/bangalore/electronic-city/california-burrito-866099/dineout) identifies an Electronic City dining listing. Its payment offers contribute ₹0 to the guarantee. Paid covers and One-only terms are shown for review. The live read-only check never makes the prototype discount redeemable. The older planner also supports rechecking selected live slot terms before simulation.

The localhost server handles separate OAuth sessions in memory with the official MCP SDK. The sample works without them. Account sign-in, live availability, merchant reconciliation and forecast retrieval have not been independently demonstrated with a live account in this environment.

## Test before scaling

Run the existing same-price campus test first. Record a baseline, what one host got wrong, the design change and a repeat observation. Then try three cafés over four weeks, with 24 comparable weekday windows randomised between 12 offer and 12 comparison windows. Cap the offer at two parties per window. Count all exposed hosts, drop-offs, no-shows, lost ordinary trade, refunds and unresolved overruns.

At 24 attended parties the quiet contribution is ₹718.56 before incremental comparisons and a separate ₹16,000 research staffing budget. This is a learning expense. Proceed to a larger test only with positive incremental contribution per eligible host, zero unresolved overruns and at least two cafés willing to renew. This small pilot cannot establish statistical significance. A launch needs merchant-authorised prices, a server-enforced guarantee, reliable POS reconciliation and measured displacement.

Rebuild the register and ledger with `node reproduce.mjs` and run `npm test` from this directory.
