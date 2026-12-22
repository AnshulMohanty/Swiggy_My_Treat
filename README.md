<div align="center">

<img src=".github/assets/banner.svg" width="100%" alt="My Treat: Your treat. Their pick.">

### host the birthday treat. let the squad pick. never get jump-scared by the bill. 🎂

<p>
  <a href="https://anshulmohanty.github.io/Swiggy_My_Treat/"><img src="https://img.shields.io/badge/LIVE_DEMO-try_it_now_→-FF5200?style=for-the-badge&labelColor=181922" alt="Live demo"></a>
  <a href="#-swiggy-mcp-the-real-data-layer"><img src="https://img.shields.io/badge/SWIGGY_MCP-Dineout_+_Food-FF5200?style=for-the-badge&labelColor=181922" alt="Swiggy MCP"></a>
  <a href="https://anshulmohanty.github.io/Swiggy_My_Treat/#/deck"><img src="https://img.shields.io/badge/PITCH-interactive_deck-FFAD7C?style=for-the-badge&labelColor=181922" alt="Pitch deck"></a>
</p>
<p>
  <img src="https://img.shields.io/badge/Food_for_Thought-2.0-BA3A00?style=flat-square" alt="Food for Thought 2.0">
  <img src="https://img.shields.io/badge/Node.js-22+-006D4D?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node 22+">
  <img src="https://img.shields.io/badge/MCP_SDK-1.32-181922?style=flat-square" alt="MCP SDK">
  <img src="https://img.shields.io/badge/frameworks-zero-FFD66B?style=flat-square" alt="Zero frameworks">
  <img src="https://img.shields.io/badge/made_in-Bengaluru-FF5200?style=flat-square" alt="Made in Bengaluru">
</p>

**[🚀 Live demo](https://anshulmohanty.github.io/Swiggy_My_Treat/)** &nbsp;·&nbsp;
**[🧑‍🍳 Host a treat](https://anshulmohanty.github.io/Swiggy_My_Treat/#/host)** &nbsp;·&nbsp;
**[🎁 Join as a friend](https://anshulmohanty.github.io/Swiggy_My_Treat/#/friend)** &nbsp;·&nbsp;
**[📊 Interactive deck](https://anshulmohanty.github.io/Swiggy_My_Treat/#/deck)**

</div>

<br>

## 🫠 the problem, in one group chat

> **you:** guys it's my bday, treat's on me 🥳 order whatever<br>
> **friend 1:** fr?? 😳<br>
> **friend 2:** *orders the ₹600 platter*<br>
> **you, at the bill:** 🧍

Every college birthday treat has the same plot twist. You want to say **"pick anything, it's on me"**, but you have **₹2,000 and four friends**, and no menu tells you what the table will actually cost until it's too late.

A real Delhi student [planned exactly this](https://www.reddit.com/r/delhi/comments/1t1zt4u/birthday_treat_location/): four people, ₹2,000–2,500 budget, a lot of anxious maths. Cost-for-two estimates can't tell a host what a fifth person might order, or whether the cake is covered.

## 💡 why we built this

Treating your friends on your birthday is basically a campus ritual. The maths behind it is brutal, and nobody talks about it.

<img src=".github/assets/cliff.svg" width="100%" alt="Five friends ordering the priciest dishes cost ₹1,977.50 and fit ₹2,000; six friends ordering the cheapest cost ₹2,073, ₹73 over.">

A "cost for two" estimate can't see that cliff, so the host only finds it at the bill. We built the one thing that can: a menu that knows the **worst case** before the invite goes out.

**🪦 the idea graveyard.** We killed two ideas before landing on this one.

| idea | verdict |
|---|---|
| 🏠 **Hostel Club**: a prepaid mess replacement | ❌ It tried to prove three businesses with one experiment. Once we stopped counting hypothetical "avoided losses", the model flipped to about **−₹81 per offer**. |
| 🛵 **Dinner Drop**: batched hostel dinner delivery | ❌ It solved dispatch before proving anyone would switch. One extra pickup or rider wipes out the margin. |
| 🎂 **My Treat**: a guaranteed group treat at a café | ✅ One occasion and one promise, testable at a single café at the same prices. |

<sub>Full reasoning in the [decision log](Decision.md).</sub>

## ✨ the fix: My Treat

**One budget for the whole table. Friends choose what they love. You know the most you'll pay *before* you invite them.**

<img src=".github/assets/flow.svg" width="100%" alt="Step 1: set the cap. Step 2: friends pick. Step 3: pay actual picks.">

- 🧮 **Worst-case-proof.** The app prices the table as if everyone orders the most expensive covered dish, so the max bill is a promise, not a guess.
- 🤫 **Budget stays private.** Friends only see what's covered. Nobody sees the number.
- 🎂 **Cake drama handled.** A friend can gift the cake on their *own* bill, and it never eats your budget.
- 🧾 **Pay for reality.** You pay for what was actually picked. In the demo, ₹100 comes back from the original max.
- 🚫 **No-fit = no invite.** If the menu can't fit the budget, the app says so before anyone gets their hopes up.

<img src=".github/assets/stats.svg" width="100%" alt="2,514 priced dishes, 29 outlets sourced, 8 Swiggy MCP tools wired, ₹0 charged">

## 💸 the money engine

> [!IMPORTANT]
> The discount isn't a flat coupon. It's priced **per table, per hour and per neighbourhood**, and it only appears if it leaves **both the café and Swiggy in profit**.

<img src=".github/assets/offer-engine.svg" width="100%" alt="Offer engine: 7.5% base adjusted by demand, price-access gap, loyalty and rain; clamped, applied to the cheapest basket, capped, split 30/70 and checked against floors. Example: 9% gives ₹120 off.">

### 📍 the signals: location, socio-economics, geo and weather

| signal | where it comes from | what it does |
|---|---|---|
| 📍 **Local demand** | Orders for the same area, weekday and sitting over the previous 4 weeks | A quiet 4 pm gets a bigger offer. A packed sitting gets a smaller one. |
| 🏙️ **Price-access gap** *(socio-economic)* | The neighbourhood's median menu price vs a campus meal reference. From 9 Bengaluru Dineout snapshots: **₹400**/person in Koramangala and **₹625** in Indiranagar, against an example **₹350** campus meal | Adds up to 1.5 pts where eating out costs more than a student's usual meal. Koramangala gets **+1.0 pt**, and Indiranagar hits the **+1.5 cap**. |
| 🗺️ **Geolocation** | Public area-centre coordinates, e.g. Electronic City at 12.8452° N, 77.6602° E | Scopes the Swiggy MCP restaurant search and the forecast. A cake bakery must be **≤ 2 km** away and arrive **within 5 min** of the meal. |
| 🌧️ **Weather** | Open-Meteo hourly rain probability for that sitting | Trims the offer when rain is likely. No forecast means no change. |
| 🔁 **Loyalty** | Optional Swiggy Food MCP import of completed orders in the last 90 days | A small bonus for regulars. Opting out never costs you anything. |

**🚫 what we refuse to use:** personal income, postcode wealth, phone model, your budget cap, or any demographics. The offer reacts to **the table's situation**, never to **who you are**.

### 🧾 where every rupee goes

<img src=".github/assets/money.svg" width="100%" alt="₹1,482 table: host ₹1,362, café ₹85, Swiggy ₹35. Swiggy's ₹118.56 fee minus offer funding, a 1% host-bill cost, support, no-show reserve and displaced orders leaves ₹29.94.">

<details>
<summary><b>☕ the café's side of the same table</b></summary>
<br>

| Café, quiet table of 4 | ₹ |
|---|---:|
| Invoice (host ₹1,362 + Swiggy's ₹35 funding) | 1,397.00 |
| ÷ 1.05 tax → revenue | 1,330.48 |
| − food cost (35% of list) | −518.70 |
| − labour | −80.00 |
| − no-show reserve | −5.00 |
| − Swiggy fee incl. 18% tax | −139.90 |
| − regular trade it would have had anyway | −250.00 |
| **= café keeps** | **336.88** |

</details>

### ⏰ same table, different hour

<img src=".github/assets/sittings.svg" width="100%" alt="Discount ₹120 quiet, ₹60 busy, ₹130 with nachos. Swiggy keeps ₹29.94, ₹49.34, ₹36.97. Café keeps ₹336.88, ₹374.97, ₹377.64.">

<details>
<summary><b>📋 the full table</b></summary>
<br>

| Per attended party | Quiet | Busy | Quiet + nachos |
|---|---:|---:|---:|
| Local orders vs usual 40 | 30 | 60 | 30 |
| Listed basket | ₹1,482 | ₹1,482 | ₹1,581 |
| Café funding | ₹85 | ₹45 | ₹95 |
| Swiggy funding | ₹35 | ₹15 | ₹35 |
| Max on the invitation | ₹1,462 | ₹1,522 | ₹1,551 |
| Host actually pays | ₹1,362 | ₹1,422 | ₹1,451 |
| Swiggy fee | ₹118.56 | ₹118.56 | ₹126.48 |
| **Swiggy keeps** | **₹29.94** | **₹49.34** | **₹36.97** |
| **Café keeps** | **₹336.88** | **₹374.97** | **₹377.64** |

</details>

### 🎯 the one number the pilot has to prove: **1.65×**

The same table earns Swiggy ₹49.34 with a ₹60 offer and ₹29.94 with a ₹120 offer. So the bigger offer has to bring in **1.65× as many attended tables** to pay for itself. No lift has been observed yet, so that's exactly what the pilot tests: **3 cafés, 4 weeks, 24 matched quiet windows** (12 with the offer, 12 without), and a hard rule of **zero unresolved overruns** on any host's bill.

<sub>**Receipts:** [unit economics guide](My_Treat/Electronic_City.md) · [line-by-line ledger](My_Treat/Electronic_City_finance.csv) · [pricing rules + research](My_Treat/Discounts_and_MCP.md) · [19 settlement scenarios](My_Treat/Table_economics.csv) · [finance report](My_Treat_Finance.pdf) · [try the live calculator](https://anshulmohanty.github.io/Swiggy_My_Treat/#/deck)</sub>

## 🔌 Swiggy MCP: the real-data layer

The app can do the budget maths by itself. Only **Swiggy** knows whether a restaurant is listed, whether it serves that dish today, and whether a table is actually free. So My Treat talks to Swiggy through the **Model Context Protocol (MCP)**, signed in as the user, using the official `@modelcontextprotocol/sdk`.

| Where in the app | Swiggy MCP tools | What it unlocks |
|---|---|---|
| **Check table time** | `search_restaurants_dineout` · `get_restaurant_details` · `get_available_slots` | Real Dineout listing, its offers, and open time slots for your party's date |
| **Check Food** | `search_restaurants` · `get_restaurant_menu` · `search_menu` | Compares the saved menu against live dishes, prices and stock |
| **Import recent orders** | `get_addresses` · `get_food_orders` | Counts your completed orders in the last 90 days to tune the offer |

```mermaid
sequenceDiagram
    autonumber
    participant H as 🧑‍🍳 Host (browser)
    participant S as 🟠 My Treat server
    participant SW as Swiggy MCP
    H->>S: Connect Swiggy
    S->>SW: OAuth 2.1 + PKCE
    SW-->>H: Sign in on Swiggy (phone + OTP)
    H->>S: Check table time
    S->>SW: search_restaurants_dineout
    S->>SW: get_available_slots
    SW-->>S: listings, deals, open slots
    S-->>H: only what the screen needs ✅
```

**Built safe by default 🔒**
- **Read-only.** There's no booking, no checkout, no payment and no coupon redemption.
- **Tokens stay on the server.** They're held in memory, and the browser only gets an HttpOnly session cookie.
- **No free-form forwarding.** Only allow-listed tools are ever called.
- **Order history never reaches the browser.** Only a count does. Addresses become opaque keys, and the Food connection closes after the count.

> [!NOTE]
> MCP features run on the **local server** (`npm start`). The live GitHub Pages demo is the static experience, so the **Check** buttons there point you to the local version. Swiggy only accepts sign-ins on approved addresses, and `localhost` is the one that works without approval.

## 🏃 run it

**Just want to see it?** Open the **[live demo](https://anshulmohanty.github.io/Swiggy_My_Treat/)**. No install needed.

**Want the full thing with Swiggy MCP?**

```sh
git clone https://github.com/AnshulMohanty/Swiggy_My_Treat.git
cd Swiggy_My_Treat/My_Treat
npm ci --ignore-scripts
npm start          # → http://localhost:42568
```

On macOS you can also just double-click **`Start My Treat.command`**. Run the tests with `npm test`.

<details>
<summary><b>🎬 demo script</b> (the exact clicks for a walkthrough)</summary>
<br>

**Electronic City (main demo)**

1. **Home → How a treat works → Try this plan**, or **Host → California Burrito → Drinks for everyone**.
2. For four people the max bill is **₹1,462**. Hit **Create invitation → Open as a friend**.
3. Pick the fourth dish, turn on **Gift a cake**, and confirm. Then go back to the host.
4. The host pays **₹1,362** for the four picks and drinks. The **₹488** cake sits on the friend's bill. Nothing is charged or booked.
5. On **Pitch Deck → The math**, flip between quiet and busy sittings and toggle the shared nachos. The deck uses the same pricing functions as the app.

**Connected (local server):** open a menu and choose **Check Food** or **Check table time** for the read-only Swiggy flows.

**Earlier Koramangala planner:** open [Other neighbourhoods](My_Treat/planner.html).

1. Start at ₹2,000 for four, then **Truffles → Party spread → Preview invite**. The no-cake max is ₹1,440, and the sample picks total ₹1,380.
2. Turn on **Gift a cake**. The guest pays ₹449 + ₹39 delivery = ₹488.
3. Add **Brownie bites** and **Paneer tikka**. The host total becomes ₹1,735.
4. To test offers, go to **Truffles → How this was calculated** and change area orders from 30 to 60. The discount moves from ₹140 to ₹75.

</details>

<details>
<summary><b>🗂️ what's inside</b></summary>
<br>

```text
Swiggy_My_Treat/
├── My_Treat/                  # the app
│   ├── index.html             # home · host · friend · deck (hash routes)
│   ├── studio.js  party.js    # main experience + invite logic
│   ├── plans.js   menu.js     # worst-case pricing + menus
│   ├── offers.js  cake.cjs    # dynamic offers + cake routing
│   ├── catalog.cjs            # 2,514 priced dishes across 29 outlets
│   ├── planner.html  lab.html # earlier planner + finance calculator
│   ├── server/                # Node server + Swiggy MCP adapters
│   │   ├── dineout.mjs        #   OAuth + Dineout tools
│   │   └── frequency.mjs      #   Food tools + order-count privacy
│   ├── test/                  # node --test suites (UI, MCP, studio)
│   └── *.md / *.csv           # research, sources, unit economics
├── Previews/                  # screenshots
├── My_Treat_Finance.pdf       # financial report
├── Decision.md                # why this idea won the internal shootout
└── Start My Treat.command     # one-click local launch (macOS)
```

**Receipts:** [build & test guide](My_Treat/Build.md) · [Electronic City guide + MCP map](My_Treat/Electronic_City.md) · [29 outlet sources](My_Treat/Electronic_City.csv) · [ledger](My_Treat/Electronic_City_finance.csv) · [pricing + MCP walkthrough](My_Treat/Discounts_and_MCP.md) · [19 financial scenarios](My_Treat/Table_economics.csv) · [campus test protocol](My_Treat/Fieldwork.md) · [art direction](My_Treat/Art_direction.md)

</details>

## 🛣️ roadmap

- [x] Worst-case budget guarantee for the whole table
- [x] Private invite → friend picks → host review
- [x] Guest-paid cake gifting + personal extras
- [x] Swiggy Dineout + Food MCP integration (read-only, local)
- [x] Interactive business-case deck wired to the same maths
- [ ] Campus test: same prices, plain menu vs My Treat
- [ ] Swiggy MCP production access → hosted sign-in
- [ ] One café pilot with separate checks
- [ ] AI host assistant: *"plan a treat for 4 under ₹2,000"* over MCP

## ⚠️ real talk

This is an **independent student prototype** for Swiggy's **Food for Thought 2.0** challenge. It isn't affiliated with or endorsed by Swiggy. **No orders, reservations or payments happen.** Menu prices and ratings are a dated snapshot, and discounts, bakery windows, seats and group economics are illustrative. Campus results and merchant agreements are still to be collected.

<div align="center">
<br>

made in Bengaluru with 🧡 and way too much cold coffee

by [**@AnshulMohanty**](https://github.com/AnshulMohanty)

<sub><a href="#">↑ back to top</a></sub>

</div>
