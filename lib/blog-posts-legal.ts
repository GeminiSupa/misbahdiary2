import type { BlogPost } from "@/lib/blog-posts";

/* Legal guides for the public. Every rule, fee and rate comes from the sources listed in the article. */

const SHC = "https://caselaw.shc.gov.pk/caselaw/view-file";

const table = (label: string, rows: string[][], width = 560) => `
<div style="overflow-x:auto" tabindex="0" role="region" aria-label="${label}">
<table style="min-width:${width}px">
<thead><tr>${rows[0].map((cell) => `<th scope="col">${cell}</th>`).join("")}</tr></thead>
<tbody>${rows.slice(1).map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody>
</table>
</div>`;

export const LEGAL_POSTS: BlogPost[] = [
  {
    slug: "cheque-bounce-pakistan-489-f-procedure",
    translation: "cheque-bounce-pakistan-489-f-urdu",
    image: "/images/blog/receipt.svg",
    imageAlt: "Drawing of a person holding a payment slip",
    title: "Cheque Bounce in Pakistan: Section 489-F and Recovery",
    description: "A bounced cheque can lead to a criminal case under Section 489-F PPC, with up to three years in prison. To get the money back, file a recovery suit.",
    publishedAt: "2026-12-26",
    author: "Lawyer Diary",
    badgeLabel: "Legal guide",
    keywords: ["cheque bounce Pakistan", "489-F PPC", "dishonoured cheque", "recovery suit Order XXXVII", "cheque bounce punishment Pakistan"],
    content: `
<p>There are two separate routes when a cheque bounces in Pakistan. A criminal case under Section 489-F of the Pakistan Penal Code can punish the person who gave it. A civil recovery suit is how you get the money. You can use both.</p>

<h2>What Section 489-F Says</h2>
<p>It is an offence to dishonestly give a cheque to repay a loan or meet an obligation, if the bank then refuses it. The punishment is up to three years in prison, a fine, or both.</p>
<p>The person who gave the cheque has a defence if they can prove two things: they had arranged with the bank that the cheque would be paid, and the bank was at fault for refusing it.</p>

<h2>A Bounced Cheque Is Not Enough by Itself</h2>
<p>The Sindh High Court repeated in November 2025 that dishonour alone does not make the offence. The prosecution must show:</p>
<ul>
  <li>a debt or obligation that the law would enforce, and</li>
  <li>a dishonest intention at the time the cheque was given.</li>
</ul>
<p>The court also relied on a 2023 Supreme Court judgment: Section 489-F is not a tool for recovering money. For that, the law gives you a civil suit.</p>

<h2>Which Route Do You Need?</h2>
${table("Criminal case and civil suit compared", [
  ["", "Criminal case", "Recovery suit"],
  ["Law", "Section 489-F PPC", "Order XXXVII, Code of Civil Procedure"],
  ["What it can give you", "Punishment of the person", "A decree for the money"],
  ["Where it starts", "Police station", "Civil court with power over the claim"],
  ["What you must show", "A real obligation and dishonest intention", "The cheque, the return memo and the unpaid debt"],
  ["Time limit", "Report it without delay. A late FIR raises questions", "Three years from when the debt became payable"],
])}

<h2>What to Do, Step by Step</h2>
<ol>
  <li><strong>Get the return memo.</strong> Ask your bank for the slip that gives the date and the reason the cheque was refused. Keep the original cheque.</li>
  <li><strong>Collect proof of the debt.</strong> An agreement, invoice, delivery receipt, bank transfer or WhatsApp message that shows why the cheque was given.</li>
  <li><strong>Ask for payment in writing.</strong> A legal notice gives the person a last chance and leaves a clear record.</li>
  <li><strong>Decide on the criminal route.</strong> Take a written application, the cheque and the memo to the police station. If they will not act, see what to do <a href="/blog/police-refuse-fir-pakistan-22-a-22-b">when the police refuse an FIR</a>.</li>
  <li><strong>File the recovery suit in time.</strong> A lawyer files it under Order XXXVII, the summary procedure for cheques and other negotiable instruments. The defendant needs the court’s permission to defend it.</li>
</ol>

<h2>Bail in a 489-F Case</h2>
<p>The longest sentence is three years, so the offence is outside the prohibitory clause of Section 497 of the Criminal Procedure Code. That helps the accused, but each court still looks at the facts. Our <a href="/guides/criminal-bail-application-pakistan">bail guide</a> explains the grounds.</p>

<h2>Do Not Rely on Indian Rules</h2>
<p>Many pages online mention a 30-day notice, a 15-day wait and Section 138. That is Indian law. It is not a condition for a 489-F case in Pakistan.</p>

<h2>Common Questions</h2>
<h3>What is the punishment for a bounced cheque in Pakistan?</h3>
<p>Up to three years in prison, a fine, or both, under Section 489-F of the Pakistan Penal Code. The prosecution must prove dishonest intention.</p>
<h3>Can the police recover my money?</h3>
<p>That is not their job. A criminal case punishes the offence. To recover the money, file a civil suit under Order XXXVII.</p>
<h3>How long do I have to file a recovery suit?</h3>
<p>Three years from when the debt became payable, under Article 64-A of the Limitation Act 1908. Ask a lawyer to work out the exact date.</p>
<h3>What about a cheque given as security?</h3>
<p>The cheque must be for a loan or an obligation. If it was only held as security, the accused may say there was no debt yet. The answer depends on your papers.</p>
<h3>Must I send a legal notice first?</h3>
<p>Section 489-F does not require one. It is still useful, because it shows you asked for payment and gives the person a chance to settle.</p>

<h2>Sources</h2>
<ul>
  <li><a href="https://pakistankanoon.com/statutes/ppc/" rel="noopener">Pakistan Penal Code, Section 489-F</a></li>
  <li><a href="${SHC}/MzA0NDc3Y2Ztcy1kYzgz" rel="noopener">Sindh High Court, Criminal Bail Application 2097 of 2025</a>, which cites 2023 SCMR 1944</li>
  <li><a href="${SHC}/MjIwOTAzY2Ztcy1kYzgz" rel="noopener">Sindh High Court, 1st Appeal No. 88 of 2024</a>, on the three-year limit</li>
</ul>
<p>Checked on 26 December 2026.</p>
`,
  },
  {
    slug: "succession-certificate-pakistan-nadra",
    translation: "succession-certificate-pakistan-nadra-urdu",
    image: "/images/blog/documents.svg",
    imageAlt: "Drawing of a person sorting documents",
    title: "Succession Certificate in Pakistan: NADRA Steps and Papers",
    description: "Legal heirs apply at a NADRA succession unit, a notice runs for 14 days, then every heir gives biometrics. If there is a dispute or a minor heir, go to court.",
    publishedAt: "2026-12-26",
    author: "Lawyer Diary",
    badgeLabel: "Legal guide",
    keywords: ["succession certificate Pakistan", "succession certificate NADRA", "letter of administration NADRA", "inheritance certificate Pakistan"],
    content: `
<p>When someone dies, the bank or the land office asks the family for proof of who inherits. NADRA can issue that proof without a court case, if all the heirs agree and all are adults. If there is a dispute or a minor heir, you must go to court.</p>

<h2>Two Papers, Two Uses</h2>
<ul>
  <li><strong>Succession certificate:</strong> for movable property, such as bank balances, shares and savings certificates.</li>
  <li><strong>Letter of administration:</strong> for immovable property, such as land, a house or a shop.</li>
</ul>
<p>Both show each heir’s share under the personal law that applied to the person who died. They have the same effect as papers issued by a court under the Succession Act 1925.</p>

<h2>Who Can Use NADRA</h2>
<p>You can apply at NADRA’s Succession Facilitation Unit if:</p>
<ul>
  <li>every legal heir agrees on who the heirs are and what was left,</li>
  <li>no heir is a minor, and</li>
  <li>the person who died usually lived in the area the office covers, or the property is there.</li>
</ul>
<p>If there is a factual dispute, NADRA refuses the application. You then take the matter to court.</p>

<h2>Papers You Need</h2>
<ul>
  <li>Death certificate</li>
  <li>List of all legal heirs, with CNIC copies</li>
  <li>Authority letter, if one heir applies for the others</li>
  <li>Details of the property, such as the account number or the fard</li>
</ul>

<h2>The Steps</h2>
<ol>
  <li><strong>Apply.</strong> The heirs apply together, or authorise one of them.</li>
  <li><strong>Notice.</strong> NADRA puts a notice on its web portal and in one English and one Urdu daily newspaper.</li>
  <li><strong>Wait 14 days.</strong> Anyone with an objection can raise it.</li>
  <li><strong>Biometrics.</strong> If nobody objects, every heir gives biometrics, in Pakistan or abroad.</li>
  <li><strong>Certificate.</strong> NADRA issues it with each heir’s share.</li>
</ol>

<h2>When You Must Go to Court</h2>
<ul>
  <li>An heir says someone was left out or added.</li>
  <li>Heirs disagree about the property.</li>
  <li>One of the heirs is under 18.</li>
  <li>NADRA has declined the application for any other reason of fact.</li>
</ul>
<p>Under the Islamabad law, a court takes the case after NADRA has declined it. Keep NADRA’s refusal in writing.</p>

<h2>Heirs Living Abroad</h2>
<p>An heir abroad does not have to travel for the biometrics. In 2021 the government listed these missions: London, Manchester, Birmingham, Bradford, Jeddah, Riyadh, Medina, Dubai, Abu Dhabi and Doha. The list may have changed, so ask the mission first. Our <a href="/overseas">guide for people abroad</a> explains how to work with a lawyer in Pakistan.</p>

<h2>What Does It Cost?</h2>
<p>Ask the NADRA office for the current fee before you apply. News reports have mentioned Rs 10,000 and Rs 20,000. In September 2024 the Sindh High Court stopped NADRA for the time being from charging more than its ordinary fees in the case before it, so the amount may differ by place.</p>

<h2>Which Law Applies Where</h2>
${table("Succession certificate laws by area", [
  ["Area", "Law"],
  ["Islamabad", "Letters of Administration and Succession Certificates Act 2020"],
  ["Punjab", "Punjab Act IX of 2021"],
  ["Sindh", "Sindh Act VII of 2021, amended in December 2025"],
  ["Khyber Pakhtunkhwa", "Khyber Pakhtunkhwa Act of 2021"],
], 480)}
<p>The steps above follow the Islamabad Act. The provinces use the same idea, but small details can differ. We could not confirm the position in Balochistan.</p>

<h2>Common Questions</h2>
<h3>How long does a NADRA succession certificate take?</h3>
<p>The notice period alone is 14 days. After that, it depends on how soon every heir gives biometrics.</p>
<h3>Can one heir apply alone?</h3>
<p>Yes, if the other heirs authorise them. Every heir must still give biometrics.</p>
<h3>Can I get it if one heir is a child?</h3>
<p>Not from NADRA. When there is a minor heir, the case goes to court.</p>
<h3>Is a NADRA certificate as good as a court’s?</h3>
<p>Yes. The law gives it the same effect as one issued under the Succession Act 1925.</p>
<h3>Do daughters get a share?</h3>
<p>Yes. The certificate must list every legal heir and show each one’s share under the personal law that applies.</p>

<h2>Sources</h2>
<ul>
  <li><a href="https://molaw.gov.pk/" rel="noopener">Ministry of Law and Justice</a>: Letters of Administration and Succession Certificates Act 2020, sections 2, 4 to 6 and 10</li>
  <li><a href="https://www.dawn.com/news/1859687" rel="nofollow noopener">Dawn, September 2024</a>, on the Sindh High Court’s order about fees</li>
</ul>
<p>Checked on 26 December 2026.</p>
`,
  },
  {
    slug: "property-transfer-punjab-registry-mutation-tax",
    image: "/images/blog/contract.svg",
    imageAlt: "Drawing of two people agreeing a contract",
    title: "Property Transfer in Punjab: Registry, Mutation and Tax",
    description: "Get the fard, register the sale deed, then have the mutation entered. The steps, the 2026-27 land record fees and FBR tax rates for buyers and sellers.",
    publishedAt: "2026-12-26",
    author: "Lawyer Diary",
    badgeLabel: "Legal guide",
    keywords: ["property transfer Punjab", "registry and mutation", "intiqal", "236C 236K tax", "fard fee Punjab"],
    content: `
<p>To transfer property in Punjab you need three things in order: a fard that shows who owns it, a registered sale deed, and a mutation (intiqal) in the land record. A spoken sale is no longer enough for a mutation.</p>

<h2>What Changed</h2>
<p>At the end of 2025 the Board of Revenue said a sale mutation will be entered only on a registered deed. A mutation based on a spoken sale is no longer accepted. Mutations for inheritance continue as before.</p>

<h2>The Steps</h2>
<ol>
  <li><strong>Get a fard for sale.</strong> Ask for a Fard-e-Bay at an Arazi Record Centre or e-Facility Centre. Check the owner’s name, the share, and any loan or court order on the land.</li>
  <li><strong>Agree the price in writing.</strong> A sale agreement should give the price, the advance, the dates, and what happens if someone backs out.</li>
  <li><strong>Pay the taxes and stamp duty.</strong> The deed goes on stamp paper from an official vendor.</li>
  <li><strong>Register the deed.</strong> The buyer and seller take the deed and papers to the registration office. The notification promises approval the same day once everything is in order.</li>
  <li><strong>Get the mutation entered.</strong> Check afterwards that the land record shows the buyer’s name, and take a new fard.</li>
</ol>
<p>A plot in a housing society or a development authority follows that body’s own transfer process. Ask it for a no-demand certificate and its transfer fee.</p>

<h2>Papers to Take</h2>
<ul>
  <li>CNICs of the buyer and seller</li>
  <li>The seller’s own title deed</li>
  <li>Fard-e-Bay</li>
  <li>Proof that taxes and stamp duty are paid</li>
  <li>Power of attorney, if someone signs for the owner</li>
</ul>

<h2>FBR Tax for Tax Year 2027</h2>
${table("Advance tax on property for tax year 2027", [
  ["Who pays", "Property value", "On the active taxpayer list", "Not on the list"],
  ["Seller, section 236C", "Any", "2.75%", "11.5%"],
  ["Buyer, section 236K", "Up to Rs 50 million", "1.25%", "10.5%"],
  ["Buyer, section 236K", "Rs 50 million to 100 million", "1.25%", "14.5%"],
  ["Buyer, section 236K", "Over Rs 100 million", "1.25%", "18.5%"],
], 620)}
<p>Check that you are on the active taxpayer list before you pay. On a house worth Rs 10 million, the buyer’s advance tax is Rs 125,000 on the list and Rs 1,050,000 off it.</p>

<h2>Punjab Land Record Fees for 2026-27</h2>
${table("Punjab land record fees for 2026-27", [
  ["Service", "Fee"],
  ["E-registration", "0.1% of the value, at least Rs 3,600"],
  ["Mutation, ordinary", "Rs 1,200"],
  ["Mutation, through a bank", "Rs 2,100"],
  ["Mutation, express", "Rs 11,200"],
  ["Fard or mutation copy, ordinary", "Rs 900"],
  ["Fard or mutation copy, express", "Rs 4,000"],
  ["Certified copy of a registered deed", "Rs 1,400"],
  ["Transfer in a society or authority", "Rs 3,000"],
], 460)}
<p>These are service fees, as reported in July 2026. Stamp duty, taxes and other government fees are extra.</p>

<h2>Checks Before You Pay the Advance</h2>
<ul>
  <li>The fard is new and the seller’s name and CNIC match it.</li>
  <li>The share being sold is not more than the seller owns.</li>
  <li>There is no loan, stay order or dispute on the land.</li>
  <li>If the owner has died, the heirs have a <a href="/blog/succession-certificate-pakistan-nadra">letter of administration</a> or an inheritance mutation.</li>
  <li>You pay by bank transfer or pay order, not in cash, so there is proof.</li>
</ul>

<h2>Common Questions</h2>
<h3>What is the difference between registry and mutation?</h3>
<p>The registry is the sale deed recorded by the registration office. The mutation, or intiqal, changes the owner’s name in the land record. You need both.</p>
<h3>Is a verbal sale of land valid for mutation in Punjab?</h3>
<p>Not any more. A sale mutation is entered only on a registered deed. Inheritance mutations are not affected.</p>
<h3>How much tax does a buyer pay?</h3>
<p>For tax year 2027 a buyer on the active taxpayer list pays 1.25% under section 236K. A buyer who is not on it pays 10.5% to 18.5%, depending on the value.</p>
<h3>Can I sell from abroad?</h3>
<p>Yes, through a power of attorney for that one property. Read our <a href="/overseas">guide for people abroad</a> first.</p>

<h2>Sources</h2>
<ul>
  <li><a href="https://download1.fbr.gov.pk/Docs/202681113864992WithholdingTaxRatesCard2027.pdf" rel="noopener">FBR withholding tax rate card, tax year 2027</a></li>
  <li>Daily Pakistan, 31 December 2025, on the Board of Revenue notification</li>
  <li>Profit, 14 July 2026, on the 2026-27 land record fees</li>
</ul>
<p>Checked on 26 December 2026. Other provinces and Islamabad have their own fees and offices.</p>
`,
  },
  {
    slug: "police-refuse-fir-pakistan-22-a-22-b",
    image: "/images/blog/judge.svg",
    imageAlt: "Drawing of a judge with scales",
    title: "Police Refuse Your FIR in Pakistan? What to Do Next",
    description: "Give the report in writing, go to a senior officer or call 1787 in Punjab, then file a petition under Section 22-A CrPC in the Sessions Court.",
    publishedAt: "2026-12-26",
    author: "Lawyer Diary",
    badgeLabel: "Legal guide",
    keywords: ["police refuse FIR Pakistan", "22-A 22-B CrPC", "justice of peace petition", "FIR registration procedure Pakistan"],
    content: `
<p>If you report a serious (cognizable) offence, the officer in charge must write it down under Section 154 of the Criminal Procedure Code. If they refuse, go to a senior police officer first. If that fails, file a petition under Section 22-A in the Sessions Court.</p>

<h2>What the Police Must Do</h2>
<ul>
  <li>Write down what you say, if you report it by speaking.</li>
  <li>Read it back to you and ask you to sign it.</li>
  <li>Enter it in the FIR book.</li>
  <li>Give you a copy.</li>
</ul>
<p>The Punjab Police say on their own website that no officer may refuse to register an FIR. For less serious (non-cognizable) offences, the police note the report in the daily diary and send you to a magistrate.</p>

<h2>What to Do, Step by Step</h2>
<ol>
  <li><strong>Write it down.</strong> Give the date, time, place, what happened, who did it and who saw it. Ask for a receipt or a diary number.</li>
  <li><strong>Go up the chain.</strong> Take the same application to the SDPO, the SP or the DPO. Courts expect you to try this first.</li>
  <li><strong>Call the complaint line.</strong> In Punjab, call the IGP Complaint Centre on 1787 and keep the complaint number.</li>
  <li><strong>File a 22-A petition.</strong> The Sessions Judge acts as Justice of Peace and can direct the police to record your statement.</li>
  <li><strong>Think about a private complaint.</strong> Under Section 200 you can take the case straight to a magistrate and bring your own witnesses.</li>
</ol>

<h2>What the Court Looks At in a 22-A Petition</h2>
<p>The Justice of Peace does not decide who is telling the truth. The question is smaller: does your report describe a cognizable offence, and did the police fail to act? The Supreme Court has said this role is quasi-judicial, so the court must look at the facts and not simply sign an order.</p>
<p>The Sindh High Court has said the other side should also get notice. Expect a short report from the police before the order.</p>

<h2>Papers for the Petition</h2>
<ul>
  <li>Your written application to the police station, with proof that you gave it</li>
  <li>Your complaint to a senior officer, or the 1787 number</li>
  <li>CNIC copy</li>
  <li>Medical report, photos, messages or other proof</li>
  <li>A signed vakalatnama, if a lawyer files it</li>
</ul>

<h2>Be Careful with a False Report</h2>
<p>Write only what you know. Giving false information to the police is itself an offence, and changes in your story later will hurt your case.</p>

<h2>Common Questions</h2>
<h3>Can the police legally refuse an FIR?</h3>
<p>Not if you report a cognizable offence. Section 154 says the information must be written down and entered in the book.</p>
<h3>Where do I file a 22-A petition?</h3>
<p>In the Sessions Court of the district where the police station is. The Sessions Judge or an Additional Sessions Judge hears it as Justice of Peace.</p>
<h3>Do I need a lawyer for it?</h3>
<p>You can file it yourself, but a lawyer helps to show which offence the facts describe. That is the main question before the court.</p>
<h3>What if the court rejects my petition?</h3>
<p>You can challenge the order in the High Court, or file a private complaint under Section 200. Ask your lawyer which fits your facts.</p>
<h3>How do I get a copy of an FIR in Punjab?</h3>
<p>The complainant gets one from the police station. A Police Khidmat Markaz also gives FIR copies.</p>

<h2>Sources</h2>
<ul>
  <li><a href="https://pakistankanoon.com/statutes/crpc/" rel="noopener">Code of Criminal Procedure, Section 154</a></li>
  <li><a href="https://punjabpolice.gov.pk/faqs" rel="noopener">Punjab Police: common questions</a></li>
  <li><a href="https://advocategeneral.punjab.gov.pk/22A_22B" rel="noopener">Advocate General Punjab: Sections 22-A and 22-B</a></li>
  <li>Muhammad Bashir v. SHO Okara Cantt, PLD 2007 SC 539, and Younas Abbas v. Additional Sessions Judge Chakwal, PLD 2016 SC 581</li>
  <li><a href="${SHC}/MjA4MTE5Y2Ztcy1kYzgz" rel="noopener">Sindh High Court, Crl. Misc. Application 764 of 2023</a>, on notice to the other side</li>
</ul>
<p>Checked on 26 December 2026.</p>
`,
  },
  {
    slug: "stay-order-pakistan-temporary-injunction-procedure",
    image: "/images/blog/judge.svg",
    imageAlt: "Drawing of a judge with scales",
    title: "Stay Order in Pakistan: How to Get One, How Long It Lasts",
    description: "A stay order needs three things: an arguable case, more harm to you than to the other side, and loss that money cannot repair. It can end after six months.",
    publishedAt: "2026-12-26",
    author: "Lawyer Diary",
    badgeLabel: "Legal guide",
    keywords: ["stay order Pakistan", "temporary injunction Pakistan", "Order XXXIX Rules 1 and 2 CPC", "stay order duration"],
    content: `
<p>A stay order, or temporary injunction, tells someone to stop doing something until the court decides the case. In a civil case you ask for it under Order XXXIX, Rules 1 and 2 of the Code of Civil Procedure. The court looks for three things, and all three must be there.</p>

<h2>The Three Things You Must Show</h2>
${table("The three tests for a stay order", [
  ["Test", "In plain words", "What helps"],
  ["Prima facie case", "You have a real case to argue", "Title deed, fard, agreement, receipts"],
  ["Balance of convenience", "You would suffer more without the order than they would with it", "Proof of possession, photos, dates"],
  ["Irreparable loss", "Money later could not put it right", "Proof that sale, building or demolition is close"],
], 620)}
<p>If one is missing, the court can refuse. A strong claim is not enough when money could make up the loss.</p>

<h2>How to Apply</h2>
<ol>
  <li><strong>File the main case.</strong> A stay order goes with a suit, for example for a declaration, possession or performance of a contract.</li>
  <li><strong>File the stay application with it.</strong> Add an affidavit and the papers that prove your three points.</li>
  <li><strong>Ask for an early order if it is urgent.</strong> The court can stop the other side before hearing them, but it must record its reasons.</li>
  <li><strong>Serve the notice.</strong> Do it quickly. Delay gives the other side a reason to ask the court to cancel the order.</li>
  <li><strong>Argue the application.</strong> After hearing both sides, the court confirms, changes or ends the order.</li>
</ol>
<p>The court can add conditions, such as a security deposit or keeping accounts.</p>

<h2>How Long Does It Last?</h2>
<p>Under Rule 2-B, an order made under Rules 1 or 2 stops having effect after six months, unless the court extends it after hearing both sides and recording why. Put the date in your diary, and apply for the extension before it arrives.</p>

<h2>What If Someone Breaks It?</h2>
<p>Tell the court at once, with photos, dates and witnesses. In general the court can attach property and order detention for up to six months. The wording of the rule is not the same in every province, so your lawyer should check the local text.</p>

<h2>If a Stay Order Is Made Against You</h2>
<ul>
  <li>Obey it, even if you think it is wrong.</li>
  <li>File a reply with your papers before the next date.</li>
  <li>Ask the court to cancel it under Order XXXIX, Rule 4, if facts were hidden.</li>
  <li>Ask your lawyer about an appeal. The time limit is short. See our <a href="/blog/limitation-periods-pakistan-appeals-suits-table">table of limitation periods</a>.</li>
</ul>

<h2>Common Questions</h2>
<h3>How long is a stay order valid in Pakistan?</h3>
<p>Six months in a civil suit, unless the court extends it with recorded reasons after hearing the parties.</p>
<h3>Can I get a stay order in one day?</h3>
<p>In an urgent case the court can make an order before the other side is heard. It depends on your papers and on the judge.</p>
<h3>Can I get a stay order without filing a case?</h3>
<p>Not in the ordinary way. A temporary injunction protects the subject of a suit, so file the suit and the application together.</p>
<h3>Does a stay order mean I have won?</h3>
<p>No. It only keeps things as they are until the court decides the case.</p>

<h2>Sources</h2>
<ul>
  <li><a href="https://pakistankanoon.com/statutes/cpc/o-xxxix/" rel="noopener">Code of Civil Procedure, Order XXXIX</a></li>
  <li><a href="${SHC}/MTY0MjE0Y2Ztcy1kYzgz" rel="noopener">Sindh High Court, Revision Application 303 of 2021</a>, on the three tests, with Puri Terminal v. Government of Pakistan, 2004 SCMR 1092</li>
  <li><a href="https://rc.bhc.gov.pk/" rel="noopener">Balochistan High Court research centre</a>, note of 6 August 2026 on Rule 2-B</li>
</ul>
<p>Checked on 26 December 2026.</p>
`,
  },
  {
    slug: "legal-notice-pakistan-format-sample",
    image: "/images/blog/documents.svg",
    imageAlt: "Drawing of a person sorting documents",
    title: "Legal Notice in Pakistan: Format, Rules and a Sample",
    description: "A legal notice says what happened, what you want and by when. Copy a sample, and see when the law requires a notice in Pakistan and when it does not.",
    publishedAt: "2026-12-26",
    author: "Lawyer Diary",
    badgeLabel: "Legal guide",
    keywords: ["legal notice Pakistan", "legal notice format", "legal notice sample", "Section 80 CPC notice"],
    content: `
<p>A legal notice is a letter that tells someone what they did, what you want them to do, and the date by which they must do it. In most civil cases in Pakistan the law does not force you to send one. It is still a good step, because many disputes end there.</p>

<h2>When the Law Requires a Notice</h2>
${table("When a notice is required", [
  ["Case", "Rule"],
  ["Suit against the government or a public officer", "Section 80 CPC: written notice, then two months. If you skip it, the court gives the government at least three months to reply"],
  ["Pre-emption (haq shufa) in Punjab", "Section 13 of the 1991 Act: written notice by registered post with two truthful witnesses, within two weeks of knowing about the sale"],
  ["Talaq", "Section 7 MFLO: notice to the Union Council and a copy to the wife"],
  ["Your contract asks for one", "Follow the contract, including the address and number of days"],
], 560)}
<p>For other claims, such as unpaid money or a broken agreement, a notice is usually optional.</p>

<h2>What to Write</h2>
<ol>
  <li>Names and addresses of both sides</li>
  <li>The facts in date order, in short numbered points</li>
  <li>What you are owed or what must stop</li>
  <li>A clear date to comply</li>
  <li>What you will do if they do not</li>
</ol>
<p>Leave out insults and threats. The notice may be read by a judge one day.</p>

<h2>Sample Legal Notice</h2>
<pre lang="en" dir="ltr">LEGAL NOTICE

By registered post, acknowledgement due

Date: [Date]

To: [Name], son of [Father's Name], resident of [Address]

Subject: Payment of Rs. [Amount]

On behalf of my client, [Client Name], resident of [Address], I write to you as follows:

1. That on [Date] you agreed to pay my client Rs. [Amount] for [goods / services / loan].
2. That my client did [what was done] on [Date].
3. That Rs. [Amount] is still unpaid, although my client asked for it on [Dates].

You are asked to pay Rs. [Amount] to my client within [number] days of receiving this notice.

If you do not, my client will file a case in the competent court at your risk and cost.

A copy of this notice is kept in my office for record.

[Advocate's Name]
[Address and phone number]</pre>

<h2>How to Send It</h2>
<ul>
  <li>Use registered post with acknowledgement due, or a courier that gives proof of delivery.</li>
  <li>Keep the receipt, the tracking record and a signed copy.</li>
  <li>You can also send a copy by email or WhatsApp. Do not rely on that alone.</li>
</ul>

<h2>If You Receive One</h2>
<ul>
  <li>Do not ignore it, and do not reply in anger.</li>
  <li>Write down the date you received it.</li>
  <li>Take it to a lawyer with your papers before the date in the notice.</li>
  <li>Admit nothing in writing until you have had advice.</li>
</ul>

<h2>Common Questions</h2>
<h3>How many days should a legal notice give?</h3>
<p>There is no single rule. Many lawyers write 7, 15 or 30 days. Where a law or your contract sets a period, use that one.</p>
<h3>Can I send a legal notice without a lawyer?</h3>
<p>Yes, for most claims. A lawyer’s letter is often taken more seriously and avoids mistakes that hurt your case.</p>
<h3>What if they do not reply?</h3>
<p>Silence does not prove your claim, but it shows you tried. You can then file your case.</p>
<h3>Does a notice stop the limitation period?</h3>
<p>Do not count on it. The time to file keeps running, so check our <a href="/blog/limitation-periods-pakistan-appeals-suits-table">table of limitation periods</a> first.</p>

<h2>Sources</h2>
<ul>
  <li>Code of Civil Procedure 1908, Section 80</li>
  <li>Punjab Pre-emption Act 1991, Section 13</li>
  <li><a href="https://pakistankanoon.com/statutes.php/Muslim-Family-Laws-Ordinance,-1961/Section-7/" rel="noopener">Muslim Family Laws Ordinance 1961, Section 7</a></li>
</ul>
<p>Checked on 26 December 2026.</p>
`,
  },
  {
    slug: "cheque-bounce-pakistan-489-f-urdu",
    translation: "cheque-bounce-pakistan-489-f-procedure",
    image: "/images/blog/receipt.svg",
    imageAlt: "ادائیگی کی رسید پکڑے شخص کا خاکہ",
    title: "چیک باؤنس ہو جائے تو کیا کریں؟ دفعہ 489-F اور رقم کی وصولی",
    seoTitle: "چیک باؤنس پاکستان: دفعہ 489-F اور رقم کی وصولی",
    description: "چیک باؤنس ہونے پر دفعہ 489-F کے تحت تین سال تک قید ہو سکتی ہے۔ رقم واپس لینے کے لیے دیوانی عدالت میں وصولی کا دعویٰ دائر کریں۔",
    publishedAt: "2026-12-26",
    author: "Lawyer Diary",
    badgeLabel: "قانونی رہنمائی",
    keywords: ["چیک باؤنس", "دفعہ 489-F", "چیک باؤنس کی سزا", "رقم کی وصولی کا دعویٰ"],
    content: `
<div lang="ur" dir="rtl">
<p>پاکستان میں چیک باؤنس ہونے پر دو الگ راستے ہیں۔ تعزیراتِ پاکستان کی دفعہ 489-F کے تحت فوجداری مقدمہ چیک دینے والے کو سزا دلا سکتا ہے۔ رقم واپس لینے کے لیے دیوانی عدالت میں وصولی کا دعویٰ کرنا ہوتا ہے۔ آپ دونوں راستے اختیار کر سکتے ہیں۔</p>

<h2>دفعہ 489-F کیا کہتی ہے؟</h2>
<p>قرض واپس کرنے یا کوئی ذمہ داری پوری کرنے کے لیے بددیانتی سے ایسا چیک دینا جرم ہے جسے بینک ادا نہ کرے۔ سزا تین سال تک قید، جرمانہ، یا دونوں ہے۔</p>
<p>چیک دینے والا بچ سکتا ہے اگر وہ ثابت کر دے کہ اس نے بینک سے ادائیگی کا انتظام کر رکھا تھا اور غلطی بینک کی تھی۔</p>

<h2>صرف چیک باؤنس ہونا کافی نہیں</h2>
<p>سندھ ہائی کورٹ نے نومبر 2025 میں دہرایا کہ صرف چیک واپس ہونے سے جرم ثابت نہیں ہوتا۔ یہ دکھانا ضروری ہے کہ:</p>
<ul>
  <li>ایسا قرض یا ذمہ داری موجود تھی جسے قانون مانتا ہے، اور</li>
  <li>چیک دیتے وقت نیت بددیانتی کی تھی۔</li>
</ul>
<p>عدالت نے سپریم کورٹ کے 2023 کے فیصلے کا حوالہ بھی دیا کہ یہ دفعہ رقم وصول کرنے کا ذریعہ نہیں۔ اس کے لیے دیوانی دعویٰ ہے۔</p>

<h2>آپ کو کون سا راستہ چاہیے؟</h2>
${table("فوجداری مقدمے اور دیوانی دعوے کا موازنہ", [
  ["", "فوجداری مقدمہ", "وصولی کا دعویٰ"],
  ["قانون", "دفعہ 489-F تعزیراتِ پاکستان", "آرڈر 37 ضابطہ دیوانی"],
  ["کیا مل سکتا ہے", "ملزم کو سزا", "رقم کی ڈگری"],
  ["کہاں سے شروع ہوتا ہے", "تھانہ", "دیوانی عدالت"],
  ["کیا دکھانا ہے", "اصل ذمہ داری اور بددیانتی", "چیک، بینک کی پرچی اور باقی رقم"],
  ["وقت کی حد", "جلد رپورٹ کریں، دیر سے سوال اٹھتے ہیں", "رقم واجب ہونے سے تین سال"],
])}

<h2>قدم بہ قدم کیا کریں</h2>
<ol>
  <li><strong>بینک سے واپسی کی پرچی لیں۔</strong> اس پر تاریخ اور وجہ لکھی ہوتی ہے۔ اصل چیک سنبھال کر رکھیں۔</li>
  <li><strong>قرض کا ثبوت جمع کریں۔</strong> معاہدہ، بل، رسید، بینک ٹرانسفر یا واٹس ایپ پیغام۔</li>
  <li><strong>تحریری طور پر رقم مانگیں۔</strong> قانونی نوٹس سے دوسرے فریق کو آخری موقع ملتا ہے اور آپ کے پاس ریکارڈ رہتا ہے۔</li>
  <li><strong>فوجداری راستے کا فیصلہ کریں۔</strong> درخواست، چیک اور پرچی لے کر تھانے جائیں۔</li>
  <li><strong>وقت پر دعویٰ دائر کریں۔</strong> وکیل آرڈر 37 کے تحت دعویٰ دائر کرتا ہے۔ اس میں دوسرے فریق کو دفاع کے لیے عدالت سے اجازت لینی پڑتی ہے۔</li>
</ol>

<h2>489-F میں ضمانت</h2>
<p>زیادہ سے زیادہ سزا تین سال ہے، اس لیے یہ جرم دفعہ 497 کی ممنوعہ شق میں نہیں آتا۔ اس سے ملزم کو فائدہ ہوتا ہے، مگر عدالت ہر مقدمے کے حقائق دیکھتی ہے۔ مزید کے لیے ہماری <a href="/guides/criminal-bail-application-pakistan">ضمانت کی گائیڈ</a> پڑھیں۔</p>

<h2>بھارتی قانون پر بھروسا نہ کریں</h2>
<p>انٹرنیٹ پر کئی صفحات 30 دن کے نوٹس، 15 دن کے انتظار اور دفعہ 138 کا ذکر کرتے ہیں۔ یہ بھارت کا قانون ہے۔ پاکستان میں 489-F کے مقدمے کے لیے یہ شرط نہیں۔</p>

<h2>عام سوالات</h2>
<h3>پاکستان میں چیک باؤنس کی سزا کیا ہے؟</h3>
<p>دفعہ 489-F کے تحت تین سال تک قید، جرمانہ، یا دونوں۔ بددیانتی ثابت کرنا ضروری ہے۔</p>
<h3>کیا پولیس میری رقم واپس دلا سکتی ہے؟</h3>
<p>یہ پولیس کا کام نہیں۔ رقم کے لیے دیوانی عدالت میں آرڈر 37 کے تحت دعویٰ کریں۔</p>
<h3>دعویٰ دائر کرنے کے لیے کتنا وقت ہے؟</h3>
<p>رقم واجب ہونے سے تین سال، قانونِ میعاد 1908 کے آرٹیکل 64-A کے تحت۔ درست تاریخ وکیل سے نکلوائیں۔</p>
<h3>کیا پہلے قانونی نوٹس بھیجنا ضروری ہے؟</h3>
<p>دفعہ 489-F میں یہ شرط نہیں۔ پھر بھی نوٹس مفید ہے، کیونکہ اس سے صلح کا موقع ملتا ہے۔</p>

<h2>حوالہ جات</h2>
<ul>
  <li><a href="https://pakistankanoon.com/statutes/ppc/" rel="noopener">تعزیراتِ پاکستان، دفعہ 489-F</a></li>
  <li><a href="${SHC}/MzA0NDc3Y2Ztcy1kYzgz" rel="noopener">سندھ ہائی کورٹ، درخواستِ ضمانت 2097 سال 2025</a></li>
  <li><a href="${SHC}/MjIwOTAzY2Ztcy1kYzgz" rel="noopener">سندھ ہائی کورٹ، پہلی اپیل 88 سال 2024</a>، تین سال کی میعاد پر</li>
</ul>
<p>یہ معلومات 26 دسمبر 2026 کو دیکھی گئیں۔ وکیل تلاش کرنے کے لیے <a href="/ur/lawyers">وکلا کی ڈائریکٹری</a> دیکھیں۔</p>
</div>
`,
  },
  {
    slug: "succession-certificate-pakistan-nadra-urdu",
    translation: "succession-certificate-pakistan-nadra",
    image: "/images/blog/documents.svg",
    imageAlt: "کاغذات ترتیب دیتے شخص کا خاکہ",
    title: "نادرا سے وراثتی سرٹیفکیٹ کیسے بنوائیں؟ مکمل طریقہ",
    description: "قانونی وارث نادرا کے دفتر میں درخواست دیں، 14 دن کا نوٹس چلتا ہے، پھر ہر وارث بائیومیٹرک دیتا ہے۔ جھگڑا ہو یا وارث نابالغ ہو تو عدالت جائیں۔",
    publishedAt: "2026-12-26",
    author: "Lawyer Diary",
    badgeLabel: "قانونی رہنمائی",
    keywords: ["وراثتی سرٹیفکیٹ", "نادرا وراثت", "جانشینی سرٹیفکیٹ", "سکسیشن سرٹیفکیٹ"],
    content: `
<div lang="ur" dir="rtl">
<p>کسی کے انتقال کے بعد بینک یا زمین کا دفتر خاندان سے وارث ہونے کا ثبوت مانگتا ہے۔ اگر سب وارث بالغ ہوں اور متفق ہوں تو نادرا یہ ثبوت عدالت کے بغیر دے سکتا ہے۔ جھگڑا ہو یا کوئی وارث نابالغ ہو تو عدالت جانا پڑتا ہے۔</p>

<h2>دو کاغذ، دو استعمال</h2>
<ul>
  <li><strong>سکسیشن سرٹیفکیٹ:</strong> منقولہ جائیداد کے لیے، جیسے بینک کی رقم، شیئرز اور بچت سرٹیفکیٹ۔</li>
  <li><strong>لیٹر آف ایڈمنسٹریشن:</strong> غیر منقولہ جائیداد کے لیے، جیسے زمین، مکان یا دکان۔</li>
</ul>
<p>دونوں میں ہر وارث کا حصہ لکھا ہوتا ہے۔ ان کا قانونی اثر عدالت کے سرٹیفکیٹ جیسا ہے۔</p>

<h2>نادرا میں کون درخواست دے سکتا ہے؟</h2>
<ul>
  <li>سب وارث متفق ہوں کہ وارث کون ہیں اور جائیداد کیا ہے۔</li>
  <li>کوئی وارث نابالغ نہ ہو۔</li>
  <li>مرحوم اسی علاقے میں رہتے ہوں یا جائیداد وہاں ہو۔</li>
</ul>

<h2>ضروری کاغذات</h2>
<ul>
  <li>وفات کا سرٹیفکیٹ</li>
  <li>تمام قانونی وارثوں کی فہرست اور شناختی کارڈ کی کاپیاں</li>
  <li>اجازت نامہ، اگر ایک وارث سب کی طرف سے درخواست دے</li>
  <li>جائیداد کی تفصیل، جیسے اکاؤنٹ نمبر یا فرد</li>
</ul>

<h2>طریقہ کار</h2>
<ol>
  <li><strong>درخواست:</strong> سب وارث مل کر درخواست دیں یا ایک کو اجازت دیں۔</li>
  <li><strong>نوٹس:</strong> نادرا اپنے ویب پورٹل اور ایک انگریزی اور ایک اردو اخبار میں نوٹس دیتا ہے۔</li>
  <li><strong>14 دن کا انتظار:</strong> اس دوران کوئی بھی اعتراض کر سکتا ہے۔</li>
  <li><strong>بائیومیٹرک:</strong> اعتراض نہ ہو تو ہر وارث پاکستان میں یا بیرونِ ملک بائیومیٹرک دیتا ہے۔</li>
  <li><strong>سرٹیفکیٹ:</strong> نادرا ہر وارث کے حصے کے ساتھ سرٹیفکیٹ جاری کرتا ہے۔</li>
</ol>

<h2>عدالت کب جانا پڑتا ہے؟</h2>
<ul>
  <li>کوئی کہے کہ کسی وارث کا نام چھوڑا گیا یا غلط شامل کیا گیا۔</li>
  <li>جائیداد پر اختلاف ہو۔</li>
  <li>کوئی وارث 18 سال سے کم عمر ہو۔</li>
</ul>
<p>اسلام آباد کے قانون کے تحت عدالت اس وقت مقدمہ لیتی ہے جب نادرا انکار کر چکا ہو۔ نادرا کا انکار تحریری طور پر لیں۔</p>

<h2>بیرونِ ملک وارث</h2>
<p>بائیومیٹرک کے لیے پاکستان آنا ضروری نہیں۔ 2021 میں حکومت نے لندن، مانچسٹر، برمنگھم، بریڈفورڈ، جدہ، ریاض، مدینہ، دبئی، ابوظہبی اور دوحہ کے مشن بتائے تھے۔ جانے سے پہلے مشن سے پوچھ لیں، کیونکہ فہرست بدل سکتی ہے۔</p>

<h2>فیس کتنی ہے؟</h2>
<p>درخواست سے پہلے نادرا کے دفتر سے موجودہ فیس پوچھیں۔ خبروں میں 10,000 اور 20,000 روپے کا ذکر ہے۔ ستمبر 2024 میں سندھ ہائی کورٹ نے اپنے سامنے کے مقدمے میں عام فیس سے زیادہ لینے سے عارضی طور پر روکا تھا، اس لیے رقم جگہ کے حساب سے مختلف ہو سکتی ہے۔</p>

<h2>عام سوالات</h2>
<h3>نادرا کا سرٹیفکیٹ کتنے دن میں ملتا ہے؟</h3>
<p>صرف نوٹس کے 14 دن ہیں۔ اس کے بعد یہ اس پر ہے کہ سب وارث کتنی جلدی بائیومیٹرک دیتے ہیں۔</p>
<h3>کیا ایک وارث اکیلا درخواست دے سکتا ہے؟</h3>
<p>جی ہاں، اگر باقی وارث اسے اجازت دیں۔ بائیومیٹرک پھر بھی سب کو دینا ہوگا۔</p>
<h3>کیا بیٹیوں کو حصہ ملتا ہے؟</h3>
<p>جی ہاں۔ ہر قانونی وارث کا نام اور اس کا حصہ لکھنا ضروری ہے۔</p>
<h3>کیا یہ عدالت کے سرٹیفکیٹ کے برابر ہے؟</h3>
<p>جی ہاں۔ قانون اسے سکسیشن ایکٹ 1925 کے سرٹیفکیٹ جیسا اثر دیتا ہے۔</p>

<h2>حوالہ جات</h2>
<ul>
  <li><a href="https://molaw.gov.pk/" rel="noopener">وزارتِ قانون و انصاف</a>: لیٹرز آف ایڈمنسٹریشن اینڈ سکسیشن سرٹیفکیٹس ایکٹ 2020</li>
  <li><a href="https://www.dawn.com/news/1859687" rel="nofollow noopener">ڈان، ستمبر 2024</a>، فیس پر سندھ ہائی کورٹ کا حکم</li>
</ul>
<p>یہ معلومات 26 دسمبر 2026 کو دیکھی گئیں۔ صوبوں میں تفصیلات مختلف ہو سکتی ہیں۔</p>
</div>
`,
  },
];
