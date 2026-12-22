# My Treat · Local MVP and demo guide

**22 December 2026 · Private Food for Thought 2.0 prototype**

## Start here

Use Node 22+ and npm. From this directory, run `npm ci --ignore-scripts` once on a clean machine, then `npm start`. The current workspace already contains the installed dependencies. Open [the local app](http://localhost:42568). Use localhost exactly. If the port is taken, use `PORT=42569 npm start` and open that port. Stop with Control+C. The server binds to loopback only.

Open [index.html](index.html) for a direct preview using local assets. The sample journey works without a server. Live discovery and a one-use guest link require localhost. Use [the unit economics calculator](lab.html#finance) to change fees and costs. See [the fieldwork guide](Fieldwork.md) for a same-price comparison.

## Electronic City

Use [the current walkthrough](Electronic_City.md) for Home, Host, Friend and Pitch Deck. Local routes are `/`, `/host`, `/host/0`, `/friend` and `/deck`. Local files use `#/host` and equivalent hashes. [studio.js](studio.js) handles the two roles, [party.js](party.js) builds combinations and checks contributions, and [story.js](story.js) runs the tour and the scrolling pitch. [studio.test.mjs](test/studio.test.mjs) checks catalogue completeness flags, cross-tab invitations, filters, pricing and both MCP read paths. Run `node reproduce.mjs` for the [new ledger](Electronic_City_finance.csv) and [source register](Electronic_City.csv).

## Earlier Koramangala and Bengaluru planner

Open [Other neighbourhoods](planner.html) for the flows below. The earlier financial report and campus test use these fixed packages.

[See the offer walkthrough and source notes](Discounts_and_MCP.md). Each example below uses the initial Koramangala demand sample where applicable, 4 pm, no forecast and no account history. Select **Offers** to try other local counts, import a CSV, change the campus reference, check weather or import a limited order count through an independent Swiggy Food login. See [ten comparisons](Offer_scenarios.csv) and page 8 of the finance note. The local offer calculation is disabled on a Swiggy slot.

| Try this | What to expect |
|---|---|
| Keep ₹2,000 and four people, then turn on I’ll buy cake. Select Truffles in Koramangala. | See Party spread at ₹1,960 maximum. All four can order the ₹240 main. Changing to Mains & coolers costs up to ₹1,725. Tap Edit mains to remove and restore the chicken option. |
| With all three mains and Party spread selected, open Preview invite. Choose the Tandoori Chicken Burger. | Three other seats use editable sample choices. Host pays ₹1,900 after ₹100 from the café and ₹40 from Swiggy. Optional small fries cost the guest ₹90 on a separate bill. |
| Add Classic fries for ₹100. | The shared fries bring the host to ₹2,000. Remove them to change meals. Replacing every main with the most expensive one leaves too little room and hides that plate. |
| Review café checks and open Demo economics. | Inspect quantities, separate checks and contribution. Simulate expiry or unavailable stock. Neither permits a substitution or charge. |
| Add a fifth person at Truffles. Keep cake, ₹2,000 and all three mains. | Review a smaller combo with wedges at ₹1,855. Six fit at ₹1,840. Seven need a change. |
| Turn on Restaurant 4.5+ and Dishes 4.5+ in the list. | The first checks venues, the second checks all included items against delivery ratings for that outlet. The 4.4 All American Veg Burger drops out. Unrated covered items and the unrated private extra are excluded. |
| Open Help and select the vegetarian plan. | See a ₹3,000 plan in Indiranagar for six. Change location, sort by price, search for a dish or change the budget. The Help menu contains five examples. |

Cake is off initially. Try **Help → A friend brings the cake**, then **Gift a cake** on the top right of the guest menu. The assigned guest can choose one eligible cake. Their private extra and cake are added to their own total. The host sees the charge split after confirmation. In the alternative flow the host turns on **I’ll buy cake** and uses **Change cake** at the selected venue. A restaurant cake stays on the meal invoice. A bakery charge includes delivery on a separate check and counts once against the chosen payer. Changing venues clears an external selection.

**Timing model.** [cake.cjs](cake.cjs) uses illustrative route lengths indexed by outlet and mock prep and travel times. Outside cakes need permission, 2 km or less and the entire arrival interval within five minutes of a sitting. The restaurant holds early arrivals. The food target equals the chosen sitting. Past order cutoffs, unverified scores in strict mode and missing live route data block the option. Recheck before acceptance. The delay button simulates a 12-minute slip. A real pilot needs a kitchen readiness signal, current route estimates, a bakery stock hold, venue consent and a cancellation process.

**Suggestions.** Once the group has picked, six possible extras compete for the remaining budget. Add any eligible combination, one of each. A separate guest charge never consumes the host budget. The model assumes individually negotiated increases in the platform fee. See the [finance PDF](../My_Treat_Finance.pdf), page 7.

A veg symbol gives no allergy assurance. Displayed ratings and estimates are dated snapshots. All-in prices, menu availability, food photographs, discounts and settlements are illustrative. [Venue sources](Bengaluru_sources.csv) and [the business case](Investment_case.md) identify inputs. There is no real charge, booking or offer. Reloading returns to the starting example.

### Try the second tab

With the server running, select **Create local invite link** on the preview. Open the one-use invitation in another tab or a private browser on this computer. The original tab polls for the guest’s answer. The menu travels without dish prices or budget. The invited guest explicitly accepts the extra charge. Other seats use editable sample choices, including the host. The separate page stays on the guest side after answering. The preview inside the host tab is for demonstration only. Keep that tab with the host.

Links live in memory for 15 minutes or until answered or closed through the planner. Anyone holding the link on this machine can answer once. No SMS, WhatsApp, guest account, public networking or payment service is involved. Use nicknames. Restart the process to discard all sessions.

## Use Swiggy Dineout MCP

1. On localhost, open **Live Dineout** or the search icon. Choose the Swiggy MCP tab, area and starting date. Connect Swiggy redirects to the Swiggy consent screen. Complete sign-in there, outside the recording. Never share an OTP, callback URL or token.
2. After the redirect, use one search term such as café or Italian. The client calls [search_restaurants_dineout](https://mcp.swiggy.com/builders/docs/reference/dineout/search_restaurants_dineout/) with the chosen neighbourhood's coordinates. Coordinates are fixed neighbourhood centres, independent of GPS. If the server advertises the optional restaurant widget tool, it receives the ordered results. The UI displays local cards from the search data.
3. Select a restaurant. If supported, [get_restaurant_details](https://mcp.swiggy.com/builders/docs/reference/dineout/get_restaurant_details/) returns the restaurant’s deals. The app then calls [get_available_slots](https://mcp.swiggy.com/builders/docs/reference/dineout/get_available_slots/), using the exact search ID and resolved coordinates. Browse returned dates client-side, up to seven days. Dates and times are in India. Expired, sold-out and zero-inventory entries are filtered. A time without a clearly free reservation deal cannot be chosen. A paid deal shown alongside a free one remains outside the demo. A free reservation can still involve a paid meal.
4. Choose a free time to carry its restaurant and time into the sample planner. **No seat is held.** Availability cannot establish capacity for this party, menu prices or merchant approval. The product labels that boundary on the planner and invitation. Selection excludes One-only, paid or unclear covers. A fresh check is required after five minutes. The same slot and deal must still be available before invitation and simulated acceptance. An advertised percentage has no guaranteed cash value in the sample menu. Use Live Dineout → Disconnect to close the local session. This clears in-memory access here. It does not revoke the wider Swiggy account.

**Implementation.** [Server](server/start.mjs) → [same-origin handlers](server/app.mjs) → [MCP client](server/dineout.mjs). The SDK uses Streamable HTTP to `https://mcp.swiggy.com/dineout`, OAuth authorization code with PKCE, dynamic client registration and a state-checked callback at `http://localhost:42568/callback`. The callback uses the running port. The browser receives an HttpOnly local session cookie. The server keeps OAuth credentials in memory and discards idle sessions after one hour. Swiggy access is limited to discovery, terms, availability and an optional, separately authorised [Food history count](server/frequency.mjs) via the Food MCP endpoint. A successful count closes Food and leaves the Dineout session alone. Swiggy's OAuth scopes are broader than those actions. The application has no tool route for a booking, order or charge.

See the [developer quickstart](https://mcp.swiggy.com/builders/docs/start/developer/), [authentication reference](https://mcp.swiggy.com/builders/docs/start/authenticate/) and [Dineout catalogue](https://mcp.swiggy.com/builders/docs/reference/dineout/). If consent fails, check localhost, network access, account eligibility and exact callback address, then reconnect. If you have no results, change the term or neighbourhood. The demo never presents sample inventory as a Swiggy response.

## Verification and reproduction

From this directory run the following.

```sh
npm test
node reproduce.mjs
python3 audit.py
```

The tests exercise independent rating filters, dynamic offers, privacy, forecast expiry, CSV validation, live deal changes, budget arithmetic, time limits, shared links, simulated kitchen decisions, financial scenarios and the real MCP SDK against simulated OAuth and JSON-RPC endpoints. The exhaustive check visits 719,165 allowed main selections across the nine sample outlets, sizes, diets, rating filters, cake options and packages. It checks the cap and contribution floors under the coded assumptions. It does not establish actual inventory or willingness to pay.

[reproduce.mjs](reproduce.mjs) rebuilds the nine-restaurant source table, [ten pricing cases](Offer_scenarios.csv) and [19 financial scenarios](Table_economics.csv) from the same JS functions as the prototype. The Python audit separately checks the older 47-venue research set and any new campus rows. The campus sheet starts empty. The PDF uses an editorial layout in [Finance.swift](Finance.swift). On macOS run `swift Finance.swift` here to rebuild the nine pages. The printed examples must be reconciled manually if assumptions change. From the repository root, `python3 package_mvp.py` rebuilds both offline HTML and ZIP using the listed files only.

**Validation limits.** Local desktop and mobile previews were inspected in WebKit. Chromium startup and the loopback listener were blocked in the build environment. A live account session, forecast service and hosted results remain unverified. Typography uses locally bundled Geist under the [OFL](assets/OFL.txt). Generated food images and the Swiggy-style design illustrate this independent competition entry.

**Before any real trial.** Verify students, obtain written prices, inventory, expiry and separate-check terms per café and sitting. Recompute the maximum on a trusted server, freeze the agreed version, check the exact party size, handle substitutions and require explicit authorisation for any booking. Reconcile receipts before charging fees for attended groups. Measure displaced business as well as incremental attendance. See the [investment case](Investment_case.md).
