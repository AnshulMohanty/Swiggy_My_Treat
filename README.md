# Swiggy My Treat

A private Food for Thought 2.0 prototype for a Bengaluru student hosting a birthday. Set a ceiling, offer guests a choice, then pay for their picks. Keep the weekly plan separate until repeat demand is measured.

[Open the standalone preview](My_Treat_Offline.html) · [Home](My_Treat/index.html) · [Host](My_Treat/index.html#/host) · [Friend](My_Treat/index.html#/friend) · [Interactive deck](My_Treat/index.html#/deck)

## Electronic City demo

Start with **Home → How a treat works → Try this plan** or open **Host → California Burrito → Drinks for everyone**. For four people the offline sample caps the host’s payment at ₹1,462. Choose **Create invitation → Open as a friend**. Pick the fourth dish, try the cake gift, then confirm and return to the host. The host pays ₹1,362 for the four picks and drinks. The optional ₹488 cake is on the guest’s screen. No charge or reservation occurs.

On **Deck → 04**, compare quiet and busy sittings and toggle the shared nachos. The same functions produce the planning and presentation figures. The five-screen web case is a working demo. First-hand campus evidence and a final submission PDF are outstanding.

- [Guide, unit economics and MCP map](My_Treat/Electronic_City.md) · [29 outlet sources](My_Treat/Electronic_City.csv) · [Ledger](My_Treat/Electronic_City_finance.csv)
- [Home](Previews/Home.png) · [Phone](Previews/HomeMobile.png) · [Discovery](Previews/ElectronicCity.png) · [Host](Previews/Host.png) · [Guest](Previews/Friend.png) · [Personal extras](Previews/FriendMobile.png) · [Final bill](Previews/HostReview.png) · [Deck](Previews/Deck.png) · [Artwork](My_Treat/Art_direction.md)

The catalogue contains 2,514 priced entries. Sixteen listings reconcile to their source counts and thirteen are partial. The delivery and directory snapshots can differ from today's in-restaurant bill. Dineout references are separate. Two known delivery kitchens support menu exploration only. Prices and ratings are dated. Discounts, bakery windows, group economics and seats are illustrative.

**Connected demo** — double-click [Start My Treat.command](Start%20My%20Treat.command) or use the commands below. Local routes are [home](http://localhost:42568/), [host](http://localhost:42568/host), [friend](http://localhost:42568/friend) and [deck](http://localhost:42568/deck). Open a menu and choose **Check Food** or **Check table time** for the read-only Swiggy workflows. In file mode the same screens use hash links. Live accounts and cross-tab invites require the local server.

## Earlier neighbourhood planner

Choose [Other neighbourhoods](My_Treat/planner.html) for the nine-restaurant planner, the campus comparison and the separate Truffles Koramangala model. The following working report and examples refer to that model.

[Financial report](My_Treat_Finance.pdf) · [Change the assumptions](My_Treat/lab.html#finance) · [Business case and sources](My_Treat/Investment_case.md)

### Test the earlier dynamic offers

Choose **Truffles → How this was calculated**. Change the latest area order count from 30 to 60 with the usual count at 40, then select **Update offers**. The demo discount moves from ₹140 to ₹75. The no-cake maximum changes from ₹1,440 to ₹1,505. Reset before trying the examples below. **Offers** also accepts weekly area totals, a campus meal reference, order frequency and an optional forecast from Open-Meteo. The initial inputs are examples.

[Offer preview](Previews/Offers.png) · [Pricing logic, research and Swiggy MCP walkthrough](My_Treat/Discounts_and_MCP.md) · [Ten pricing scenarios](My_Treat/Offer_scenarios.csv) · [Break-even comparison on page 8](My_Treat_Finance.pdf#page=8)

### Try the Koramangala example

Open **Help** for five scenarios. Use **A friend brings the cake** to jump to the guest switch.

1. Start at ₹2,000 for four. Choose **Truffles → Party spread → Preview invite**. The host has a ₹1,440 maximum without cake. Select the chicken burger and the sample picks total ₹1,380.
2. On the guest menu, turn on **Gift a cake** before confirming. The strawberry cake costs the guest ₹449 plus ₹39 delivery. Only the guest pays this ₹488. The host can spend up to ₹620 on extras, or leave the balance untouched.
3. Try adding **Brownie bites** and **Paneer tikka**. The host total becomes ₹1,735. Under **Review café checks**, try the bakery delay to see acceptance blocked.
4. For the other payer, return to the planner and turn on **I’ll buy cake → Change cake**. Choose Strawberry cream. The host maximum becomes ₹1,928. The same guest choices bring the host bill to ₹1,868. The guest cannot add a duplicate cake.
5. The original ₹1,960 maximum uses the restaurant’s own ₹520 chocolate cake. Use **Help → Four at Truffles** for this version. The finance report compares all cases on page 7.

All bakeries, routes, fulfilment terms, delivery times and prices are simulations. The nine original restaurants use separate route fixtures. Electronic City uses a shared simulated delivery zone. The guest toggle appears when at least one cake qualifies and the host did not select one.

## Run the connected version locally

On macOS double-click [Start My Treat.command](Start%20My%20Treat.command). Alternatively, from this directory with Node 22 or newer, run the following. Skip the install line if the dependencies are already present.

```sh
cd My_Treat
npm ci --ignore-scripts
npm start
```

Open [localhost:42568](http://localhost:42568/). Use **Swiggy MCP → Open Swiggy Dineout → Connect Swiggy** to try authenticated search and available times. Complete sign-in only on Swiggy. The server also enables a one-use guest link on this computer. Stop with Control+C.

In the earlier planner, Dineout MCP reads listings, published deal terms, covers and availability. The selected slot and deal are checked again before invitation and simulated acceptance. The connected planner uses a sample list-price menu and credits ₹0 of unverified offers. It cannot establish a final Swiggy bill. **Offers → Import recent orders** separately authorises Swiggy Food to count recent completed orders. It reads at most 15 past orders across addresses, so the count can be incomplete. No booking, payment, coupon redemption or café endorsement is implied.

The SDK and weather paths have been exercised with simulated responses. Live account sign-in and external forecast access remain unverified in the build environment.

## Check the evidence

- [Build and test guide](My_Treat/Build.md) and [decision history](Decision.md)
- [Bengaluru venue and dish sources](My_Treat/Bengaluru_sources.csv) and [19 financial scenarios](My_Treat/Table_economics.csv)
- [Timed campus test](My_Treat/study.html), [protocol](My_Treat/Fieldwork.md) and [comparison menu](My_Treat/ordinary.html)

[Desktop](Previews/Desktop.png) · [Mobile](Previews/Mobile.png) · [Combos](Previews/Combos.png) · [Guest](Previews/Guest.png) · [Cake options](Previews/Cakes.png) · [Guest gift](Previews/Gift.png) · [Bill](Previews/Review.png) · [Funding](Previews/Funding.png)

No first-hand campus results or merchant agreements have been recorded. The [official challenge](https://www.foodforthoughtchallenge.in/) asks for campus evidence. Keep materials private under the competition's publication rules. The brief specifies a business PDF of up to five slides and an accessible prototype video link. The [entry form](https://tally.so/r/o9RLeO) lists 22 December 2026 at 11:59 pm IST. This working financial report is for the team only.
