import Foundation
import CoreGraphics
import CoreText
import PDFKit
import ImageIO
import UniformTypeIdentifiers

// Run from My_Treat on macOS. Layout units are PDF points from the top left.
let path=URL(fileURLWithPath:FileManager.default.currentDirectoryPath).deletingLastPathComponent().appendingPathComponent("My_Treat_Finance.pdf")
let w:CGFloat=636, h:CGFloat=900, left:CGFloat=40, width:CGFloat=556
var bounds=CGRect(x:0,y:0,width:w,height:h)
let pdf=CGContext(path as CFURL,mediaBox:&bounds,[kCGPDFContextTitle:"My Treat | Bengaluru unit economics" as CFString] as CFDictionary)!
let ink=0x19212A,gray=0x505C68,orange=0xEE5000,green=0x096740,mint=0xE8F7F0,cream=0xFFF1E7,line=0xDFE3E7
var page=0, y:CGFloat=0
func color(_ n:Int)->CGColor { CGColor(red:CGFloat(n>>16)/255,green:CGFloat((n>>8)&255)/255,blue:CGFloat(n&255)/255,alpha:1) }
func rect(_ x:CGFloat,_ top:CGFloat,_ a:CGFloat,_ b:CGFloat,_ c:Int,_ r:CGFloat=0){
  pdf.setFillColor(color(c));pdf.addPath(CGPath(roundedRect:CGRect(x:x,y:h-top-b,width:a,height:b),cornerWidth:r,cornerHeight:r,transform:nil));pdf.fillPath()
}
func ct(_ str:String,_ size:CGFloat,_ bold:Bool,_ c:Int)->CTLine{
  let f=CTFontCreateWithName((bold ? "HelveticaNeue-Bold" : "HelveticaNeue") as CFString,size,nil)
  return CTLineCreateWithAttributedString(NSAttributedString(string:str,attributes:[NSAttributedString.Key(kCTFontAttributeName as String):f,NSAttributedString.Key(kCTForegroundColorAttributeName as String):color(c)]))
}
func length(_ s:String,_ size:CGFloat,_ bold:Bool=false)->CGFloat{ CGFloat(CTLineGetTypographicBounds(ct(s,size,bold,ink),nil,nil,nil)) }
func draw(_ str:String,_ x:CGFloat,_ yy:CGFloat,_ size:CGFloat,_ bold:Bool=false,_ c:Int=ink,_ max:CGFloat=556){
  let l=ct(str,size,bold,c)
  if CTLineGetTypographicBounds(l,nil,nil,nil)>max+1 {print("Wide \(page): \(str)")}
  pdf.textPosition=CGPoint(x:x,y:h-yy-size);CTLineDraw(l,pdf)
}
func wraps(_ s:String,_ size:CGFloat,_ max:CGFloat)->[String]{
  var rows=[String](),curr=""
  for word in s.split(separator:" "){
    let next=curr.isEmpty ? String(word):curr+" "+word
    if length(next,size)>max && !curr.isEmpty {rows.append(curr);curr=String(word)} else {curr=next}
  }
  if !curr.isEmpty {rows.append(curr)};return rows
}
func paragraph(_ s:String,_ size:CGFloat=12.6,_ c:Int=gray){
  for row in wraps(s,size,width){draw(row,left,y,size,false,c);y+=size*1.39};y+=10
}
func section(_ s:String){
  y+=6;draw(s,left,y,16,true);y+=27
}
func start(_ label:String,_ title:String,_ intro:String){
  page+=1;pdf.beginPDFPage(nil);pdf.textMatrix = .identity
  rect(0,0,w,6,orange)
  draw("MY TREAT",left,28,12,true,orange)
  draw(" /   DINEOUT     •     BENGALURU",110,30,9.6,true,gray)
  draw("22 DEC 2026     /     FINANCE NOTE",426,30,9.6,true,gray)
  rect(left,58,width,1,line);draw(label.uppercased(),left,75,10.2,true,orange)
  draw(title,left,94,26,true);y=137
  paragraph(intro,13.4);y+=3
}
func finish(){
  precondition(y<850);print("Page \(page) content ends at \(Int(y))")
  rect(left,855,width,1,line)
  draw("Independent student prototype    /    Illustrative INR per attended party unless stated",left,866,9.4,false,gray)
  draw("0\(page)  /  09",555,866,9.5,true,ink);pdf.endPDFPage()
}
func card(_ head:String,_ s:String,_ warning:Bool=false){
  let rows=wraps(s,12.3,width-32)
  let height=CGFloat(rows.count)*17+47
  rect(left,y,width,height,warning ? cream:mint,10);y+=11
  draw(head,left+16,y,13.3,true,warning ? 0x993800:green);y+=23
  for row in rows{draw(row,left+16,y,12.3,false,ink);y+=17}
  y+=23
}
func table(_ headers:[String],_ lengths:[CGFloat],_ rows:[[String]],_ size:CGFloat=11.8,_ rowH:CGFloat=30){
  let all=[headers]+rows
  for (i,row) in all.enumerated(){
    let highlight=i>0&&row[0].hasPrefix("*")
    let c=i==0 ? 0xffffff : highlight ? green:ink
    rect(left,y,width,rowH,i==0 ? ink:highlight ? mint:i%2==1 ? 0xF4F6F8:0xffffff)
    var x=left
    for j in row.indices{
      let s=j==0&&highlight ? String(row[j].dropFirst()):row[j]
      draw(s,x+9,y+(rowH-size)/2-1,i==0 ? 10.8:size,highlight || i==0 || j==0,c,lengths[j]-14)
      x+=lengths[j]
    }
    y+=rowH
  }
  y+=13
}
func stats(_ entries:[(String,String)]){
  for (i,e) in entries.enumerated(){
    let x=left+CGFloat(i)*188
    rect(x,y,180,68,i==0 ? cream:mint,10)
    draw(e.0,x+12,y+9,10.5,true,gray,158);draw(e.1,x+12,y+26,23,true,i==0 ? 0xAC3C00:green,158)
  }
  y+=82
}
func link(_ title:String,_ url:String,_ text:String){
  draw(title,left,y,12.3,true,0xB44300)
  pdf.setURL(URL(string:url)! as CFURL,for:CGRect(x:left,y:h-y-17,width:width,height:19))
  y+=19;paragraph(text,11.45)
}
start("01    /    Decision","One birthday, one hard spending limit","A Bengaluru student has ₹2,000 for four and opts into a restaurant cake. Cake starts off. See page 7 for a friend’s gift and bakery delivery. Page 8 explains how the sample offer changes.")
stats([("HOST PAYS","₹1,900"),("SWIGGY CONTRIBUTION","+₹21"),("CAFÉ CONTRIBUTION","+₹631.02")])
card("Recommendation   /   Test birthday treats first","Start with one café near campus at a quiet hour. A weekly plan needs repeat orders and reliable future delivery prices. Revisit it after measuring repeated demand.")
section("How the ₹2,000 promise works")
table(["STEP","WHAT CHANGES","HOST LIMIT OR BILL"],[126,286,144],[
 ["1   Discover","₹900 for two × 2 is a rough listing estimate.","₹1,800 estimate"],
 ["2   Invite","4 × ₹240 + ₹520 + ₹360 + ₹260 − ₹140","₹1,960 maximum"],
 ["3   Pick","Actual burgers cost ₹900 instead of ₹960.","₹1,900 actual"],
 ["4   Optional","Lock picks, then add fries for ₹130 − ₹30.","₹2,000 if accepted"],
 ["*5   Fifth seat","Keep cake and wedges. Drop the coolers.","₹1,855 maximum"]],11.2)
paragraph("Before picks, the extra side would raise the maximum to ₹2,060 and is hidden. After picks it fits exactly. It is never added by default. A separate ₹90 guest purchase, if selected, stays outside both the host bill and this model.")
section("What is real, and what is a scenario?")
paragraph("Truffles, Koramangala [1] is a real listing. The menu terms, prices, costs and attendance are hypothetical. No restaurant agreement or student test is claimed.")
card("Measure the extra contribution from an attended table","The company reported ₹1,508 crore Out-of-Home GOV and 0.5% adjusted EBITDA / GOV in Q2 FY27 [4]. That segment includes other services. No commission rate can be inferred for this table.",true)
finish()

start("02    /    Receipt and settlement","Follow the money at one table","The café issues the food bill. In this model Swiggy funds part of the payment and invoices the café for one attended party.")
table(["SAMPLE RECEIPT","QUANTITY AND RATE","INR"],[240,213,103],[
 ["Tandoori Paneer Burger","1 × ₹200","200.00"],
 ["All American Veg Burger","1 × ₹220","220.00"],
 ["Tandoori Chicken Burger","2 × ₹240","480.00"],
 ["Coolers","4 × ₹90","360.00"],
 ["Cheesy wedges","One shared side","260.00"],
 ["Birthday cake","One per table","520.00"],
 ["Menu total","All compulsory charges included","2,040.00"],
 ["Café discount","Reduces the restaurant invoice","−100.00"],
 ["Restaurant invoice","Includes assumed food GST","1,940.00"],
 ["Swiggy-funded tender","Reimbursed to the café","−40.00"],
 ["*Host pays","No other discount or fee","1,900.00"]],11.7,27)
section("Cash reconciliation")
paragraph("The café is owed ₹1,940. The host supplies ₹1,900 and Swiggy covers ₹40. The proposed ₹120 fee plus an assumed ₹21.60 tax is deducted once. Net cash sent to the café is ₹1,798.40. The café then remits the modelled ₹92.38 food GST.")
paragraph("Swiggy takes in ₹1,900 and passes ₹1,798.40 to the café. From the remaining ₹101.60, reserve ₹21.60 fee tax. This leaves ₹80 before gateway, service, failed bookings and displaced sales. Do not subtract the ₹40 twice.")
card("Delivery, packaging, booking cover and tips    /    ₹0 each","This is a sit-down meal. There is no rider, drop, mandatory packaging, customer platform fee or deposit in this scenario. Only free reservation deals qualify. If a fee becomes mandatory, add it before testing the maximum or suppress the quote.",true)
paragraph("Tax convention for the example only [5]. Assume a qualifying standalone restaurant at 5%, 18% on the service invoice and no restaurant input credit. Validate the outlet, subsidy characterization, invoice structure and tax credits before any live pilot.",11.45)
finish()

start("03    /    Unit economics","What each business keeps","Count each seated group once. Include failed attempts and displaced sales. Both results exclude engineering, rent and fixed rollout costs.")
table(["SWIGGY","MODEL BASIS","INR"],[196,254,106],[
 ["Fee revenue","Proposed per attended Party spread","120.00"],
 ["Swiggy discount","One funded tender","−40.00"],
 ["Payment processing","1% × ₹1,900, assumed blended cost","−19.00"],
 ["Support and reversals","Handling and expected redress reserve","−10.00"],
 ["Failed reservations","₹20 × 20% failed / 80% attended","−5.00"],
 ["Displaced contribution","25% × ₹100 existing contribution","−25.00"],
 ["*Contribution per table","₹5.25 per diner at four covers","+21.00"]],11.45,27)
table(["CAFÉ","MODEL BASIS","INR"],[196,254,106],[
 ["Sales before food GST","₹1,940 / 1.05","1,847.62"],
 ["Burger ingredients","₹75 + ₹85 + 2 × ₹95","−350.00"],
 ["Cake, drinks and side","₹190 + 4 × ₹30 + ₹80","−390.00"],
 ["Marginal service and waste","Incremental labour and consumables","−80.00"],
 ["Failed reservations","₹20 × 20% / 80%","−5.00"],
 ["Fee including assumed tax","₹120 × 1.18","−141.60"],
 ["Displaced regular trade","25% × ₹1,000 contribution","−250.00"],
 ["*Contribution per table","After assumed opportunity cost","+631.02"]],11.45,27)
card("The break-even fee is a range","Swiggy needs more than ₹99 at the selected mix. The café needs less than ₹654.76 before fee tax, using (₹1,847.62 − ₹740 − ₹80 − ₹5 − ₹250) / 1.18. That upper bound is financial capacity, not willingness to pay. Test the ₹120 fee with a manager.")
paragraph("All input costs are assumptions. The platform’s ₹100 displaced contribution can be replaced by a weighted mix of Dineout and Food orders. Use actual contribution after fulfilment and promotions. Do not deduct the same lost order twice.",11.45)
finish()

start("04    /    Offer design","Keep the price. Test the funding.","The student sees one offer. Before issuing a quote, test every permitted choice against the spending limit and both businesses’ contribution floors. Reallocate only within the café’s written allowance.")
section("Two calculations before the invitation")
paragraph("1    Highest customer bill = highest eligible main × people + fixed items − approved discounts. For this menu the pre-discount maximum is ₹2,100. The ₹140 offer brings the maximum to ₹1,960.")
paragraph("2    Swiggy funding capacity = fee − processing at the maximum − support − failure reserve − displaced contribution − required contribution. Round down to whole rupees. Leave the original split unchanged if it already passes.")
table(["PAYMENT COST","1% BASE","2.36% STRESS","3% STRESS"],[224,101,125,106],[
 ["Processing on ₹1,960","₹19.60","₹46.26","₹58.80"],
 ["Swiggy funding capacity","₹45.40","₹18.74","₹6.20"],
 ["Extra café share required","₹0","₹22","₹34"],
 ["Café / Swiggy discounts","₹100 / ₹40","₹122 / ₹18","Blocked"],
 ["Swiggy at ₹1,900 actual","₹21","₹17.16","No offer"],
 ["Café at ₹1,900 actual","₹631.02","₹610.07","No offer"],
 ["*Decision","Allow","If agreed","Suppress"]],11.7,29)
card("Why shift ₹22?","At 2.36%, the original split loses Swiggy ₹4.84 on the selected bill. A ₹15 minimum at the worst mix leaves ₹18.74 for funding. Use ₹18 and seek ₹22 from the café. A ₹25 extra limit allows this. A refusal blocks this ₹140 quote.")
paragraph("The restaurant test separately uses the lowest possible sales and highest possible ingredient cost. In the base case (₹1,940 − ₹100) / 1.05 − ₹770 − ₹80 − ₹5 − ₹141.60 − ₹250 = ₹505.78. This conservative bound exceeds the illustrative ₹100 floor.")
paragraph("The 2.36% stress treats 2% processing plus 18% tax as a gross cash cost [6]. Actual contracting and tax recovery can change it. No Swiggy gateway rate is public here. The lighter bundles use a ₹5 platform floor. Only a new quote can offer less.",11.4)
finish()

start("05    /    Product and contribution","Sell an upgrade only when it fits","All rows use the same four picks and cake. Compare the after-discount amount for the same party, then subtract the side’s costs. Bigger bills alone cannot establish incremental value.")
table(["COMBO","LIST LESS OFFER¹","HOST","SWIGGY","CAFÉ"],[177,126,83,83,87],[
 ["Mains only","₹1,420 − ₹80","₹1,340","₹6.60","₹325.84"],
 ["Mains and wedges","₹1,680 − ₹105","₹1,575","₹14.25","₹455.57"],
 ["Mains and coolers","₹1,780 − ₹115","₹1,665","₹13.35","₹501.29"],
 ["*Party spread","₹2,040 − ₹140","₹1,900","₹21.00","₹631.02"],
 ["Spread + locked fries","₹2,170 − ₹170","₹2,000","₹30.00","₹679.46"]],11.2,30)
paragraph("¹ Group list price less the combined discount. Fee / Swiggy funding by row is ₹80 / ₹20, ₹100 / ₹30, ₹100 / ₹30, ₹120 / ₹40 and ₹130 / ₹40. The café funds the balance. Only one fee applies to the final package.",11.5)
section("Switch from coolers to Party spread")
paragraph("Adding ₹260 wedges unlocks ₹25 more discount. The host pays ₹235 more. Swiggy receives ₹20 more fee and pays ₹10 more discount plus ₹2.35 processing, retaining ₹7.65. The café gains ₹245 / 1.05 less ₹80 ingredients and ₹23.60 extra fee, or ₹129.73.")
section("Release remaining budget after the last choice")
paragraph("If everyone chooses the ₹240 burger, the optional fries do not fit. If actual picks leave ₹100, one plate is available for ₹130 less ₹30 from the café. Swiggy gains ₹10 fee less ₹1 processing. The café gains ₹100 / 1.05 less ₹35 food and ₹11.80 fee, or ₹48.44.")
card("Do not overstate the upside","These are conditional differences between baskets. An attendee might have bought the side at full price anyway. Randomise the recommendation at the same available prices and compare total contribution per eligible session, including non-buyers.",true)
paragraph("The fee schedule is a negotiation hypothesis. If a café accepts only one flat fee, the cooler-to-spread change costs Swiggy ₹12.35 in extra funding and processing. Hide that upsell unless the extra fee or alternative funding is agreed.",11.6)
finish()

start("06    /    Pilot, risk and decision","How this could lose money","Run one campus test before funding software or supply rollout. The model is sensitive to customer displacement, settlement rates and willingness to pay. Reject the offer when the pre-quote checks fail.")
table(["STRESS ON THE ORIGINAL SPLIT","SWIGGY","CAFÉ","DECISION"],[245,85,95,131],[
 ["Base mix, 80% attendance","₹21.00","₹631.02","Test quietly"],
 ["50% attendance, same failure cost","₹6.00","₹616.02","Below floor"],
 ["50% displaced on both sides","−₹4.00","₹381.02","Recheck timing"],
 ["100% displaced on both sides","−₹54.00","−₹118.98","Do not offer"],
 ["Food inputs cost 20% more","₹21.00","₹483.02","Requote inputs"],
 ["2.36% processing, no reallocation","−₹4.84","₹631.02","Suppress"]],11.2,29)
paragraph("Hold all other assumptions fixed. At the original split, platform contribution reaches zero at 46% displacement of ₹100 per substituted party or 2.105% processing. Stress rows show what would happen without the funding guard.")
section("A small test is a learning expense")
paragraph("Test 3 cafés × 2 weekday windows × 4 weeks = 24 windows. Randomly assign 12 to the offer and 12 to ordinary Dineout. Cap at 2 parties per offered window. At most 24 parties × ₹21 = ₹504 of base contribution before pilot costs.")
paragraph("Budget 32 staff hours at an assumed ₹500 = ₹16,000, excluding engineering and merchant compensation. Even full take-up leaves a ₹15,496 gap. At ₹21 each, 762 attended parties cover ₹16,000. At 8 parties per café per month, 10 cafés need about 9.52 months, before recurring overhead. These volumes are scenarios.")
card("Advance only if both sides win after displacement","Capture menu starts, eligible offers, invites, arrivals, receipts, fee reversals and incremental contribution per eligible host and per window. Compare neighbouring hours. Require two renewing cafés, no unresolved cap breaches and a positive post-cost result.")
paragraph("Pause on an expired price, missing inventory, uncertain fee or double claim. Tie one student, party, slot and receipt to one redemption. Reverse cancelled fees. Require the host to reapprove changed choices. Never charge for an unapproved extra.",11.5)
finish()

start("07    /    Optional orders","One cake, one payer, separate checks","Four at Truffles, ₹2,000 host cap. Same main selections as page 2. A fresh plan starts without cake. Choose one payer. Bakery sales stay outside the restaurant bill.")
table(["CAKE CHOICE","HOST MAX","HOST ACTUAL","GUEST","TOTAL SPEND"],[160,92,107,75,122],[
 ["No cake","₹1,440","₹1,380","₹0","₹1,380"],
 ["Host • restaurant","₹1,960","₹1,900","₹0","₹1,900"],
 ["Host • bakery","₹1,928","₹1,868","₹0","₹1,868"],
 ["*Friend • bakery","₹1,440","₹1,380","₹488","₹1,868"]],11.6,27)
paragraph("Petal Bakes is fictional. ₹449 cake + ₹39 delivery, 0.7 km. Order by 3:30 pm for a 3:55–3:58 pm handoff at a 4 pm meal. Require venue consent, at most 2 km and the full arrival window within five minutes of service. Recheck before accepting. A 12-minute delay blocks this order.",11.7)
card("Delivery needs its own business case","Illustrative net delivery revenue ₹33 + bakery fee ₹34 − ₹49 courier − ₹6 support − ₹4.88 processing = ₹7.12 before displacement. With no bakery fee, lose ₹26.88. Verify bakery costs and taxes separately. Count no courier upside in the café model.",true)
section("Optional extras on the ₹1,380 food bill")
paragraph("Swiggy contribution starts at ₹26.20 and the café at ₹325.78. Each row shows one additional sale. The discount column gives café / Swiggy funding. Fee changes are assumed before tax.",11.7)
table(["EXTRA","LIST → PAY","DISCOUNT","FEE STEP","SWIGGY Δ","CAFÉ Δ"],[122,100,99,78,81,76],[
 ["Classic fries","₹130 → ₹100","₹30 / ₹0","₹10","+₹9.00","+₹48.44"],
 ["Garlic bread","₹155 → ₹120","₹30 / ₹5","₹11","+₹4.80","+₹58.07"],
 ["Brownie bites","₹190 → ₹145","₹40 / ₹5","₹15","+₹8.55","+₹60.16"],
 ["Mint lime soda","₹120 → ₹95","₹25 / ₹0","₹8","+₹7.05","+₹56.04"],
 ["Dip trio","₹75 → ₹60","₹15 / ₹0","₹6","+₹5.40","+₹35.06"],
 ["Paneer tikka","₹275 → ₹210","₹60 / ₹5","₹18","+₹10.90","+₹91.52"]],11.2,25)
paragraph("Brownies and paneer together raise the host bill to ₹1,735, platform contribution to ₹45.65 and café contribution to ₹477.46. The extras require an agreed fee step. A café loses ₹305.24 versus an in-house cake if the bakery displaces that sale without other changes. Compare against what guests would have bought anyway.",11.3)
finish()

start("08    /    Offer policy","What earns a bigger discount?","Four diners at Truffles, same ₹1,520 order, no cake. Each row changes one input from the 4 pm example. Counts, coefficients and funding terms are pilot assumptions.")
table(["INPUT","RATE","SAVED","MAX","PAID","SWIGGY","CAFÉ"],[156,54,61,67,65,76,77],[
 ["*30 orders vs usual 40","10%","₹140","₹1,440","₹1,380","₹26.20","₹325.78"],
 ["60 orders vs 40","5.5%","₹75","₹1,505","₹1,445","₹45.55","₹368.64"],
 ["80% chance of rain","8.8%","₹120","₹1,460","₹1,400","₹31.00","₹340.07"],
 ["15 orders in 90 days","10.5%","₹145","₹1,435","₹1,375","₹26.25","₹321.02"],
 ["Meal benchmark ₹500","9%","₹125","₹1,455","₹1,395","₹31.05","₹335.30"],
 ["5:30 pm • 51 vs 45","7.7%","₹105","₹1,475","₹1,415","₹35.85","₹349.59"]],11.3,27)
paragraph("Last two columns show contribution per attended party. The rate applies to ₹1,420 of eligible food. Use four ₹200 mains, four ₹90 drinks and ₹260 wedges. Leave cake, delivery and guest extras out. Round down to ₹5, with a limit of ₹45 per seat.",11.6)
section("How ₹140 becomes a quote")
paragraph("Start at 7.5%. Orders 25% below usual add 1.5 percentage points. The ₹400 local meal estimate exceeds a ₹350 campus benchmark by ₹50, adding 1 point. No history or forecast is used by default. At 10%, ₹142 rounds to ₹140. Swiggy funds ₹40 and the café ₹100.",11.7)
paragraph("Cap the rate at 12%. More completed orders can add up to 1 point. Rain can remove up to 1.5 points as an attendance risk assumption. Recheck both margins. Try smaller offers before inviting, then lock the price for 15 minutes. Swiggy slot offers stay separate [9].",11.7)
card("A larger award needs evidence","For the same traffic, ₹140 off needs 45.55 / 26.20 = 1.74 times the attended conversion of ₹75 off for Swiggy to break even against it. At 10% on the smaller award, aim above 17.4%. This is a hurdle, with all costs and displacement held fixed.",true)
paragraph("Randomise awards within comparable quiet slots. Measure both parties’ contribution per eligible host including zero purchases. Comparing two naturally different demand periods cannot isolate the effect of discounting.",11.6)
finish()

start("09    /    Evidence and assumptions","What to verify before a pitch","Select a source name to open it. Public snapshots support the setting and the problem hypothesis. All package economics are model inputs. No campus test, fee contract or conversion result is claimed.")
link("[1]  Swiggy Dineout   /   Truffles, Koramangala","https://www.swiggy.com/restaurants/bangalore/koramangala/truffles-223/dineout","Indexed snapshot checked 22 Dec 2026. ₹900 for two, 4.5 stars. The nine selected Bengaluru outlets are a convenience sample. Neither popularity rankings nor participation are implied.")
link("[2]  Swiggy delivery   /   Same Truffles outlet ID 223","https://www.swiggy.com/city/bangalore/truffles-koramangala-rest223","Delivery showed ₹450 for two and separate dish ratings. Those scores are a labelled discovery signal. The dine-in menu, portions and package prices require merchant approval.")
link("[3]  Student's four-person birthday request   /   Delhi","https://www.reddit.com/r/delhi/comments/1t1zt4u/birthday_treat_location/","One student asked for a ₹2,000–₹2,500 occasion. This is a qualitative lead from Delhi. The Bengaluru student in this report is a constructed example.")
link("[4]  Swiggy Q2 FY27 shareholder letter   /   Filing mirror","https://financialfilings.com/filings/swiggy-limited/interim-quarterly-report/2026/74462321/","The Out-of-Home segment includes other services. Steal Deals and Digital Menu already cover elements of dining discovery, ordering and payment.")
link("[5]  GST Council   /   Rate schedule, heading 9963","https://www.gstcouncil.gov.in/sites/default/files/2024-02/gstservicerates.pdf#page=14","Basis for the illustrative 5% restaurant assumption. Confirm premises, prevailing rates and invoicing. The 18% fee and treatment of subsidies are scenario assumptions.")
link("[6]  Razorpay   /   Public payment gateway pricing","https://razorpay.com/blog/razorpay-payment-gateway-pricing-explained/","The public domestic price of 2% plus applicable GST is a benchmark for stress testing. Replace with the actual blended, net payment cost and processor charging basis.")
link("[7]  NRAI   /   Advisory on dine-in aggregators","https://www.medianama.com/wp-content/uploads/2024/12/NRAI-Advisory-on-Dine-in-8th-Dec-24.pdf","Operators question fees on existing customers. Test the fee per attended party, merchant allowance and displaced walk-ins before offering discounts.")
link("[8]  District Splitpay   /   ETHospitalityWorld","https://hospitality.economictimes.indiatimes.com/news/operations/food-and-beverages/district-by-zomato-launches-splitpay/131673078","Split settlement is already available. The proposed differentiation is an advance commitment for one payer, guarded choices and an opt-in upgrade after picks.")
link("[9]  Swiggy Builders Club   /   Dineout availability","https://mcp.swiggy.com/builders/docs/reference/dineout/get_available_slots/","Live discovery can identify times and cover charges. A binding all-in menu and a reliable stock hold still require a separate merchant contract and reconciliation process.")
finish()
pdf.closePDF()
let doc=PDFDocument(url:path)!
precondition(doc.pageCount==9)
print("Extracted \(doc.string?.count ?? 0) characters")
if let dir=ProcessInfo.processInfo.environment["FINANCE_PREVIEW"]{
 for i in 0..<doc.pageCount{
  guard let cg=doc.page(at:i)?.pageRef else {fatalError()}
  let output=CGContext(data:nil,width:636,height:900,bitsPerComponent:8,bytesPerRow:0,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
  output.setFillColor(color(0xffffff));output.fill(bounds);output.drawPDFPage(cg)
  let file=URL(fileURLWithPath:dir).appendingPathComponent("finance\(i+1).png")
  let destination=CGImageDestinationCreateWithURL(file as CFURL,UTType.png.identifier as CFString,1,nil)!
  CGImageDestinationAddImage(destination,output.makeImage()!,nil);CGImageDestinationFinalize(destination)
 }
}
