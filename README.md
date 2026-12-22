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

## ✨ the fix: My Treat

**One budget for the whole table. Friends choose what they love. You know the most you'll pay *before* you invite them.**

<img src=".github/assets/flow.svg" width="100%" alt="Step 1: set the cap. Step 2: friends pick. Step 3: pay actual picks.">

- 🧮 **Worst-case-proof.** The app prices the table as if everyone orders the most expensive covered dish, so the max bill is a promise, not a guess.
- 🤫 **Budget stays private.** Friends only see what's covered. Nobody sees the number.
- 🎂 **Cake drama handled.** A friend can gift the cake on their *own* bill, and it never eats your budget.
- 🧾 **Pay for reality.** You pay for what was actually picked. In the demo, ₹100 comes back from the original max.
- 🚫 **No-fit = no invite.** If the menu can't fit the budget, the app says so before anyone gets their hopes up.

<img src=".github/assets/stats.svg" width="100%" alt="2,514 priced dishes, 29 outlets sourced, 8 Swiggy MCP tools wired, ₹0 charged">

## 📸 the glow-up gallery

<table>
  <tr>
    <td width="50%"><img src="Previews/Home.png" alt="Home"><br><sub><b>🏠 Home:</b> your treat, their pick.</sub></td>
    <td width="50%"><img src="Previews/Host.png" alt="Host menu"><br><sub><b>🧑‍🍳 Host:</b> pick a starting menu, see the max bill live.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="Previews/Friend.png" alt="Friend invite"><br><sub><b>🎁 Friend:</b> "pick one, it's covered" + gift-a-cake toggle.</sub></td>
    <td width="50%"><img src="Previews/HostReview.png" alt="Host review"><br><sub><b>🧾 Review:</b> everyone's picked, ₹638 under budget.</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td align="center" width="33%"><img src="Previews/HomeMobile.png" width="220" alt="Home on mobile"><br><sub>📱 home</sub></td>
    <td align="center" width="33%"><img src="Previews/HostMobile.png" width="220" alt="Host on mobile"><br><sub>📱 host</sub></td>
    <td align="center" width="33%"><img src="Previews/FriendMobile.png" width="220" alt="Friend on mobile"><br><sub>📱 friend extras</sub></td>
  </tr>
</table>

<details>
<summary><b>👀 more screens</b> (discovery, cakes, combos, offers, funding)</summary>
<br>

| | |
|---|---|
| <img src="Previews/ElectronicCity.png" alt="Electronic City discovery"><br><sub>Electronic City discovery</sub> | <img src="Previews/Cakes.png" alt="Cake options"><br><sub>Cake options</sub> |
| <img src="Previews/Combos.png" alt="Combos"><br><sub>Starting combos</sub> | <img src="Previews/Gift.png" alt="Guest gift"><br><sub>Guest gifts the cake</sub> |
| <img src="Previews/Offers.png" alt="Dynamic offers"><br><sub>Dynamic offers</sub> | <img src="Previews/Funding.png" alt="Funding"><br><sub>Who funds the discount</sub> |

</details>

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

## 💸 does the math math?

<table>
  <tr>
    <td width="55%"><img src="Previews/Deck.png" alt="Deck slide: ₹29.94 for Swiggy per attended party"></td>
    <td>

**For one quiet-hour table of four** (illustrative model):

| | |
|---|---|
| Listed meal | ₹1,482 |
| Host pays | **₹1,362** |
| Café contribution | ₹336.88 |
| **Swiggy contribution** | **₹29.94** |

The real test is whether My Treat brings an **extra** group into a **quiet** slot, without just moving an order Swiggy would have got anyway.

📊 [interactive deck](https://anshulmohanty.github.io/Swiggy_My_Treat/#/deck) · [finance report](My_Treat_Finance.pdf) · [why this idea](Decision.md) · [investment case](My_Treat/Investment_case.md)

</td>
  </tr>
</table>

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
5. On **Deck → 04**, flip between quiet and busy sittings and toggle the shared nachos. The deck uses the same pricing functions as the app.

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
