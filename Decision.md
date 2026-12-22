# Why we chose My Treat for Food for Thought 2.0

**22 December 2026 · Product and finance review · Private working paper**

**Build the Dineout prototype. Defer rollout.** One student wants to tell friends “pick anything here, it’s on me” and still know the maximum bill before sending the invitation. Test that promise against an ordinary menu at exactly the same prices. If it fails, the case should change.

[Swiggy’s competition brief](https://www.foodforthoughtchallenge.in/) gives the business case 70% and the prototype 30%. It calls for primary campus evidence, an account of how that evidence changed the design, and a walkthrough using relevant Swiggy MCP capabilities. Winning last year tells us little about this year's demand. The useful comparison is what each proposal must prove for a student, a restaurant and Swiggy.

## Why we retired the earlier ideas

### 1. Hostel Club asked a single experiment to prove three businesses

A prepaid mess replacement, a weekly nutrition planner and a paid campus organiser each have different customers, risks and costs. Prepayment alone cannot show that a kitchen cooked less food. The mess would need to accept cancellations before prep, then measure avoided portions. A weekly protein promise needs reliable portion data and future checkout prices. A captain adds training, supervision and recurring costs before there is proof of repeat demand.

The financial case also changes sign under a reasonable sensitivity test.

- The original draft used ₹708 as Food Delivery average order value. In the [Q2 FY27 shareholder letter, filing mirror](https://financialfilings.com/filings/swiggy-limited/interim-quarterly-report/2026/74462321/) that figure is for **Instamart**. Multiplying it by a food segment contribution margin does not give contribution on a student order.
- The model assumed 35% of participants would otherwise order on Swiggy that evening. The [IIT Madras survey](https://www.t5eiitm.org/insti-food-survey-2022-general-and-nutrition/) measures ordering habits. Weekly order frequency cannot tell us which orders this event replaces.
- The source model also assumes those displaced orders lose money. In its Mumbai ₹169 scenario, about ₹247 of the +₹166 expected value per offer comes from counting hypothetical avoided losses. Set that credit to zero, leave the other assumptions in place and the estimate falls to **about −₹81 per offer**, before the monthly retainer. This sensitivity check uses the archived calculation in `archive/Dinner_Drop/model.py` in the original workspace. Neither number measures Swiggy's actual profitability.

Keep the budget constraint and the ability to say “this won't fit.” Revisit delivery if a campus can supply matched nights, order-level margins, permitted handoffs and actual kitchen commitments.

### 2. Dinner Drop solved dispatch before proving anyone wanted to switch

A genuine meal gap exists at some residences. [BMSIT’s FAQ](https://bmsit.ac.in/hostel-facilities.php) describes a Sunday gap. That establishes a time to investigate. A student who already pays for delivery may value choosing the restaurant and timing more than a small reduction in fees. The proposal asks that student to order early, choose from a limited menu, wait for a common window and collect downstairs.

The logistics savings depend on paid orders at the same kitchen and stop. An extra pickup or rider can erase the margin. Swiggy also loses some ordinary orders and bears underfill risk. A list of interested residents cannot settle any of those questions. Reopen this option only with observed paid switching, repeat usage, measured fulfilment cost and higher total contribution per residence after displacement.

### 3. The nearby alternatives have weaker product tests

[Existing group bill splitting](https://hospitality.economictimes.indiatimes.com/news/operations/food-and-beverages/district-by-zomato-launches-splitpay/131673078) helps when everyone owes a share. A birthday host deliberately wants to pay. Campus lunch preordering depends on counter throughput and campus integration. Fixed buffets and café packages are credible substitutes for My Treat. Include them in interviews and ask when students already have an easy answer.

## Why this is the next experiment

A [Delhi student's account](https://www.reddit.com/r/delhi/comments/1t1zt4u/birthday_treat_location/) describes planning for four on ₹2,000–₹2,500 and eventually spending ₹1,716 using District. They succeeded. That gives us a planning occasion and a competing journey, with no evidence of prevalence or overspending. In our [47-listing convenience sample](My_Treat/listings.csv), a cost-for-two estimate cannot tell a host what a fifth person may choose or whether a cake is covered.

In the proposed experience, Dineout supplies restaurant discovery, advertised offers and available times. [The pricing and MCP guide](My_Treat/Discounts_and_MCP.md) explains the separate campus offer and its experimental cost. A café must separately commit to food, portions, compulsory charges and separate extras. In the Bengaluru demo, four mains at up to ₹240 each, cake, coolers and wedges total at most ₹1,960 after ₹140 off. Actual choices bring the bill to ₹1,900. Only then can the host add a ₹100 plate. A fifth guest changes the best offer to ₹1,855 with cake and wedges. The host reviews the new menu. A guest can accept a ₹90 side on their own bill. A no-fit result stops the invitation. The same-price comparison menu includes the same discounts to isolate the value of planning.

**The business test** is whether the experience brings an additional attended group into a quiet slot. Compare restaurant contribution after food, labour and lost regular trade with Swiggy's costs and displaced contribution. A mutually profitable fee exists only if the former exceeds the latter across the same period. Never use the full bill as platform revenue.

| Evidence needed | What would change the decision |
|---|---|
| [Campus test](My_Treat/Fieldwork.md) with the same prices in both arms | If students do equally well with the plain menu, simplify to a set package or stop. Record a specific change and the actual counts. |
| One café willing to honour every choice and issue separate checks | Without explicit terms, display the venue for discovery only. Never describe a live reservation slot as a covered menu. |
| Matched quiet periods, including no-shows and displaced trade | Pause if either side loses money or a host is charged over the agreed ceiling. |

**Funding update.** The [Bengaluru scenario](My_Treat_Finance.pdf) caps the platform discount using the most expensive possible mix. It suppresses any package that would breach the authorised café allowance or fail either contribution floor. The [calculator](My_Treat/lab.html#finance) demonstrates these trade-offs.

**Current evidence boundary.** No team campus results, merchant agreement or realised margins have been supplied. [Investment case](My_Treat/Investment_case.md) contains the detailed pilot. [Build guide](My_Treat/Build.md) describes what can be demonstrated locally.
