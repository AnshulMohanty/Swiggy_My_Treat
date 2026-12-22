# My Treat · The Bengaluru investment decision

> **Current demo** — [Electronic City](Electronic_City.md) covers 29 listings, the two roles, Food menu checks, Dineout time checks and the proposed 8% fee. This earlier analysis covers the separate Bengaluru planner and its Koramangala fee assumptions.

**22 December 2026 · Private student prototype**

**Focus on the birthday host. Keep the weekly plan on the research list.** A weekly planner could create repeat demand, but it needs several weeks of checkout, attendance and delivery data to support its promise. The birthday product has one decision the team can observe today and a table whose settlement can be reconciled. The risk is low frequency. Treat every guest’s future revenue as zero until the pilot measures it. Test a placement treat later using the same workflow.

[Try My Treat](index.html) · [Read the finance PDF](../My_Treat_Finance.pdf) · [Change the assumptions](lab.html#finance) · [Inspect the 19 scenarios](Table_economics.csv) · [Test on campus](Fieldwork.md)

> **The pitch.** “I’ve got ₹2,000. What can I tell my friends they can order?” My Treat finds a café and a choice of meals the host can cover even if everyone picks the most expensive main. When the choices are in, a shared extra can become affordable. Only the host can add it.

## What the evidence supports

A [student in Delhi](https://www.reddit.com/r/delhi/comments/1t1zt4u/birthday_treat_location/) described a four-person birthday with a ₹2,000–₹2,500 budget. That gives us a concrete situation and a competing way of solving it. It supplies no estimate of frequency or local demand. A [Bengaluru café](https://iriscafe.in/group-reservations/) already markets group dining directly. Ask students to show how a previous celebration was organised, including the occasions when they just called a café.

The [same Truffles location on Dineout](https://www.swiggy.com/restaurants/bangalore/koramangala/truffles-223/dineout) showed ₹900 for two and 4.5 restaurant stars. Its [delivery listing](https://www.swiggy.com/city/bangalore/truffles-koramangala-rest223) showed ₹450 for two and separate item reviews. Each figure describes its own channel. A four-person multiplication gives ₹1,800 or ₹900, neither a quote for a party. The delivery snapshot has Tandoori Paneer Burger at 4.7, All American Veg Burger at 4.4 and Tandoori Chicken Burger at 4.6. One restaurant can pass 4.5 while a main fails. This is why the app has two independent controls.

### Nine familiar Bengaluru venues, selected for demonstration

[Inspect outlet links, displayed rating counts and item sources](Bengaluru_sources.csv). These are indexed observations checked 22 December, possibly cached, with no participation agreements. The shortlist is a convenience sample. Search results can change. Only matching outlet IDs supply delivery dish scores. Unverified items have no star rating. Food photography is illustrative. Strict mode excludes unknown scores for the selected main, cake, cooler, side and upgrade. A café with no verified cake score may disappear when cake is on.

| Area | Dineout rating and restaurant | Source of selected dish scores |
|---|---|---|
| Koramangala | [Truffles 4.5](https://www.swiggy.com/restaurants/bangalore/koramangala/truffles-223/dineout), [Meghana Foods 4.3](https://www.swiggy.com/restaurants/bangalore/koramangala/meghana-foods-229/dineout), [Leon’s 4.5](https://www.swiggy.com/restaurants/bangalore/koramangala/leon-s-burgers-and-wings-65797/dineout), [DYU Art Cafe 4.4](https://www.swiggy.com/restaurants/bangalore/koramangala/dyu-art-cafe-390972/dineout) | [Truffles](https://www.swiggy.com/city/bangalore/truffles-koramangala-rest223), [Meghana](https://www.swiggy.com/city/bangalore/meghana-foods-koramangala-rest229) and [Leon’s](https://www.swiggy.com/city/bangalore/leons-burgers-and-wings-leon-grill-koramangala-rest65797) |
| Indiranagar | [Pizza 4P’s 4.8](https://www.swiggy.com/restaurants/bangalore/indiranagar/pizza-4p-s-875312/dineout/menu), [California Burrito 4.2](https://www.swiggy.com/restaurants/bangalore/indiranagar/california-burrito-10823/dineout), [Toit 4.5](https://www.swiggy.com/restaurants/bangalore/indiranagar/toit-263261/dineout), [The Pizza Bakery 4.3](https://www.swiggy.com/restaurants/bangalore/indiranagar/the-pizza-bakery-indiranagar-686844/dineout) | [California Burrito](https://www.swiggy.com/city/bangalore/california-burrito-indiranagar-rest10823) |
| Church Street | [Matteo Coffea 4.3](https://www.swiggy.com/restaurants/bangalore/church-street/matteo-coffea-25730/dineout/menu) | None verified |

At ₹2,000, the displayed price-for-two arithmetic screens in **6, 4 and 2** of the nine for four, five and six people. The constructed menus with cake yield **8, 5 and 2**. These counts illustrate different decision rules. They cannot measure actual affordability, conversion or lost bookings. For five, a ₹900 price-for-two would exclude Truffles at ₹2,250. The demo’s mains, wedges and cake fit at ₹1,855 because they have specific quantities and a signed-offer assumption. A real merchant must quote this first. The older [47-listing audit](listings.csv) is a separate cross-city exercise.

## Why this deserves a test

| Alternative | What it does well | Where we must win |
|---|---|---|
| Direct group booking or fixed buffet | Familiar, easy to confirm by phone | Offer small groups a choice that still fits a private cap. Match the time and effort of a phone call. |
| [District Splitpay](https://hospitality.economictimes.indiatimes.com/news/operations/food-and-beverages/district-by-zomato-launches-splitpay/131673078) | Each diner can settle a share | A host who wants to pay needs to know the maximum before inviting friends. |
| Swiggy Steal Deals and Digital Menu | Existing dish discovery, ordering and payment, described in the [Q2 FY27 letter](https://financialfilings.com/filings/swiggy-limited/interim-quarterly-report/2026/74462321/) | Join discovery and final settlement with a merchant-approved commitment to a group. |
| [DoorDash group budgets](https://help.doordash.com/en-us/business/article/group-orders-faq) | Existing organiser controls and spending limits | Handle a shared cake, changing headcount, restaurant inventory and voluntary extras for the whole occasion. |

**A competitor can copy the maths.** What takes time to reproduce is a usable set of merchant agreements for quiet slots, audited variation in dish costs, actual no-show and displacement rates by time, and a record of which recommendations increased total contribution. The pilot must earn that advantage. No exclusivity or patent claim is warranted.

## How much subsidy earns its cost?

The [offer policy and research](Discounts_and_MCP.md) explain how comparable orders, local meal prices, optional order history and rain affect one quote. The [ten examples](Offer_scenarios.csv) are model outputs. With the same four dishes and extras held fixed, ₹140 off produces ₹26.20 of platform contribution per attended table, versus ₹45.55 at ₹75 off. At equal traffic the larger offer requires about 74% more attended groups. Test it only in comparable quiet slots. Swiggy search and slot offers remain separate from local discounts until a binding all-in quote is available.

## How suggestions work

1. Limit restaurant discovery to the chosen area and minimum rating. Filter the dish list independently. For the demo, offer only packages with at least one valid choice. A live pilot should require enough stock of every advertised main to serve the whole group. Confirm whether a one-choice menu is acceptable.
2. Compute the largest possible host bill. The check uses integer rupees for quoted all-in prices. The settlement model rounds each line to paise. Shared charges count once. Suppress a package above the cap. If headcount changes, the host reviews a new combo before inviting. Guests never receive the cap in the separate invitation payload.
3. Check the least favourable funding case before making an offer. The platform pays at most the amount left after processing the largest possible bill, failure cost, service, displaced contribution and its minimum return. Reassign only within the café’s prior allowance. Check the café conservatively using the cheapest sales mix and highest ingredient costs. Retry a smaller award in ₹5 steps before invitation. Suppress if none passes. See pages 3–4 of the [finance note](../My_Treat_Finance.pdf).
4. Rank by included components and venue rating. Offer a lowest-total sort and display the difference when switching packages. A host can remove any main and see the new cap. Never automatically spend the remaining budget. After the final choice, offer up to six shared extras. After each selection, recheck both contributions and the whole bill. One of each item is permitted. Choosing an extra locks the mains until all extras are removed.
5. At the venue, issue a single redemption per party and receipt. Match guest-authorised items to a separate check. Record no acquisition fee on no-shows or cancellations. Version menus and offers, expire unconfirmed quotes, recheck inventory and reconcile refunds. The current implementation simulates the restaurant, service, identity and payment steps.

**One important commercial condition.** The extra ₹7.65 from changing coolers to Party spread assumes a ₹20 fee step paid by the café. At a flat fee that upgrade loses Swiggy ₹12.35. The [NRAI advisory](https://www.medianama.com/wp-content/uploads/2024/12/NRAI-Advisory-on-Dine-in-8th-Dec-24.pdf) gives reason to test a fixed charge for an additional attended group. It does not establish acceptance of a fee schedule. If managers decline, test a single fixed fee with merchant-funded upgrades and no extra platform subsidy.

## When friends arrange the cake

The default meal excludes cake. A host can pay, a guest can volunteer, or the group can skip it. Prefer an in-house option where possible. The simulated Petal Bakes order is ₹449 plus ₹39 delivery. The café earns nothing from that bakery sale. A restaurant that would otherwise have sold the cake stands to lose ₹305.24 of modelled contribution. Require explicit outside-cake consent for the slot. Test whether an external cake makes an otherwise abandoned occasion possible. Measure delivery timing, refunds and lost in-house sales separately.

The example bakery generates ₹7.12 of platform contribution before displacement only under a hypothetical ₹34 net bakery fee, ₹33 net delivery revenue, ₹49 courier cost, ₹6 support reserve and ₹4.88 processing cost. The delivery leg breaks even at ₹56.12 courier cost holding the rest fixed. No approval, availability, bakery margin or incremental demand has been verified. The meal ledger excludes that leg.

For the no-cake food bill of ₹1,380, adding brownies and paneer has a ₹355 customer cost and a ₹33 increase in platform fees. Subtract ₹10 of additional Swiggy discount and ₹3.55 processing for ₹19.45 incremental platform contribution. The same transaction loses ₹13.55 at a flat fee. Test recommendation visibility at the same prices and terms. Measure actual contribution per eligible visit, including people who skip all extras.

## Business decision

Use a café near the team's actual campus first. Pick an afternoon window with receipt-level evidence of spare capacity. Run [the same-price student test](Fieldwork.md) first, then randomise the availability of recommendations while holding prices constant. For a paid pilot, measure contribution per eligible session, per window and total weekly area contribution. Include displaced walk-ins, meals delivered instead, unfilled bookings and refund contacts. When measuring total treatment versus control contribution directly, avoid subtracting displacement twice.

The [official challenge](https://www.foodforthoughtchallenge.in/) requires campus evidence and what it changed. There are no team observations recorded yet. Proceed to a larger pilot only with positive economics on both sides after recurring costs, two willing renewals and no unresolved cap breaches. If the controlled study shows no improvement over a standard set menu at identical prices, simplify to the set menu. If merchants decline the economics, stop the discount.
