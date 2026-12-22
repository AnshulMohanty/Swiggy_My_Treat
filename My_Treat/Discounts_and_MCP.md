# My Treat | How much to offer, and where Swiggy fits

> **Current demo** — [Electronic City](Electronic_City.md) covers 29 listings, the two roles, Food menu checks, Dineout time checks and the proposed 8% fee. This earlier analysis covers the separate Bengaluru planner and its Koramangala fee assumptions.

**Bengaluru · 22 December 2026 · Private working note**

**Recommendation.** Test whether a smaller offer can fill the same quiet table. Protect the host’s maximum, count what the restaurant and Swiggy keep, and stop subsidising a sitting that would fill anyway. The rule below is a proposed experiment. No Swiggy discount formula, local transaction data or restaurant funding agreement was supplied.

[Run locally](../README.md) · [Compare 10 scenarios](Offer_scenarios.csv) · [Audit 19 settlements](Table_economics.csv) · [Finance report, page 8](../My_Treat_Finance.pdf#page=8)

## See the effect in one minute

In the planner leave cake off, choose **Truffles → Party spread → How this was calculated**. Start with four people, ₹2,000 and 4 pm. Change **Latest count** from 30 to 60 and keep **Usual count** at 40. The award drops from ₹140 to ₹75. Select **Update offers** to apply the new bill to every qualifying combo and extra in this sitting. **Reset** restores the selected area's sample inputs and clears the tab’s order count.

Each comparison below starts from the first row. The host and friends pick the ₹200, ₹220, ₹240 and ₹240 burgers, four coolers and wedges. The list bill is ₹1,520. Everyone choosing ₹240 instead would make it ₹1,580.

| Change | Rate on eligible food | Discount | Café + platform funding | Host maximum | Actual bill | Platform contribution | Café contribution |
|---|---:|---:|---:|---:|---:|---:|---:|
| 30 versus 40, no account or weather | 10% | ₹140 | ₹100 + ₹40 | ₹1,440 | ₹1,380 | ₹26.20 | ₹325.78 |
| 60 versus 40 | 5.5% | ₹75 | ₹55 + ₹20 | ₹1,505 | ₹1,445 | ₹45.55 | ₹368.64 |
| 80% rain probability | 8.8% | ₹120 | ₹85 + ₹35 | ₹1,460 | ₹1,400 | ₹31.00 | ₹340.07 |
| 15 completed orders counted | 10.5% | ₹145 | ₹105 + ₹40 | ₹1,435 | ₹1,375 | ₹26.25 | ₹321.02 |
| ₹500 campus meal reference | 9% | ₹125 | ₹90 + ₹35 | ₹1,455 | ₹1,395 | ₹31.05 | ₹335.30 |
| 5:30 pm, 51 versus 45 | 7.7% | ₹105 | ₹75 + ₹30 | ₹1,475 | ₹1,415 | ₹35.85 | ₹349.59 |

**The important experiment.** At equal exposure, moving from ₹75 to ₹140 off takes ₹19.35 of platform contribution from each attended party. To recover it, the larger offer needs ₹45.55 / ₹26.20 ≈ **1.74 times the attended conversion**. A 10% baseline would need about 17.4%. The café needs ₹368.64 / ₹325.78 ≈ 1.13 times. Both are model hurdles. Traffic, attendance cost, food mix, fee and displacement are held constant. Comparing a busy night with a quiet one would confound the result.

Randomise comparable café and time windows across ordinary Dineout, a smaller award and a larger award, with the same menu. Analyse contribution per eligible host, counting declines, cancellations and zero spend. Measure displacement into adjacent hours and any lost Food contribution once. Measure both sides. Check for different rejection rates across campuses and test each adjustment separately. Start with demand only. Keep order frequency and rain experimental until they improve outcomes. A fee that fails the margin floor, an unverified entitlement, or a merchant refusal stops a real offer.

## What data is used

| Input | Source today | Interpretation and limit |
|---|---|---|
| Area and time | Selected restaurant neighbourhood and sitting. Sample counts vary across Koramangala, Indiranagar and Church Street. | Use confirmed group orders for that sitting at a consistent number of hours before service. Compare the same weekday and time in four preceding weeks. Orders are a demand signal. Confirm spare tables with each café. |
| Weekly orders | Enter a mean, enter four weekly counts or open **Import area counts** for a CSV. | Counts are local scenario inputs unless supplied by an operator. No location tracking or hidden Swiggy order feed. Exclude refunds, cancellations and duplicates upstream. A future contract needs comparable coverage and timestamps. |
| Weather | **Check forecast** requests [Open-Meteo](https://open-meteo.com/en/docs) for a public area centre and selected date. The browser sends no account, address, cap or guest details. A normal network request exposes the connecting IP. | Use hourly probability of precipitation above 0.1 mm. 4 pm uses the hour ending 16:00 IST. 5:30 pm uses 18:00 IST. Rain may affect attendance, but its magnitude and direction need testing. A missing forecast gives zero adjustment. A manual percentage is labelled. Refresh after 30 minutes. Review [use terms](https://open-meteo.com/en/terms) before commercial use. |
| Order frequency | Manual count of completed orders over 90 days, default zero. Optional Swiggy Food import on localhost. | Give a small repeat-order benefit. No penalty for opting out. A limited sample is a lower bound. Neither Food delivery frequency nor any saved address identifies dining demand. |
| Affordability | Half the median public Dineout price for two, compared with a shared meal reference. [Nine Bengaluru snapshots](Bengaluru_sources.csv) give ₹400 per person in Koramangala and ₹625 in Indiranagar. Church Street has one observation, so it uses all nine. | This measures a gap in menu affordability. It does not estimate a student’s wealth. The ₹350 reference is an example. Replace it with an aggregated campus meal survey. Do not use postcode income, device price, individual spending ceiling or personal demographics. The venue sample is small and selected. |

**CSV format.** Save as UTF-8. Replace the dates with the selected date and its four prior weeks. Use one area code from `bengaluru` (Koramangala), `indiranagar`, `church`, and either `16:00` or `17:30`. All five counts must share one lead time. A count below 10, extra fields, missing weeks or duplicates reject the import, leaving the previous inputs unchanged. These safeguards do not authenticate the file. Do not supply customer-level records.

```csv
area,date_ist,time_ist,lead_hours,orders
bengaluru,2026-12-24,16:00,48,60
bengaluru,2026-12-17,16:00,48,38
bengaluru,2026-12-10,16:00,48,42
bengaluru,2026-12-03,16:00,48,40
bengaluru,2026-11-26,16:00,48,40
```

## How the pricing rule works

[The pricing code](menu.js) uses basis points. 100 basis points equal one percentage point. All coefficients and cutoffs are test settings. No research source estimates these values.

1. Start at 750 basis points. Add `round(600 × (1 − latest / usual))` limited to −350 through +250. Ignore this component for a manual average below 10. For 30 versus 40 the addition is 150.
2. Add two basis points per rupee by which the median meal exceeds the shared benchmark, bounded by 0 and 150. For ₹400 versus ₹350 add 100. Add `floor(10 × completed90 / 3)`, up to 100. Subtract `round(1.5 × precipitation probability in percent)` when available. Constrain the total to 0–1,200.
3. Base the saving on the least expensive listed main per diner, plus the selected package’s drinks and shared side. The base is stable when the host edits choices. At Truffles this gives 4 × (₹200 + ₹90) + ₹260 = ₹1,420. The ₹142 result at 10% rounds down to ₹140. Cap the award at ₹45 per person and round down to ₹5. Exclude cake, guest extras and delivery.
4. Initially assign 30% of the saving to the platform rounded down to ₹5. The café covers the rest. Test the highest possible payment against Swiggy’s contribution floor of ₹15 per Party spread or ₹5 for smaller bundles. Test the café’s lowest possible sales and highest ingredient cost independently against ₹100. If needed shift up to ₹25 of existing funding to the café within its assumed allowance. If either side fails, try ₹5 less. Suppress a package if even list price cannot pass. Only the final maximum is compared with the host cap.
5. A table extra uses 2.4 times the rate, capped at 28%, rounded down to ₹5. The platform share is 15% of the extra discount rounded down to ₹5. Show each extra only once, within remaining budget and with positive marginal contribution on both sides under the assumed fee schedule. **No rate changes after invitation.** The demo quote expires in 15 minutes. A changed menu needs a fresh invitation.

The separate [calculator](lab.html#finance) stress-tests the original ₹140 award and the split. It intentionally reports a failed quote before the planner searches for a smaller one. The [campus control](ordinary.html) and [matched planner](planner.html#study) use the same base offer, so the usability test holds prices constant.

## Swiggy MCP explained

**Why use it here?** A host can do arithmetic offline. Only Swiggy can return its current listing, deal identifiers and available times for an authenticated account. A generic restaurant search cannot establish Swiggy-specific eligibility. The Model Context Protocol (MCP) gives the local app a defined way to ask Swiggy for these facts. Food history is a separate optional input. The local price rule runs independently of the connection.

| Where the host is | What the app asks for | Decision this supports |
|---|---|---|
| **Live Dineout → Connect Swiggy → Search Dineout** | [search_restaurants_dineout](https://mcp.swiggy.com/builders/docs/reference/dineout/search_restaurants_dineout/) with query and area centre. Request the restaurant display tool if offered. | Use returned restaurant IDs and show offers, including bank labels. The host’s budget stays local. |
| **Select restaurant → Restaurant & payment offers** | [get_restaurant_details](https://mcp.swiggy.com/builders/docs/reference/dineout/get_restaurant_details/) when available. Use the returned restaurant ID and coordinates. | Show terms, walk-in or prebooking labels and cover details. Stop on an outlet mismatch. |
| **Select day and time** | [get_available_slots](https://mcp.swiggy.com/builders/docs/reference/dineout/get_available_slots/) for the selected venue and date. Keep each slot’s own deal, item, ticket and slot identifiers. | Exclude past or sold-out slots. Block paid, uncertain, One-only and incomplete deals. A free reservation still has a meal bill. A slot alone does not confirm seats for this party. |
| **Preview invite** and **Simulate café acceptance** after a connected selection | Read details and availability again. Require a match on the time, identifiers, fee, percentage, restrictions and displayed deal terms. | Stop if the original check is five minutes old, the service is unavailable or the offer changed. No table is booked. |
| **Offers → Import recent orders → Connect Swiggy Food** on localhost | After separate consent, [get_addresses](https://mcp.swiggy.com/builders/docs/reference/food/get_addresses/) returns saved options. After selection, [get_food_orders](https://mcp.swiggy.com/builders/docs/reference/food/get_food_orders/) requests up to 15 past orders. | The address ID resolves coordinates. Results span all saved addresses. Count distinct inactive, delivered or completed orders with readable dates within 90 days. Exclude cancellations, refunds, active and ambiguous records. The browser receives generic labels, opaque keys and totals. The server closes Food after the count. |

**How it connects.** Run `npm start` inside `My_Treat` and open [localhost](http://localhost:42568/). The [UI](app.js) and [offer panel](offers.js) call a [same-origin Node server](server/app.mjs). The [MCP adapter](server/dineout.mjs) uses the official protocol SDK, OAuth 2.1 with PKCE, dynamic client registration, a state-checked localhost callback, and Streamable HTTP to `https://mcp.swiggy.com/dineout` or `https://mcp.swiggy.com/food`. The browser holds an HttpOnly local session cookie. The server holds credentials in memory, discovers available tools and limits requests to the read paths above. [Food processing](server/frequency.mjs) discards address IDs and order rows after the request. No booking, checkout, payment, coupon issuance or arbitrary tool forwarding is exposed. See [Swiggy authentication](https://mcp.swiggy.com/builders/docs/start/authenticate/) and [local development versus production access](https://mcp.swiggy.com/builders/docs/start/developer/).

### What “in sync” means

The connected flow displays Swiggy terms only. It disables local awards on both the package and extras. A listing, a slot discount, a card cashback and a fee waiver have different conditions. For example, [The Pizza Bakery in Indiranagar](https://www.swiggy.com/restaurants/bangalore/indiranagar/the-pizza-bakery-indiranagar-686844/dineout) displayed instrument-specific cashback and codes. [Swiggy terms](https://www.swiggy.com/terms-and-conditions) and the actual checkout govern eligibility. Never sum advertised percentages. The sample bill counts **₹0 of unconfirmed savings**. A percentage alone cannot establish the eligible subtotal, exclusions, minimum spend, payment method, member status, cap, taxes or final payable amount.

A real launch needs a trusted server-side quote for this exact account, party, outlet, time, payment method and menu. Require a signed payable total, expiry, funding split, inventory hold and receipt reconciliation. Compare mutually exclusive confirmed totals. Show one valid price, invalidate it on any relevant change and request renewed consent. Prevent repeat redemption and reverse cancellations. Neither a browser-entered count nor this demonstration authorises spending.

### Why it matters for Food for Thought 2.0

The [official challenge](https://www.foodforthoughtchallenge.in/) weights the business case at 70% and the demonstration at 30%. It asks teams to use relevant Swiggy MCP capabilities, permits a functional or simulated prototype, and requires campus validation plus how it influenced the design. There is no basis here to claim automatic disqualification for omitting a tool or a requirement to place a real order. Demonstrate the Dineout availability check first. Then explicitly switch to the proposed campus pricing model, change demand, and show a guest selecting a dish without seeing the budget.

**Verification status.** The tests exercise the SDK using simulated OAuth and MCP responses. Weather uses simulated responses in tests. Production access, real account data, live forecast retrieval, café consent and actual attendance uplift remain unverified. Keep the prototype private. No campus responses have been invented.

## Research that changed the design

- [Google Business Profile on popular times](https://support.google.com/business/answer/6263531?hl=en-GB) describes anonymised opt-in visits and relative busyness. That supports comparing similar times. A popularity graph cannot supply completed orders, so the model accepts time-matched aggregates.
- [IIM Ahmedabad, Digital Retail Channels and Consumers 1.0](https://www04.iima.ac.in/rtc/wp-content/uploads/2024/02/Digital-Retail-Channels-and-Consumers-1.0.pdf#page=6) surveyed 35,869 consumers. Figure 3.30 reports 76% perceiving value for money in online shopping. That supports testing visible final cost alongside ease of planning. It cannot set a Bengaluru birthday discount.
- [Kearney, The rise of quick commerce, p. 7](https://www.kearney.com/documents/291362523/308218538/The%2Brise%2Bof%2Bquick%2Bcommerce-transforming%2BIndias%2Bretail%2Bconsumer%2Bbehaviors%2Band%2Bemployment%2Bdynamics-PDF.pdf/e4f8bb98-9cf7-b27b-f416-bcab1c61e12e?t=1749051545000#page=7) estimates that delivery and handling erode effective grocery discounts by about 2–2.5 percentage points. Hence the host sees all compulsory charges and the cake payer sees delivery. Grocery rates are excluded from the Dineout model.
- [Analyzing the Success Factors of Quick Commerce in India](https://jisem-journal.com/index.php/journal/article/download/4588/2160/7646) reports a 137-person correlational survey. Speed and convenience mattered and the authors did not find a significant income effect on purchase intent. This limited evidence gives no basis for individual income pricing. Test convenience and an area-wide meal benchmark separately.
