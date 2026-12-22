# The equal-discount campus test

**Objective.** Test whether a spend ceiling makes a student confident enough to send an invitation. A positive result is evidence for the planning experience. It does not establish incremental sales. The [competition](https://www.foodforthoughtchallenge.in/) requires campus-level research and how it changed the proposal. No results have been invented.

## 1 · Recruit and listen before showing a screen

Speak privately to willing students from the same campus, including day scholars and residents. Aim for 12–20 if available. Report actual participation, recruitment method, refusals and dates. Avoid recruiting only organisers or using a team member as a respondent. Record an anonymous number only. Use a separate interview note for any quote with permission.

- “Tell me about the last time you paid for a meal for friends or considered doing it. How many people were there? What was your limit before the meal? How much did you finally spend?”
- “How did you choose the place? What did you do next? Did anyone join or drop out? Was a plan changed, cancelled or moved to another app? Why?”
- “What did the restaurant actually offer? If you already had a successful solution, what was it?” Ask to view a redacted receipt only if volunteered. Keep recalled spend separate from verified payments.

If there is no recurring issue in these accounts, document that. The strongest negative signal is “I already know the combo and it takes 30 seconds.”

## 2 · Hold menus and prices constant

Use the [private timer and response sheet](study.html). Open it in a browser, enter a non-personal campus code and keep the facilitator tab out of view. The tool assigns two A and two B in random order per block of four. It opens one menu in a new tab. Start when ready to show the menu, return immediately after the final answer and stop. Allow for tab switching time equally in both groups. Score only after the participant has finished. Each export contains all responses from this tab, so use the most recent export per session. Save before refreshing or closing. A timeout records 180 seconds and a blank maximum. No automatic upload occurs.

For a manual test, shuffle equal numbers of cards labelled A and B before recruitment. Give each participant one arm. Use a real stopwatch and allow a calculator in both arms. Do not train the first group, then retest them as the second. Neither arm places orders.

- **A · ordinary** — show [the same café’s ordinary menu](ordinary.html). It is a constructed control with identical terms, not an actual Swiggy screen.
- **B · treat** — open [the matched study version](planner.html#study), ₹2,000 for four with a restaurant cake. Keep the restaurant cake for this test. Use a fresh reload for each participant with the Truffles demo already open, mixed menu, restaurant cake and both 4.5+ filters off. The ordinary menu has identical prices and discounts. Do not show them the answer key.

Read the same script to both groups.

> “You are treating four people, including yourself. Your total limit is ₹2,000. Choose the most complete menu everyone can freely order from, with a cake and a choice for a vegetarian friend. What is the most you could have to pay?”

When they choose, say **“One more friend is coming. Keep all five, the cake and the ₹2,000 cap. Choose the most courses you can guarantee. One guest adds fries. How much could you owe at most, who owes for the fries, and would you send this plan or keep looking?”**

Start at the first reveal and stop at the final answer. Stop at 180 seconds and mark incomplete. Do not coach. For the controls let participants answer verbally or show a draft invite. In B they can preview it. Do not actually send an invitation.

**Key for the facilitator.** Four can choose Party spread at ₹1,960 maximum. Five can choose mains and a side for ₹1,855 including the cake. They can pick vegetarian items. Fries are ₹90 on the guest's check. A cheaper menu with fewer courses fails the specified task. Use the maximum for the score, even when individual choices cost less. Both arms offer the same discounts. Measure any demand for upgrades in a separate test.

## 3 · Record and interpret

Keep the raw export. For the Python audit, copy the exported rows into [campus.csv](campus.csv) under its existing header, one row per participant, without duplicating older exports. For manual tests use the same columns. Use arm `ordinary` or `treat`. Enter 2000 for budget, 1855 for answer key and the participant's reported maximum in whole rupees. Use 1 or 0 for the three binary columns. Set all_guests_served to 1 only for the correct five-person menu, cake and dietary choice. Record zero on refusal to send. Leave the maximum blank on timeouts. Assign unique IDs across arms. Never enter account details.

From this folder, `python3 audit.py` prints results and also reproduces the listing exercise. A successful plan requires all conditions within 180 seconds, correct maximum, correct guest coverage, correct extras rule and willingness to send. Timeouts and missing answers remain in the denominator. Report each component as well as overall success. Time among successes can be misleading when slow participants fail.

**Slide sentence.** “On [date] at [campus], [B successes/B shown] using My Treat and [A successes/A shown] with the same plain menu got the maximum right, understood extras and would send a valid plan within three minutes. [Observed issue] led us to [specific change].” Do not claim statistical significance or describe this as paid conversion. Report if the feature loses.

**Changes to make depending on evidence**

- If people expect to pay the maximum regardless of picks, show “Actual order” and “Most I can owe” on separate lines.
- If it takes longer to select than to call the café, simplify the first screen to budget, people and one suggested menu.
- If private pricing matters little but birthday cake rules matter, lead with a confirmed cake policy and total.
- If people prefer the ordinary menu and already understand its maximum, pitch a simple fixed set in Dineout or drop the case. Do not claim a validation win.

## 4 · Restaurant proof

Approach a manager at a nearby café. Ask about one real slow weekday hour. “For four, five and six guests, which two vegetarian choices and one other dish could everyone freely pick at the same time? What is the final per-dish price with every compulsory charge? Is there a cake, booking or minimum-spend rule? Can you honour the quote if everyone chooses the expensive dish and handle any add-ons on a separate bill?”

Then ask how many comparable seats normally fill, likely incremental labour, opportunity cost, existing reservation charges and the **maximum fixed fee they would actually pay for a new attended group**. Do not anchor them with a model number. Record a refusal. Confirm permission before naming an outlet in a pitch. A written quote with conditions is stronger than a general expression of interest. A listing alone does not authorise a price.

## 5 · Separate recommendation test

Randomise whether the host sees the suggested shared plate after locking picks. Make the plate available at the same price in both versions. Capture starts, opt-ins, revised totals, declines, cancellations and contribution per eligible party. Ask who they think is paying. Treat a rise in spend with lower contribution or more confusion as a failed test.

The modelled headroom example uses Truffles, four diners, ₹2,000, both rating filters off, cake on and the mixed menu. Choose Tandoori Chicken Burger for the invited guest. Other seats use sample picks. The host owes ₹1,900 and can deliberately lock choices and add one ₹100 shared side. The ₹90 individual side is a separate guest decision.

Keep the evidence separate from the financial model. [Food for Thought 2.0](https://www.foodforthoughtchallenge.in/) calls for primary research and what changed. No student responses or café agreement have been supplied.
