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
    updatedAt: "2026-12-31",
    author: "Lawyer Diary",
    badgeLabel: "Legal guide",
    keywords: ["cheque bounce Pakistan", "489-F PPC", "dishonoured cheque", "recovery suit Order XXXVII", "cheque bounce punishment Pakistan", "489-F bail", "cheque bounce in Islam"],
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
<p>The offence is non-bailable. That means bail is not automatic: a court has to grant it. But the longest sentence is three years, so the offence is outside the prohibitory clause of Section 497 of the Criminal Procedure Code. For such offences the courts say that bail is the rule and refusal is the exception. Each court still looks at the facts. Our <a href="/guides/criminal-bail-application-pakistan">bail guide</a> explains the grounds.</p>

<h2>If a Case Is Filed Against You</h2>
<ol>
  <li><strong>See a lawyer at once.</strong> If you have not been arrested, the lawyer can ask the court for bail before arrest. In April 2026 the Sindh High Court confirmed this kind of bail in a case about a cheque for Rs 1.5 million.</li>
  <li><strong>Get a copy of the FIR.</strong> Check the date, the amount and the reason it gives for the cheque.</li>
  <li><strong>Collect your papers.</strong> The agreement, receipts, bank statements and messages that show why you gave the cheque and what you have already paid.</li>
  <li><strong>Write down the dates.</strong> When you gave the cheque, when it was refused and when the FIR was made. Courts have counted a long, unexplained delay in the accused’s favour.</li>
  <li><strong>Do not ignore the civil suit.</strong> It is a separate case with its own dates. Bail in the criminal case does not end it.</li>
</ol>
<h3>Defences the courts have looked at</h3>
<ul>
  <li><strong>The cheque was only security.</strong> In June 2026 the Sindh High Court granted bail where the two sides disagreed on this. It left the question for the trial.</li>
  <li><strong>There is no proof of the debt.</strong> In March 2026 the same court upheld an acquittal. The complainant had not proved that he paid the Rs 1 million, or what it was for.</li>
  <li><strong>The dispute is about a contract.</strong> The Supreme Court has said that Section 489-F protects people from fraud. It is not a way to force payment in a civil dispute.</li>
</ul>
<p>Bail does not end the case, and none of these points wins by itself. The trial court decides after hearing the evidence.</p>

<h2>Can the Two Sides Settle?</h2>
<p>Yes. The person who received the cheque can agree to end the case. The Sindh High Court has accepted settlements even after conviction, and acquitted the accused. In those cases it gave its permission first, under Section 345 of the Criminal Procedure Code. Business Recorder has reported a Lahore High Court ruling that permission is not needed. We could not open that judgment, so ask your lawyer what your court requires.</p>
<p>Put the settlement in writing. Say how much is paid, on what dates, and who returns the original cheque. File it in court. A private promise does not close an FIR.</p>

<h2>Company Cheques</h2>
<p>Signing for a company does not always protect you. In 2022 the Lahore High Court said that a company can be prosecuted under Section 489-F. The person who signed can be prosecuted too, depending on their role and control in the company. Dishonesty must still be proved.</p>

<h2>What Islam Says</h2>
<p>Pakistani courts decide a cheque case under the laws above. This section is about your duty before Allah.</p>
<h3>For the person who owes the money</h3>
<ul>
  <li><strong>Keep your agreements.</strong> The Quran tells believers to fulfil their contracts (5:1).</li>
  <li><strong>Do not delay if you can pay.</strong> The Prophet (peace be upon him) called delay by a person who has the money injustice (Sahih al-Bukhari 2400).</li>
  <li><strong>Do not deceive.</strong> Giving a cheque that you know will not be paid misleads the other person. The Prophet (peace be upon him) said that one who deceives is not of him (Sahih Muslim 102).</li>
  <li><strong>A debt stays a debt.</strong> A hadith says that a believer’s soul is held back by a debt until it is paid (Jami at-Tirmidhi 1078). Tell your family about your debts and write them down.</li>
</ul>
<h3>For the person who is owed the money</h3>
<ul>
  <li><strong>You may ask for your right.</strong> The Prophet (peace be upon him) said that a creditor has the right to speak up (Sahih al-Bukhari 2390).</li>
  <li><strong>Give time to someone who truly cannot pay.</strong> The Quran says to wait until things are easier for them, and that letting the debt go as charity is better (2:280).</li>
  <li><strong>Write debts down.</strong> The longest verse of the Quran is about recording a debt and its date (2:282). This also helps you in court.</li>
</ul>
<h3>Can someone be punished for not paying?</h3>
<p>A hadith says that when a person who can pay delays, it becomes lawful to speak against them and punish them (Sunan Abi Dawud 3628). The early scholar Ibn al-Mubarak explained the punishment as imprisonment. This is about a person who has the money. A person in real hardship should be given time.</p>
<h3>Can you charge extra for late payment?</h3>
<p>Jamia Banuri Town in Karachi says no. In its fatwa, extra money taken as a fine because the price was paid late is haram, even if the delay lasted years. You take back what you are owed. If the other person freely adds something, with no pressure and no condition, the same fatwa allows it.</p>
<p>Two points are treated differently by some scholars:</p>
<ul>
  <li><strong>Charity clause:</strong> a standard used by Islamic banks lets a customer promise to give a sum to charity if they delay without a good reason. The lender cannot keep that money.</li>
  <li><strong>Collection costs:</strong> SeekersGuidance, a Sunni teaching site, says that the real cost of collecting the debt may be claimed.</li>
</ul>
<p>For your own case, show the papers to a mufti you trust.</p>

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
<h3>Is 489-F a bailable offence?</h3>
<p>No. The Sindh High Court describes it as non-bailable, so you need a court order. Bail is usually granted, because the longest sentence is three years.</p>
<h3>Can a 489-F case be withdrawn after payment?</h3>
<p>The two sides can settle, and the court can then acquit the accused. Payment alone does not close the case. File the settlement in court.</p>
<h3>Is it haram to give a cheque that will bounce?</h3>
<p>If you know it will not be paid and you hide that, it is deception, which Islam forbids. An honest mistake or a sudden loss is different, but you still owe the debt.</p>
<h3>Must I send a legal notice first?</h3>
<p>Section 489-F does not require one. It is still useful, because it shows you asked for payment and gives the person a chance to settle.</p>

<h2>Sources</h2>
<h3>Law and court orders</h3>
<ul>
  <li><a href="https://pakistankanoon.com/statutes/ppc/" rel="noopener">Pakistan Penal Code, Section 489-F</a></li>
  <li><a href="${SHC}/MzA0NDc3Y2Ztcy1kYzgz" rel="noopener">Sindh High Court, Criminal Bail Application 2097 of 2025</a>, which cites 2023 SCMR 1944</li>
  <li><a href="${SHC}/MjIwOTAzY2Ztcy1kYzgz" rel="noopener">Sindh High Court, 1st Appeal No. 88 of 2024</a>, on the three-year limit</li>
  <li><a href="${SHC}/MTY1MDI4Y2Ztcy1kYzgz" rel="noopener">Sindh High Court, Criminal Bail Application 307 of 2022</a>, on 489-F being non-bailable</li>
  <li><a href="${SHC}/MzE1NDgxY2Ztcy1kYzgz" rel="noopener">Sindh High Court, Criminal Bail Application 2416 of 2025</a>, on bail before arrest. It cites the Supreme Court in PLD 2026 SC 75 and 2022 SCMR 592</li>
  <li><a href="${SHC}/MzE3MDQ3Y2Ztcy1kYzgz" rel="noopener">Sindh High Court, Criminal Bail Application 1488 of 2026</a>, on cheques given as security</li>
  <li><a href="${SHC}/MzIzODM3Y2Ztcy1kYzgz" rel="noopener">Sindh High Court, Criminal Bail Application 1208 of 2026</a>, on what must be proved and on delay</li>
  <li><a href="${SHC}/MzA4NjQ5Y2Ztcy1kYzgz" rel="noopener">Sindh High Court, Criminal Acquittal Appeal S-59 of 2025</a>, on missing proof of the debt</li>
  <li>Sindh High Court, <a href="${SHC}/MjkwODk3Y2Ztcy1kYzgz" rel="noopener">Criminal Revision S-91 of 2025</a> and <a href="${SHC}/MzE5MjE1Y2Ztcy1kYzgz" rel="noopener">S-89 of 2024</a>, on settlement</li>
  <li><a href="https://www.brecorder.com/news/40355444" rel="nofollow noopener">Business Recorder</a>, on the Lahore High Court and settlement without permission</li>
  <li><a href="https://www.pljlawsite.com/html/PLJ2023CR446.htm" rel="nofollow noopener">Kabeer Akbar v. State, Lahore High Court, PLJ 2023 Cr.C. 446</a>, on company cheques</li>
</ul>
<h3>Quran, hadith and scholars</h3>
<ul>
  <li>Quran <a href="https://quran.com/2/280" rel="noopener">2:280</a>, <a href="https://quran.com/2/282" rel="noopener">2:282</a> and <a href="https://quran.com/5/1" rel="noopener">5:1</a></li>
  <li>Sahih al-Bukhari <a href="https://sunnah.com/bukhari:2390" rel="noopener">2390</a> and <a href="https://sunnah.com/bukhari:2400" rel="noopener">2400</a>, <a href="https://sunnah.com/muslim:102" rel="noopener">Sahih Muslim 102</a>, <a href="https://sunnah.com/abudawud:3628" rel="noopener">Sunan Abi Dawud 3628</a> and <a href="https://sunnah.com/tirmidhi:1078" rel="noopener">Jami at-Tirmidhi 1078</a></li>
  <li><a href="https://www.banuri.edu.pk/readquestion/qimat-ki-adaigi-men-takheer-ki-waja-sy-maali-jurmana-lgana-jaiz-ni-144305100802/02-01-2022" rel="noopener">Jamia Banuri Town, fatwa 144305100802</a>, on extra money for late payment</li>
  <li><a href="https://seekersguidance.org/uncategorized/are-additional-charges-through-debt-collection-valid/" rel="noopener">SeekersGuidance</a>, on collection costs and the charity clause in the AAOIFI standards</li>
</ul>
<p>Checked on 31 December 2026. This is general information. For your own case, speak to a lawyer. You can <a href="/lawyers">find one in our directory</a>.</p>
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
    updatedAt: "2026-12-31",
    author: "Lawyer Diary",
    badgeLabel: "قانونی رہنمائی",
    keywords: ["چیک باؤنس", "دفعہ 489-F", "چیک باؤنس کی سزا", "رقم کی وصولی کا دعویٰ", "489-F میں ضمانت", "چیک باؤنس اسلام میں"],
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
<p>یہ جرم ناقابلِ ضمانت ہے، یعنی ضمانت خود بخود نہیں ملتی بلکہ عدالت دیتی ہے۔ لیکن زیادہ سے زیادہ سزا تین سال ہے، اس لیے یہ جرم ضابطہ فوجداری کی دفعہ 497 کی ممنوعہ شق میں نہیں آتا۔ ایسے جرائم میں عدالتیں کہتی ہیں کہ ضمانت دینا اصول ہے اور انکار استثنا۔ پھر بھی عدالت ہر مقدمے کے حقائق دیکھتی ہے۔ مزید کے لیے ہماری <a href="/guides/criminal-bail-application-pakistan">ضمانت کی گائیڈ</a> پڑھیں۔</p>

<h2>اگر مقدمہ آپ کے خلاف ہو</h2>
<ol>
  <li><strong>فوراً وکیل سے ملیں۔</strong> اگر گرفتاری نہیں ہوئی تو وکیل عدالت سے ضمانت قبل از گرفتاری مانگ سکتا ہے۔ اپریل 2026 میں سندھ ہائی کورٹ نے 15 لاکھ روپے کے چیک کے ایک مقدمے میں یہ ضمانت برقرار رکھی۔</li>
  <li><strong>ایف آئی آر کی نقل لیں۔</strong> دیکھیں کہ اس میں تاریخ، رقم اور چیک دینے کی وجہ کیا لکھی ہے۔</li>
  <li><strong>اپنے کاغذات جمع کریں۔</strong> معاہدہ، رسیدیں، بینک اسٹیٹمنٹ اور پیغامات، جن سے پتا چلے کہ چیک کیوں دیا تھا اور آپ کتنی رقم ادا کر چکے ہیں۔</li>
  <li><strong>تاریخیں لکھ لیں۔</strong> چیک کب دیا، کب واپس ہوا اور ایف آئی آر کب ہوئی۔ عدالتوں نے لمبی اور بلا وجہ دیر کو ملزم کے حق میں گنا ہے۔</li>
  <li><strong>دیوانی دعوے کو نظر انداز نہ کریں۔</strong> وہ الگ مقدمہ ہے اور اس کی تاریخیں بھی الگ ہیں۔ فوجداری مقدمے میں ضمانت ملنے سے وہ ختم نہیں ہوتا۔</li>
</ol>
<h3>وہ دفاع جن پر عدالتوں نے غور کیا</h3>
<ul>
  <li><strong>چیک صرف سیکیورٹی کے طور پر دیا تھا۔</strong> جون 2026 میں سندھ ہائی کورٹ نے ایسے مقدمے میں ضمانت دی جہاں فریقین کا اسی بات پر اختلاف تھا۔ اصل فیصلہ ٹرائل پر چھوڑ دیا گیا۔</li>
  <li><strong>قرض کا ثبوت نہیں ہے۔</strong> مارچ 2026 میں اسی عدالت نے ایک ملزم کی بریت برقرار رکھی۔ شکایت کرنے والا یہ ثابت نہیں کر سکا تھا کہ اس نے 10 لاکھ روپے دیے تھے، یا کس لیے دیے تھے۔</li>
  <li><strong>جھگڑا معاہدے کا ہے۔</strong> سپریم کورٹ کہہ چکی ہے کہ دفعہ 489-F لوگوں کو دھوکے سے بچانے کے لیے ہے، دیوانی جھگڑے میں زبردستی رقم نکلوانے کے لیے نہیں۔</li>
</ul>
<p>ضمانت سے مقدمہ ختم نہیں ہوتا، اور ان میں سے کوئی ایک بات اکیلے مقدمہ نہیں جتواتی۔ فیصلہ ٹرائل کورٹ شہادتیں سننے کے بعد کرتی ہے۔</p>

<h2>کیا فریقین صلح کر سکتے ہیں؟</h2>
<p>جی ہاں۔ جسے چیک دیا گیا تھا، وہ مقدمہ ختم کرنے پر راضی ہو سکتا ہے۔ سندھ ہائی کورٹ نے سزا ہو جانے کے بعد بھی صلح قبول کی اور ملزم کو بری کیا۔ ان مقدموں میں عدالت نے پہلے ضابطہ فوجداری کی دفعہ 345 کے تحت اجازت دی۔ بزنس ریکارڈر نے لاہور ہائی کورٹ کے ایک فیصلے کی خبر دی ہے کہ اجازت ضروری نہیں۔ ہم وہ فیصلہ خود نہیں کھول سکے، اس لیے وکیل سے پوچھیں کہ آپ کی عدالت میں کیا کرنا ہو گا۔</p>
<p>صلح نامہ لکھ کر کریں۔ اس میں درج کریں کہ کتنی رقم کن تاریخوں پر دی جائے گی اور اصل چیک کون واپس کرے گا۔ پھر اسے عدالت میں جمع کرائیں۔ آپس کے زبانی وعدے سے ایف آئی آر ختم نہیں ہوتی۔</p>

<h2>کمپنی کا چیک</h2>
<p>کمپنی کی طرف سے دستخط کرنے والا ہر بار محفوظ نہیں ہوتا۔ 2022 میں لاہور ہائی کورٹ نے کہا کہ دفعہ 489-F کے تحت کمپنی پر بھی مقدمہ چل سکتا ہے۔ دستخط کرنے والے پر بھی چل سکتا ہے، لیکن یہ کمپنی میں اس کے عہدے اور اختیار پر منحصر ہے۔ بددیانتی پھر بھی ثابت کرنا ہو گی۔</p>

<h2>اسلام کیا کہتا ہے؟</h2>
<p>پاکستان کی عدالتیں چیک کے مقدمے کا فیصلہ اوپر بتائے گئے قوانین کے تحت کرتی ہیں۔ یہ حصہ اس ذمہ داری کے بارے میں ہے جو اللہ کے سامنے ہے۔</p>
<h3>جس نے رقم دینی ہے</h3>
<ul>
  <li><strong>وعدہ اور معاہدہ پورا کریں۔</strong> قرآن ایمان والوں کو اپنے معاہدے پورے کرنے کا حکم دیتا ہے (المائدہ 1)۔</li>
  <li><strong>رقم ہو تو دیر نہ کریں۔</strong> نبی کریم ﷺ نے مال رکھنے والے کی ٹال مٹول کو ظلم فرمایا (صحیح بخاری 2400)۔</li>
  <li><strong>دھوکا نہ دیں۔</strong> ایسا چیک دینا جس کے بارے میں معلوم ہو کہ ادا نہیں ہو گا، دوسرے کو دھوکے میں رکھنا ہے۔ نبی کریم ﷺ نے فرمایا کہ دھوکا دینے والا مجھ سے نہیں (صحیح مسلم 102)۔</li>
  <li><strong>قرض، قرض ہی رہتا ہے۔</strong> حدیث میں ہے کہ مومن کی روح قرض کی وجہ سے رکی رہتی ہے جب تک وہ ادا نہ ہو جائے (جامع ترمذی 1078)۔ اپنے قرضے لکھ کر رکھیں اور گھر والوں کو بتا دیں۔</li>
</ul>
<h3>جس نے رقم لینی ہے</h3>
<ul>
  <li><strong>آپ اپنا حق مانگ سکتے ہیں۔</strong> نبی کریم ﷺ نے فرمایا کہ حق والے کو بات کہنے کا حق ہے (صحیح بخاری 2390)۔</li>
  <li><strong>جو واقعی ادا نہیں کر سکتا، اسے وقت دیں۔</strong> قرآن کہتا ہے کہ تنگ دست کو آسانی تک مہلت دو، اور قرض صدقہ کر کے چھوڑ دینا زیادہ بہتر ہے (البقرہ 280)۔</li>
  <li><strong>لین دین لکھیں۔</strong> قرآن کی سب سے لمبی آیت قرض اور اس کی مدت لکھنے کے بارے میں ہے (البقرہ 282)۔ یہ تحریر عدالت میں بھی کام آتی ہے۔</li>
</ul>
<h3>کیا ادائیگی نہ کرنے پر سزا دی جا سکتی ہے؟</h3>
<p>حدیث میں ہے کہ جو ادا کر سکتا ہو اور پھر بھی ٹالے، اسے سخت بات کہنا اور سزا دینا جائز ہو جاتا ہے (سنن ابی داؤد 3628)۔ عبداللہ بن مبارکؒ نے اس سزا کا مطلب قید بتایا ہے۔ یہ حکم اس کے لیے ہے جس کے پاس رقم ہو۔ جو واقعی تنگ دست ہو، اسے مہلت دینی چاہیے۔</p>
<h3>کیا دیر ہونے پر زیادہ رقم لے سکتے ہیں؟</h3>
<p>جامعہ بنوری ٹاؤن کراچی کا جواب ہے: نہیں۔ اس کے فتوے کے مطابق قیمت دیر سے ملنے پر جرمانے کے طور پر زیادہ رقم لینا حرام ہے، چاہے دیر کئی سال کی ہو۔ آپ اپنی اصل رقم لیں۔ اگر دوسرا شخص کسی دباؤ اور شرط کے بغیر اپنی خوشی سے کچھ زیادہ دے تو اسی فتوے میں اس کی اجازت ہے۔</p>
<p>دو باتوں کو بعض علما الگ دیکھتے ہیں:</p>
<ul>
  <li><strong>صدقے کی شرط:</strong> اسلامی بینکوں کے ایک معیار کے مطابق گاہک یہ وعدہ کر سکتا ہے کہ بلا وجہ دیر کی تو کچھ رقم صدقہ کرے گا۔ یہ رقم قرض دینے والا خود نہیں رکھ سکتا۔</li>
  <li><strong>وصولی کا خرچ:</strong> دینی تعلیم کی سنی ویب سائٹ SeekersGuidance کے مطابق قرض وصول کرنے پر جو اصل خرچ آیا ہو، وہ مانگا جا سکتا ہے۔</li>
</ul>
<p>اپنے معاملے میں کاغذات کسی ایسے مفتی کو دکھائیں جن پر آپ کو اعتماد ہو۔</p>

<h2>بھارتی قانون پر بھروسا نہ کریں</h2>
<p>انٹرنیٹ پر کئی صفحات 30 دن کے نوٹس، 15 دن کے انتظار اور دفعہ 138 کا ذکر کرتے ہیں۔ یہ بھارت کا قانون ہے۔ پاکستان میں 489-F کے مقدمے کے لیے یہ شرط نہیں۔</p>

<h2>عام سوالات</h2>
<h3>پاکستان میں چیک باؤنس کی سزا کیا ہے؟</h3>
<p>دفعہ 489-F کے تحت تین سال تک قید، جرمانہ، یا دونوں۔ بددیانتی ثابت کرنا ضروری ہے۔</p>
<h3>کیا پولیس میری رقم واپس دلا سکتی ہے؟</h3>
<p>یہ پولیس کا کام نہیں۔ رقم کے لیے دیوانی عدالت میں آرڈر 37 کے تحت دعویٰ کریں۔</p>
<h3>دعویٰ دائر کرنے کے لیے کتنا وقت ہے؟</h3>
<p>رقم واجب ہونے سے تین سال، قانونِ میعاد 1908 کے آرٹیکل 64-A کے تحت۔ درست تاریخ وکیل سے نکلوائیں۔</p>
<h3>سیکیورٹی کے طور پر دیے گئے چیک کا کیا ہو گا؟</h3>
<p>چیک کسی قرض یا ذمہ داری کے لیے ہونا چاہیے۔ اگر وہ صرف سیکیورٹی کے طور پر رکھا تھا تو ملزم کہہ سکتا ہے کہ ابھی کوئی قرض واجب نہیں تھا۔ جواب آپ کے کاغذات پر منحصر ہے۔</p>
<h3>کیا 489-F قابلِ ضمانت جرم ہے؟</h3>
<p>نہیں۔ سندھ ہائی کورٹ اسے ناقابلِ ضمانت کہتی ہے، اس لیے عدالت کا حکم ضروری ہے۔ عام طور پر ضمانت مل جاتی ہے، کیونکہ زیادہ سے زیادہ سزا تین سال ہے۔</p>
<h3>کیا رقم ملنے کے بعد مقدمہ ختم ہو سکتا ہے؟</h3>
<p>فریقین صلح کر سکتے ہیں، اور پھر عدالت ملزم کو بری کر سکتی ہے۔ صرف رقم دے دینے سے مقدمہ ختم نہیں ہوتا۔ صلح نامہ عدالت میں جمع کرائیں۔</p>
<h3>کیا ایسا چیک دینا حرام ہے جو باؤنس ہو جائے گا؟</h3>
<p>اگر آپ کو معلوم ہے کہ چیک ادا نہیں ہو گا اور آپ یہ بات چھپاتے ہیں تو یہ دھوکا ہے، جس سے اسلام منع کرتا ہے۔ بھول چوک یا اچانک نقصان الگ بات ہے، مگر قرض پھر بھی ادا کرنا ہے۔</p>
<h3>کیا پہلے قانونی نوٹس بھیجنا ضروری ہے؟</h3>
<p>دفعہ 489-F میں یہ شرط نہیں۔ پھر بھی نوٹس مفید ہے، کیونکہ اس سے صلح کا موقع ملتا ہے۔</p>

<h2>حوالہ جات</h2>
<h3>قانون اور عدالتی فیصلے</h3>
<ul>
  <li><a href="https://pakistankanoon.com/statutes/ppc/" rel="noopener">تعزیراتِ پاکستان، دفعہ 489-F</a></li>
  <li><a href="${SHC}/MzA0NDc3Y2Ztcy1kYzgz" rel="noopener">سندھ ہائی کورٹ، درخواستِ ضمانت 2097 سال 2025</a></li>
  <li><a href="${SHC}/MjIwOTAzY2Ztcy1kYzgz" rel="noopener">سندھ ہائی کورٹ، پہلی اپیل 88 سال 2024</a>، تین سال کی میعاد پر</li>
  <li><a href="${SHC}/MTY1MDI4Y2Ztcy1kYzgz" rel="noopener">سندھ ہائی کورٹ، درخواستِ ضمانت 307 سال 2022</a>، 489-F کے ناقابلِ ضمانت ہونے پر</li>
  <li><a href="${SHC}/MzE1NDgxY2Ztcy1kYzgz" rel="noopener">سندھ ہائی کورٹ، درخواستِ ضمانت 2416 سال 2025</a>، ضمانت قبل از گرفتاری پر۔ اس میں سپریم کورٹ کے فیصلوں PLD 2026 SC 75 اور 2022 SCMR 592 کا حوالہ ہے</li>
  <li><a href="${SHC}/MzE3MDQ3Y2Ztcy1kYzgz" rel="noopener">سندھ ہائی کورٹ، درخواستِ ضمانت 1488 سال 2026</a>، سیکیورٹی کے چیک پر</li>
  <li><a href="${SHC}/MzIzODM3Y2Ztcy1kYzgz" rel="noopener">سندھ ہائی کورٹ، درخواستِ ضمانت 1208 سال 2026</a>، ثبوت اور دیر پر</li>
  <li><a href="${SHC}/MzA4NjQ5Y2Ztcy1kYzgz" rel="noopener">سندھ ہائی کورٹ، بریت کے خلاف اپیل S-59 سال 2025</a>، قرض کا ثبوت نہ ہونے پر</li>
  <li>سندھ ہائی کورٹ، فوجداری نگرانی <a href="${SHC}/MjkwODk3Y2Ztcy1kYzgz" rel="noopener">S-91 سال 2025</a> اور <a href="${SHC}/MzE5MjE1Y2Ztcy1kYzgz" rel="noopener">S-89 سال 2024</a>، صلح پر</li>
  <li><a href="https://www.brecorder.com/news/40355444" rel="nofollow noopener">بزنس ریکارڈر</a>، لاہور ہائی کورٹ اور اجازت کے بغیر صلح پر</li>
  <li><a href="https://www.pljlawsite.com/html/PLJ2023CR446.htm" rel="nofollow noopener">کبیر اکبر بنام ریاست، لاہور ہائی کورٹ، PLJ 2023 Cr.C. 446</a>، کمپنی کے چیک پر</li>
</ul>
<h3>قرآن، حدیث اور علما</h3>
<ul>
  <li>قرآن: <a href="https://quran.com/2/280" rel="noopener">البقرہ 280</a>، <a href="https://quran.com/2/282" rel="noopener">البقرہ 282</a> اور <a href="https://quran.com/5/1" rel="noopener">المائدہ 1</a></li>
  <li>صحیح بخاری <a href="https://sunnah.com/bukhari:2390" rel="noopener">2390</a> اور <a href="https://sunnah.com/bukhari:2400" rel="noopener">2400</a>، <a href="https://sunnah.com/muslim:102" rel="noopener">صحیح مسلم 102</a>، <a href="https://sunnah.com/abudawud:3628" rel="noopener">سنن ابی داؤد 3628</a> اور <a href="https://sunnah.com/tirmidhi:1078" rel="noopener">جامع ترمذی 1078</a></li>
  <li><a href="https://www.banuri.edu.pk/readquestion/qimat-ki-adaigi-men-takheer-ki-waja-sy-maali-jurmana-lgana-jaiz-ni-144305100802/02-01-2022" rel="noopener">جامعہ بنوری ٹاؤن، فتویٰ 144305100802</a>، دیر پر زیادہ رقم لینے کے بارے میں</li>
  <li><a href="https://seekersguidance.org/uncategorized/are-additional-charges-through-debt-collection-valid/" rel="noopener">SeekersGuidance</a>، وصولی کے خرچ اور AAOIFI کے معیار میں صدقے کی شرط پر</li>
</ul>
<p>یہ معلومات 31 دسمبر 2026 کو دیکھی گئیں۔ یہ عام معلومات ہیں، اپنے مقدمے کے لیے وکیل سے بات کریں۔ وکیل تلاش کرنے کے لیے <a href="/ur/lawyers">وکلا کی ڈائریکٹری</a> دیکھیں۔</p>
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
  {
    slug: "khula-pakistan-how-wife-can-file",
    translation: "khula-pakistan-how-wife-can-file-urdu",
    image: "/images/blog/judge.svg",
    imageAlt: "Drawing of a judge at a desk",
    title: "Khula in Pakistan: How a Wife Can File, Step by Step",
    description: "A wife can ask the Family Court for khula even if her husband does not agree. If he is at fault, ask about dissolution first: khula can cost you part of your dower.",
    publishedAt: "2026-12-29",
    author: "Lawyer Diary",
    badgeLabel: "Legal guide",
    keywords: ["khula in Pakistan", "khula procedure", "khula without husband consent", "haq mehr in khula", "wife divorce Pakistan", "family lawyer Islamabad"],
    content: `
<p>We hope you never need this page. Many marriages can be repaired, and the court will also try. But if you cannot go on, the law gives you a way out, and asking for it is not a crime or a shame. This guide explains the steps, your dower and the papers to keep.</p>
<p><strong>If you are in danger, leave first and do the paperwork later.</strong> Call the police on 15. The Ministry of Human Rights gives free legal advice on 1099. In Punjab, the women’s helpline is 1043.</p>

<h2>Three Ways a Wife Can End the Marriage</h2>
${table("Khula, dissolution for fault and delegated divorce compared", [
  ["", "When it fits", "Where", "Your dower (haq mehr)"],
  ["Khula", "You cannot live with him and do not want to prove fault", "Family Court", "You may have to give up part of it"],
  ["Dissolution under the 1939 Act", "He is at fault, or the marriage has broken down beyond repair", "Family Court", "Khula’s give-back does not apply. The court decides what is due"],
  ["Delegated divorce", "Your nikahnama gives you the right to divorce. Check column 18", "Union Council notice", "Ask a lawyer to read the nikahnama first"],
], 560)}
<p>This guide is about Muslim marriages. Other faiths have their own marriage laws. If you follow Fiqh-e-Jafria, some rules also differ, so ask a lawyer.</p>

<h2>Read This Before You Ask for Khula</h2>
<p>Many women are told to file for khula because it is simpler. It can cost you your dower. If your husband is at fault, ask your lawyer about dissolution under the Dissolution of Muslim Marriages Act 1939 first.</p>
<p>The Supreme Court has been clear on this:</p>
<ul>
  <li><strong>October 2025:</strong> khula does not need the husband’s consent. Cruelty does not have to be physical. Psychological abuse counts.</li>
  <li><strong>January 2026:</strong> a court should not turn a wife’s divorce case into khula on its own, without her statement.</li>
  <li><strong>May 2026:</strong> if cruelty is not proved, the court should let the wife choose between khula and continuing her claim.</li>
  <li><strong>October 2026:</strong> a marriage can end for shiqaq, a serious and lasting breakdown, even if cruelty is not proved. The orders telling the wives to give up their dower were set aside.</li>
</ul>

<h2>Grounds When the Husband Is at Fault</h2>
<p>Section 2 of the 1939 Act lists them. One is enough:</p>
<ul>
  <li>No one has known where he is for four years.</li>
  <li>He has not maintained you for two years.</li>
  <li>He took another wife against the rules of the Muslim Family Laws Ordinance 1961.</li>
  <li>He has a final prison sentence of seven years or more.</li>
  <li>He has failed in his marital duties for three years without good reason.</li>
  <li>He was impotent at the time of marriage and still is.</li>
  <li>He has been insane for two years, or has a serious disease named in the Act.</li>
  <li>Your guardian married you off as a child, you rejected the marriage before 18, and it was not consummated.</li>
  <li>He is cruel. This includes beating you, making your life miserable, taking your property or stopping you from practising your religion.</li>
  <li>Any other ground that Muslim law accepts, such as shiqaq.</li>
</ul>

<h2>Filing the Case, Step by Step</h2>
<ol>
  <li><strong>Keep your papers safe.</strong> Collect the documents listed below and leave copies with someone you trust.</li>
  <li><strong>Talk to a family lawyer.</strong> Ask three things: khula or dissolution, what happens to my dower, and what else can I claim now.</li>
  <li><strong>File where you live.</strong> You can file in the Family Court of the area where you ordinarily live now, such as your parents’ city. You do not have to go to his.</li>
  <li><strong>Put all your claims in one case.</strong> Dower, maintenance, dowry, your belongings, and custody of the children can go in the same plaint.</li>
  <li><strong>The court calls him.</strong> If he was properly served and stays away, the case can go on without him.</li>
  <li><strong>Reconciliation hearing.</strong> The judge tries to settle the matter. Tell the judge plainly if you do not feel safe or cannot go back.</li>
  <li><strong>Decree.</strong> If reconciliation fails, the court passes a decree to dissolve the marriage.</li>
  <li><strong>Union Council.</strong> The court sends the decree to the Chairman, who treats it like a notice of talaq. That brings in the 90-day period. Then ask for the certificate.</li>
</ol>
<p>Do not remarry until the period is over and you have the certificate. You also need it to update your NADRA record.</p>
<p>If your husband has already sued to bring you back, you do not need a separate case. In Punjab you can ask for khula in your reply to his.</p>

<h2>Will You Have to Return Your Dower?</h2>
<p>It depends on the kind of case and the province.</p>
<ul>
  <li><strong>Khula in Punjab:</strong> the court may tell you to give up as much as 25% of your prompt dower, or as much as 50% of your deferred dower. These are upper limits, and the court can order less.</li>
  <li><strong>Khula elsewhere:</strong> the rule can differ, and you may be asked to return more. Ask your lawyer before you file.</li>
  <li><strong>Dissolution for fault or shiqaq:</strong> the 1939 Act says it does not take away your right to dower.</li>
</ul>
<p>The Punjab limits are being argued in court. The Federal Shariat Court ruled against them in 2022, and the province appealed. In June 2026 the Lahore High Court still applied the 25% limit because that appeal was pending.</p>

<h2>What Else You Can Claim</h2>
<ul>
  <li>Unpaid dower</li>
  <li>Maintenance for yourself, and for your children</li>
  <li>Your dowry, gifts and personal belongings</li>
  <li>Custody of the children, and a schedule for visits</li>
</ul>
<p>In Punjab, the court must fix interim maintenance on the day your husband first appears. You do not have to wait for the end of the case. Our <a href="/blog/maintenance-haq-mehr-pakistan-wife-children">maintenance and haq mehr guide</a> has the details.</p>

<h2>Papers to Keep Ready</h2>
<ul>
  <li>Your CNIC, and a copy of his if you have it</li>
  <li>The nikahnama. If he has it, ask the Union Council or nikah registrar for a copy</li>
  <li>The children’s B-Forms</li>
  <li>A list of your dowry and jewellery, with receipts or photos</li>
  <li>Proof of what happened: messages, medical reports, police complaints, names of witnesses</li>
  <li>Proof of his income, if you want maintenance</li>
</ul>

<h2>How Long and How Much?</h2>
<p>The law says a Family Court should decide within six months. In practice, a lawyer told The Express Tribune in 2025 that khula cases take six to nine months. The same report said some women in Punjab waited months more for the Union Council certificate.</p>
<p>The court fee is only Rs 15 in Punjab. The main cost is your lawyer, so agree the full fee in writing first. Our <a href="/blog/lawyer-fee-agreement-format-pakistan">fee agreement format</a> can help.</p>

<h2>A Family Lawyer You Can Contact</h2>
<p><strong>Adv. Misbah Akram Rana</strong> is an advocate in Islamabad whose work includes family law, and also writes for this blog. You can get in touch through <a href="https://www.linkedin.com/in/misbahakramadvocatehighcourt/" target="_blank" rel="noopener noreferrer">LinkedIn</a>.</p>
<p>You are free to choose any lawyer. See <a href="/lawyers-in-islamabad">lawyers in Islamabad</a> or the <a href="/lawyers">lawyer directory</a>, and ask to see the lawyer’s bar council card before you pay.</p>

<h2>Common Questions</h2>
<h3>Can I get khula if my husband does not agree?</h3>
<p>Yes. The Supreme Court repeated in October 2025 that khula does not need the husband’s consent.</p>
<h3>Do I have to prove that he was cruel?</h3>
<p>Not for khula. You must prove it if you ask for dissolution because of cruelty. For shiqaq, you must show a serious and lasting breakdown.</p>
<h3>What if he never comes to court?</h3>
<p>If the summons was properly served, the court can go on without him.</p>
<h3>Can my husband appeal against the decree?</h3>
<p>In Punjab, the Family Courts Act allows no ordinary appeal against a dissolution decree, except in a narrow case about property. He may still try a petition in the High Court.</p>
<h3>Will I lose my children if I take khula?</h3>
<p>Khula does not decide custody. The court looks at what is best for the child. See our <a href="/blog/child-custody-pakistan-mother-father-rights">child custody guide</a>.</p>
<h3>Can I file from abroad?</h3>
<p>Often yes, through a lawyer and a power of attorney. The court may still want to hear from you. Read our <a href="/overseas">guide for people abroad</a>.</p>

<p>For talaq, the Union Council notice and sample drafts, see our <a href="/guides/how-to-file-divorce-pakistan">divorce guide</a>.</p>

<h2>Sources</h2>
<ul>
  <li><a href="https://pakistancode.gov.pk/pdffiles/administratora49511407956fc2c3a2587b9cbe6614f.pdf" rel="noopener">Dissolution of Muslim Marriages Act 1939</a>, sections 2 and 5</li>
  <li><a href="https://punjabcode.punjab.gov.pk/uploads/articles/family-courts-act-1964-xxxv-of-1964-pdf.pdf" rel="noopener">Family Courts Act 1964, as it applies in Punjab</a>, sections 7 to 10, 12-A, 14, 17-A, 19 and 21-B</li>
  <li><a href="https://sja.gos.pk/assets/Updated_Laws/West%20Pakistan%20Family%20Court%20Rules,1965..pdf" rel="noopener">West Pakistan Family Courts Rules 1965</a>, rule 6</li>
  <li><a href="https://pakistankanoon.com/statutes.php/Muslim-Family-Laws-Ordinance,-1961/Section-8/" rel="noopener">Muslim Family Laws Ordinance 1961</a>, sections 7 and 8</li>
  <li>Supreme Court rulings, as reported by <a href="https://tribune.com.pk/story/2573854/sc-affirms-womens-right-to-khula-rules-it-independent-of-husbands-consent" rel="nofollow noopener">The Express Tribune, October 2025</a>, <a href="https://www.thenews.pk/print/1395096-in-landmark-ruling-sc-holds-courts-can-t-convert-plea-for-divorce-into-khula-without-wife-s-nod" rel="nofollow noopener">The News, January 2026</a>, <a href="https://tribune.com.pk/story/2609771/sc-restricts-khula-without-wifes-consent" rel="nofollow noopener">The Express Tribune, May 2026</a> and <a href="https://www.dawn.com/news/2035534" rel="nofollow noopener">Dawn, October 2026</a></li>
  <li><a href="https://pklegal.org/judgments/lhc-2026-3878-section-10-5-still-applies/" rel="nofollow noopener">Summary of 2026 LHC 3878</a>, on dower in Punjab</li>
  <li><a href="https://tribune.com.pk/story/2551360/lack-of-local-govts-complicates-khula-cases" rel="nofollow noopener">The Express Tribune, June 2025</a>, on delays in certificates</li>
</ul>
<p>Checked on 29 December 2026. This is general information, not advice on your case.</p>
`,
  },
  {
    slug: "khula-pakistan-how-wife-can-file-urdu",
    translation: "khula-pakistan-how-wife-can-file",
    image: "/images/blog/judge.svg",
    imageAlt: "میز پر بیٹھے جج کا خاکہ",
    title: "خلع کیسے لیں؟ خواتین کے لیے قانونی طریقہ، قدم بہ قدم",
    seoTitle: "خلع کا طریقہ پاکستان: خواتین کے لیے رہنمائی",
    description: "شوہر راضی نہ ہو تب بھی بیوی فیملی کورٹ سے خلع لے سکتی ہے۔ قصور شوہر کا ہو تو پہلے تنسیخِ نکاح کا پوچھیں، کیونکہ خلع میں مہر کا کچھ حصہ چھوڑنا پڑ سکتا ہے۔",
    publishedAt: "2026-12-29",
    author: "Lawyer Diary",
    badgeLabel: "قانونی رہنمائی",
    keywords: ["خلع کا طریقہ", "خلع پاکستان", "شوہر کی مرضی کے بغیر خلع", "خلع میں حق مہر", "تنسیخ نکاح"],
    content: `
<div lang="ur" dir="rtl">
<p>ہماری دعا ہے کہ کسی کو اس صفحے کی ضرورت نہ پڑے۔ بہت سے رشتے سنبھل جاتے ہیں، اور عدالت بھی صلح کی کوشش کرتی ہے۔ لیکن اگر ساتھ رہنا ممکن نہ رہے تو قانون آپ کو راستہ دیتا ہے۔ یہ حق مانگنا نہ جرم ہے نہ شرم کی بات۔ یہاں مراحل، حق مہر اور ضروری کاغذات کی تفصیل ہے۔</p>
<p><strong>اگر آپ کو خطرہ ہے تو پہلے محفوظ جگہ جائیں، کاغذی کارروائی بعد میں کریں۔</strong> پولیس کا نمبر 15 ہے۔ وزارتِ انسانی حقوق 1099 پر مفت قانونی مشورہ دیتی ہے۔ پنجاب میں خواتین کی ہیلپ لائن 1043 ہے۔</p>

<h2>بیوی کے پاس تین راستے</h2>
${table("خلع، تنسیخِ نکاح اور تفویضِ طلاق کا موازنہ", [
  ["", "کب مناسب ہے", "کہاں", "حق مہر"],
  ["خلع", "ساتھ رہنا ممکن نہ ہو اور آپ قصور ثابت نہ کرنا چاہیں", "فیملی کورٹ", "کچھ حصہ چھوڑنا پڑ سکتا ہے"],
  ["1939 کے قانون کے تحت تنسیخِ نکاح", "شوہر کا قصور ہو یا رشتہ مکمل ٹوٹ چکا ہو", "فیملی کورٹ", "خلع والی کٹوتی لاگو نہیں ہوتی، عدالت طے کرتی ہے کہ کیا واجب ہے"],
  ["تفویضِ طلاق", "نکاح نامے میں آپ کو طلاق کا حق دیا گیا ہو، خانہ 18 دیکھیں", "یونین کونسل کو نوٹس", "پہلے وکیل کو نکاح نامہ دکھائیں"],
], 560)}
<p>یہ رہنمائی مسلم نکاح کے بارے میں ہے۔ دوسرے مذاہب کے اپنے قوانین ہیں۔ فقہ جعفریہ میں بھی کچھ اصول مختلف ہیں، اس لیے وکیل سے پوچھیں۔</p>

<h2>خلع مانگنے سے پہلے یہ ضرور پڑھیں</h2>
<p>اکثر خواتین سے کہا جاتا ہے کہ خلع آسان ہے، وہی لے لیں۔ اس سے حق مہر کا نقصان ہو سکتا ہے۔ اگر قصور شوہر کا ہے تو پہلے وکیل سے 1939 کے قانونِ تنسیخِ نکاح کا پوچھیں۔</p>
<p>سپریم کورٹ اس بارے میں واضح ہے:</p>
<ul>
  <li><strong>اکتوبر 2025:</strong> خلع کے لیے شوہر کی رضامندی ضروری نہیں۔ ظلم صرف مار پیٹ نہیں، ذہنی اذیت بھی ظلم ہے۔</li>
  <li><strong>جنوری 2026:</strong> عدالت بیوی کے بیان کے بغیر، اپنے طور پر، اس کے مقدمے کو خلع میں نہ بدلے۔</li>
  <li><strong>مئی 2026:</strong> ظلم ثابت نہ ہو تو عدالت بیوی سے پوچھے کہ وہ خلع چاہتی ہے یا اپنا دعویٰ جاری رکھنا چاہتی ہے۔</li>
  <li><strong>اکتوبر 2026:</strong> ظلم ثابت نہ ہو تب بھی شقاق، یعنی رشتے کے سنگین اور مستقل ٹوٹ جانے پر نکاح ختم ہو سکتا ہے۔ عدالت نے بیویوں کو مہر چھوڑنے کے احکام ختم کر دیے۔</li>
</ul>

<h2>شوہر کا قصور ہو تو قانونی وجوہات</h2>
<p>1939 کے قانون کی دفعہ 2 میں یہ وجوہات ہیں۔ ان میں سے ایک بھی کافی ہے:</p>
<ul>
  <li>چار سال سے شوہر کا کچھ پتا نہ ہو۔</li>
  <li>دو سال سے اس نے خرچہ نہ دیا ہو۔</li>
  <li>اس نے مسلم فیملی لاز آرڈیننس 1961 کے خلاف دوسری شادی کی ہو۔</li>
  <li>اسے سات سال یا زیادہ قید کی سزا ہوئی ہو اور وہ حتمی ہو چکی ہو۔</li>
  <li>تین سال سے بلا وجہ ازدواجی ذمہ داریاں پوری نہ کی ہوں۔</li>
  <li>وہ شادی کے وقت نامرد ہو اور اب بھی ہو۔</li>
  <li>وہ دو سال سے ذہنی توازن کھو چکا ہو یا قانون میں درج سنگین بیماری میں مبتلا ہو۔</li>
  <li>سرپرست نے بچپن میں نکاح کر دیا ہو، آپ نے 18 سال سے پہلے انکار کر دیا ہو اور رخصتی کے بعد ازدواجی تعلق قائم نہ ہوا ہو۔</li>
  <li>وہ ظلم کرتا ہو، جیسے مار پیٹ، زندگی اجیرن کرنا، آپ کی جائیداد لینا یا مذہبی فرائض سے روکنا۔</li>
  <li>کوئی اور وجہ جسے مسلم قانون مانتا ہے، جیسے شقاق۔</li>
</ul>

<h2>مقدمہ کیسے دائر کریں، قدم بہ قدم</h2>
<ol>
  <li><strong>کاغذات محفوظ کریں۔</strong> نیچے دی گئی فہرست کے کاغذ جمع کریں اور کاپیاں کسی بھروسے کے شخص کے پاس رکھیں۔</li>
  <li><strong>فیملی وکیل سے بات کریں۔</strong> تین سوال پوچھیں: خلع بہتر ہے یا تنسیخِ نکاح، میرے مہر کا کیا ہوگا، اور میں ساتھ میں کیا مانگ سکتی ہوں۔</li>
  <li><strong>جہاں آپ رہتی ہیں وہیں دعویٰ کریں۔</strong> آپ اپنی موجودہ رہائش کے علاقے کی فیملی کورٹ میں جا سکتی ہیں، جیسے والدین کا شہر۔ شوہر کے شہر جانا ضروری نہیں۔</li>
  <li><strong>سب مطالبے ایک ہی دعوے میں لکھیں۔</strong> مہر، خرچہ، جہیز، ذاتی سامان اور بچوں کی تحویل ایک ساتھ مانگی جا سکتی ہے۔</li>
  <li><strong>عدالت شوہر کو بلاتی ہے۔</strong> اسے درست طریقے سے سمن مل جائے اور وہ نہ آئے تو مقدمہ اس کے بغیر چل سکتا ہے۔</li>
  <li><strong>صلح کی کوشش۔</strong> جج دونوں میں صلح کرانے کی کوشش کرتا ہے۔ اگر آپ واپس نہیں جا سکتیں یا خود کو محفوظ نہیں سمجھتیں تو جج کو صاف بتائیں۔</li>
  <li><strong>ڈگری۔</strong> صلح نہ ہو تو عدالت نکاح ختم کرنے کی ڈگری دیتی ہے۔</li>
  <li><strong>یونین کونسل۔</strong> عدالت ڈگری چیئرمین کو بھیجتی ہے، جو اسے طلاق کے نوٹس کی طرح لیتا ہے۔ اس سے 90 دن کی مدت شروع ہوتی ہے۔ اس کے بعد سرٹیفکیٹ لیں۔</li>
</ol>
<p>مدت پوری ہونے اور سرٹیفکیٹ ملنے تک دوسرا نکاح نہ کریں۔ نادرا کا ریکارڈ بدلوانے کے لیے بھی یہی سرٹیفکیٹ چاہیے۔</p>
<p>اگر شوہر نے آپ کو واپس بلانے کا دعویٰ کر رکھا ہے تو الگ مقدمہ ضروری نہیں۔ پنجاب میں آپ اسی کے جواب میں خلع مانگ سکتی ہیں۔</p>

<h2>کیا حق مہر واپس کرنا ہوگا؟</h2>
<p>یہ مقدمے کی قسم اور صوبے پر ہے۔</p>
<ul>
  <li><strong>پنجاب میں خلع:</strong> عدالت معجل مہر کا زیادہ سے زیادہ 25 فیصد یا مؤجل مہر کا زیادہ سے زیادہ 50 فیصد چھوڑنے کا کہہ سکتی ہے۔ یہ آخری حد ہے، عدالت کم بھی رکھ سکتی ہے۔</li>
  <li><strong>دوسری جگہوں پر خلع:</strong> اصول مختلف ہو سکتا ہے اور زیادہ مہر واپس کرنا پڑ سکتا ہے۔ دعویٰ دائر کرنے سے پہلے وکیل سے پوچھیں۔</li>
  <li><strong>شوہر کے قصور یا شقاق پر تنسیخ:</strong> 1939 کا قانون کہتا ہے کہ وہ آپ کے مہر کا حق ختم نہیں کرتا۔</li>
</ul>
<p>پنجاب کی یہ حدیں عدالت میں زیرِ بحث ہیں۔ 2022 میں وفاقی شرعی عدالت نے ان کے خلاف فیصلہ دیا اور صوبے نے اپیل کی۔ جون 2026 میں لاہور ہائی کورٹ نے اپیل زیرِ التوا ہونے کی وجہ سے 25 فیصد کی حد لاگو رکھی۔</p>

<h2>آپ اور کیا مانگ سکتی ہیں؟</h2>
<ul>
  <li>باقی حق مہر</li>
  <li>اپنا اور بچوں کا خرچہ</li>
  <li>جہیز، تحائف اور ذاتی سامان</li>
  <li>بچوں کی تحویل اور ملاقات کا وقت</li>
</ul>
<p>پنجاب میں شوہر کی پہلی پیشی پر ہی عدالت کو عبوری خرچہ مقرر کرنا ہوتا ہے۔ مقدمہ ختم ہونے کا انتظار ضروری نہیں۔ تفصیل <a href="/blog/maintenance-haq-mehr-pakistan-wife-children-urdu">خرچے اور حق مہر کی رہنمائی</a> میں ہے۔</p>

<h2>ضروری کاغذات</h2>
<ul>
  <li>آپ کا شناختی کارڈ، اور ہو سکے تو شوہر کے کارڈ کی کاپی</li>
  <li>نکاح نامہ۔ شوہر کے پاس ہو تو یونین کونسل یا نکاح رجسٹرار سے کاپی مانگیں</li>
  <li>بچوں کے ب فارم</li>
  <li>جہیز اور زیور کی فہرست، رسیدوں یا تصویروں کے ساتھ</li>
  <li>واقعات کا ثبوت: پیغامات، میڈیکل رپورٹ، پولیس کو دی گئی درخواست، گواہوں کے نام</li>
  <li>خرچہ مانگنا ہو تو شوہر کی آمدن کا ثبوت</li>
</ul>

<h2>کتنا وقت اور کتنا خرچ؟</h2>
<p>قانون کے مطابق فیملی کورٹ کو چھ ماہ میں فیصلہ کرنا چاہیے۔ 2025 میں ایک وکیل نے ایکسپریس ٹریبیون کو بتایا کہ خلع کے مقدمے میں چھ سے نو ماہ لگتے ہیں۔ اسی خبر کے مطابق پنجاب میں کچھ خواتین کو یونین کونسل کے سرٹیفکیٹ کے لیے مزید کئی ماہ انتظار کرنا پڑا۔</p>
<p>پنجاب میں عدالتی فیس صرف 15 روپے ہے۔ اصل خرچ وکیل کی فیس ہے، اس لیے پوری فیس پہلے تحریر میں طے کریں۔</p>

<h2>فیملی وکیل سے رابطہ</h2>
<p><strong>ایڈووکیٹ مصباح اکرم رانا</strong> کا تعلق اسلام آباد سے ہے۔ ان کے کام میں عائلی مقدمات شامل ہیں اور ان کے مضامین اس بلاگ پر بھی شائع ہوتے ہیں۔ رابطے کے لیے ان کا <a href="https://www.linkedin.com/in/misbahakramadvocatehighcourt/" target="_blank" rel="noopener noreferrer">لنکڈ اِن پروفائل</a> دیکھیں۔</p>
<p>آپ کوئی بھی وکیل چن سکتی ہیں۔ <a href="/ur/lawyers-in-islamabad">اسلام آباد کے وکلا</a> یا <a href="/ur/lawyers">وکلا کی ڈائریکٹری</a> دیکھیں، اور فیس دینے سے پہلے وکیل کا بار کونسل کارڈ دیکھ لیں۔</p>

<h2>عام سوالات</h2>
<h3>شوہر راضی نہ ہو تو کیا خلع مل سکتا ہے؟</h3>
<p>جی ہاں۔ سپریم کورٹ نے اکتوبر 2025 میں دہرایا کہ خلع کے لیے شوہر کی رضامندی ضروری نہیں۔</p>
<h3>کیا مجھے ظلم ثابت کرنا ہوگا؟</h3>
<p>خلع کے لیے نہیں۔ ظلم کی بنیاد پر تنسیخ مانگیں تو ثابت کرنا ہوگا۔ شقاق کے لیے دکھانا ہوگا کہ رشتہ سنگین اور مستقل طور پر ٹوٹ چکا ہے۔</p>
<h3>شوہر عدالت نہ آئے تو کیا ہوگا؟</h3>
<p>سمن درست طریقے سے پہنچا ہو تو عدالت اس کے بغیر کارروائی کر سکتی ہے۔</p>
<h3>کیا شوہر ڈگری کے خلاف اپیل کر سکتا ہے؟</h3>
<p>پنجاب میں فیملی کورٹس ایکٹ کے تحت نکاح ختم کرنے کی ڈگری پر عام اپیل نہیں ہوتی، سوائے جائیداد سے متعلق ایک محدود صورت کے۔ وہ پھر بھی ہائی کورٹ میں درخواست دے سکتا ہے۔</p>
<h3>کیا خلع لینے سے بچے چھن جائیں گے؟</h3>
<p>خلع سے تحویل کا فیصلہ نہیں ہوتا۔ عدالت دیکھتی ہے کہ بچے کے لیے کیا بہتر ہے۔ ہماری <a href="/blog/child-custody-pakistan-mother-father-rights-urdu">بچوں کی تحویل کی رہنمائی</a> پڑھیں۔</p>
<h3>کیا بیرونِ ملک سے خلع کا دعویٰ ہو سکتا ہے؟</h3>
<p>اکثر ہو سکتا ہے، وکیل اور مختار نامے کے ذریعے۔ عدالت پھر بھی آپ کا بیان سننا چاہ سکتی ہے۔ ہماری <a href="/ur/overseas">بیرونِ ملک رہنے والوں کی رہنمائی</a> پڑھیں۔</p>

<p>طلاق، یونین کونسل کے نوٹس اور نمونہ درخواستوں کے لیے ہماری <a href="/ur/guides/how-to-file-divorce-pakistan">طلاق کی گائیڈ</a> دیکھیں۔</p>

<h2>حوالہ جات</h2>
<ul>
  <li><a href="https://pakistancode.gov.pk/pdffiles/administratora49511407956fc2c3a2587b9cbe6614f.pdf" rel="noopener">قانونِ تنسیخِ نکاحِ مسلمانان 1939</a>، دفعات 2 اور 5</li>
  <li><a href="https://punjabcode.punjab.gov.pk/uploads/articles/family-courts-act-1964-xxxv-of-1964-pdf.pdf" rel="noopener">فیملی کورٹس ایکٹ 1964، پنجاب</a>، دفعات 7 تا 10، 12-A، 14، 17-A، 19 اور 21-B</li>
  <li><a href="https://sja.gos.pk/assets/Updated_Laws/West%20Pakistan%20Family%20Court%20Rules,1965..pdf" rel="noopener">فیملی کورٹس رولز 1965</a>، رول 6</li>
  <li><a href="https://pakistankanoon.com/statutes.php/Muslim-Family-Laws-Ordinance,-1961/Section-8/" rel="noopener">مسلم فیملی لاز آرڈیننس 1961</a>، دفعات 7 اور 8</li>
  <li>سپریم کورٹ کے فیصلے، خبروں کے مطابق: <a href="https://tribune.com.pk/story/2573854/sc-affirms-womens-right-to-khula-rules-it-independent-of-husbands-consent" rel="nofollow noopener">ایکسپریس ٹریبیون، اکتوبر 2025</a>، <a href="https://www.thenews.pk/print/1395096-in-landmark-ruling-sc-holds-courts-can-t-convert-plea-for-divorce-into-khula-without-wife-s-nod" rel="nofollow noopener">دی نیوز، جنوری 2026</a>، <a href="https://tribune.com.pk/story/2609771/sc-restricts-khula-without-wifes-consent" rel="nofollow noopener">ایکسپریس ٹریبیون، مئی 2026</a> اور <a href="https://www.dawn.com/news/2035534" rel="nofollow noopener">ڈان، اکتوبر 2026</a></li>
  <li><a href="https://pklegal.org/judgments/lhc-2026-3878-section-10-5-still-applies/" rel="nofollow noopener">2026 LHC 3878 کا خلاصہ</a>، پنجاب میں مہر پر</li>
  <li><a href="https://tribune.com.pk/story/2551360/lack-of-local-govts-complicates-khula-cases" rel="nofollow noopener">ایکسپریس ٹریبیون، جون 2025</a>، سرٹیفکیٹ میں تاخیر پر</li>
</ul>
<p>یہ معلومات 29 دسمبر 2026 کو دیکھی گئیں۔ یہ عام رہنمائی ہے، آپ کے مقدمے پر قانونی مشورہ نہیں۔</p>
</div>
`,
  },
  {
    slug: "child-custody-pakistan-mother-father-rights",
    translation: "child-custody-pakistan-mother-father-rights-urdu",
    image: "/images/blog/documents.svg",
    imageAlt: "Drawing of a person sorting documents",
    title: "Child Custody in Pakistan: Rights of Mother and Father",
    description: "The court decides custody by what is best for the child. Young children usually stay with the mother, but age 7, remarriage or low income do not settle it.",
    publishedAt: "2026-12-29",
    author: "Lawyer Diary",
    badgeLabel: "Legal guide",
    keywords: ["child custody in Pakistan", "child custody after divorce", "mother custody rights Pakistan", "father visitation rights", "Guardians and Wards Act 1890", "custody after khula"],
    content: `
<p>When parents separate, each often hears that the law is on the other’s side. It is on the child’s side. A Family Court asks one main question: what is best for this child? This guide explains how the court answers it, what each parent can ask for, and how to file.</p>

<h2>Custody and Guardianship Are Not the Same</h2>
${table("Custody and guardianship compared", [
  ["", "Custody (hizanat)", "Guardianship (wilayat)"],
  ["What it means", "Who the child lives with day to day", "Who has legal responsibility for big decisions and property"],
  ["Who usually has it", "Often the mother, while the child is young", "The father is the natural guardian"],
  ["Can the court change it?", "Yes, if the child’s welfare needs it", "Yes, if the father is found unfit"],
])}
<p>So a child can live with the mother while the father stays the guardian. He must also keep paying for the child.</p>

<h2>What Do the Ages Mean?</h2>
<p>You will often read that a son goes to his father at seven and a daughter at puberty. That comes from the traditional Sunni (Hanafi) rule. Under the traditional Shia rule, the mother keeps a son until he is weaned and a daughter until seven.</p>
<p>These ages are a starting point. The child does not move automatically on a birthday. The Supreme Court has said such rules are not absolute and give way to the child’s welfare.</p>

<h2>What the Judge Looks At</h2>
<p>Section 17 of the Guardians and Wards Act 1890 tells the court to consider:</p>
<ul>
  <li>the child’s age, sex and religion</li>
  <li>the character and ability of the person asking</li>
  <li>how closely that person is related to the child</li>
  <li>the child’s existing bond with that person</li>
  <li>the child’s own wishes, if old enough to have a sensible view</li>
</ul>
<p>In practice, the judge also wants to know who takes the child to school, who is home, and whether the child is safe.</p>

<h2>Three Common Myths</h2>
<ul>
  <li><strong>“If the mother remarries, she loses the child.”</strong> Not automatically. In March 2024 the Supreme Court said a second marriage cannot be a stand-alone reason. A 2025 claim that the court had ruled the opposite was fact-checked and found false.</li>
  <li><strong>“The father earns more, so he will win.”</strong> The Supreme Court has said that a mother’s poverty is not a valid reason to refuse her. The father has to pay maintenance either way.</li>
  <li><strong>“If she takes khula, she gives up the children.”</strong> Khula ends the marriage. It does not decide custody. See our <a href="/blog/khula-pakistan-how-wife-can-file">khula guide</a>.</li>
</ul>

<h2>How to File, Step by Step</h2>
<ol>
  <li><strong>Try to agree first.</strong> A written plan for school, holidays and visits is kinder to the child than a long case. Ask the court to record it.</li>
  <li><strong>Choose the right court.</strong> Apply to the Family Court, which also acts as the guardian court. It is usually the one where the child normally lives.</li>
  <li><strong>File the application.</strong> A wife who is filing for dissolution or khula can ask for custody in the same case.</li>
  <li><strong>Ask for a temporary order.</strong> Under section 12, the court can order that the child be brought before it. It can also decide who keeps the child while the case runs.</li>
  <li><strong>Show how the child lives.</strong> Bring school, medical and home records. The judge may speak to the child.</li>
  <li><strong>Get the final order.</strong> It should say who the child lives with and when the other parent visits.</li>
</ol>
<p>Do not take the child by force or hide the child. It frightens the child and harms your case.</p>

<h2>Visits for the Other Parent</h2>
<p>A parent without custody can ask the court for a fixed schedule. Many orders name set days each month, and Eid and school holidays can be added. For a parent who lives far away, ask about video calls. In April 2025 the Islamabad High Court ordered weekly calls between a mother abroad and her daughter.</p>
<p>Ask for exact days, times and a place. “Reasonable visits” is hard to enforce. If the other parent blocks the visits, go back to the same court. Do not stop paying maintenance because of it.</p>

<h2>Taking the Child Abroad</h2>
<p>A guardian appointed by the court needs its permission to take the child out of its area. If you fear the other parent may take the child away, tell your lawyer the same day and ask for an urgent order. If you live abroad yourself, our <a href="/overseas">guide for people abroad</a> explains how to work with a lawyer here.</p>

<h2>Papers to Keep Ready</h2>
<ul>
  <li>Your CNIC and the child’s B-Form</li>
  <li>Nikahnama, and the divorce or khula papers if you have them</li>
  <li>School reports, fee slips and the vaccination card</li>
  <li>Medical records, especially for a child with special needs</li>
  <li>Proof of your home and income</li>
  <li>Proof of any violence or neglect: messages, reports, names of witnesses</li>
</ul>

<h2>Common Questions</h2>
<h3>Who gets custody of a child after divorce in Pakistan?</h3>
<p>The parent who can best meet the child’s needs. Young children usually stay with the mother, unless that would harm them.</p>
<h3>Can a father get custody of a son after seven?</h3>
<p>He can apply, but turning seven is not enough by itself. He must show that the move is better for the child.</p>
<h3>Can a child choose which parent to live with?</h3>
<p>The court may consider the wishes of a child who is old enough to have a sensible view. The judge makes the decision.</p>
<h3>Does a working mother lose custody?</h3>
<p>No. In a 2025 case, the Supreme Court said a mother’s job does not make her less suitable.</p>
<h3>Does the father pay if the child lives with the mother?</h3>
<p>Yes. Read our <a href="/blog/maintenance-haq-mehr-pakistan-wife-children">guide to maintenance and haq mehr</a>.</p>
<h3>What if we raised a child who is not our own?</h3>
<p>Different rules apply. Read our <a href="/blog/adopted-child-pakistan-law-shariah-end-relationship">guide to adopted children</a>.</p>
<h3>Is a custody order final?</h3>
<p>Not for all time. If the child’s situation changes in a serious way, a parent can go back to the court.</p>

<h2>Sources</h2>
<ul>
  <li><a href="https://pakistancode.gov.pk/pdffiles/administratord265c726d2d564a9377ed7a8e04708ae.pdf" rel="noopener">Guardians and Wards Act 1890</a>, sections 9, 12, 17, 19, 25 and 26</li>
  <li><a href="https://punjabcode.punjab.gov.pk/uploads/articles/family-courts-act-1964-xxxv-of-1964-pdf.pdf" rel="noopener">Family Courts Act 1964, as it applies in Punjab</a>, sections 7 and 25</li>
  <li><a href="https://pakistancaselaw.com/case/194020/shaista-habib-vs-muhammad-arif-habib-2024-pld-supreme-court-629" rel="nofollow noopener">Shaista Habib v. Muhammad Arif Habib, PLD 2024 SC 629</a>, on a mother’s second marriage</li>
  <li><a href="https://tribune.com.pk/story/2383247/second-marriage-no-bar-to-deny-mothers-right-to-custody-sc" rel="nofollow noopener">The Express Tribune, October 2022</a>, on the traditional rules and welfare</li>
  <li><a href="https://www.geo.tv/latest/620597-fact-check-supreme-court-has-not-ruled-that-mothers-lose-custody-upon-remarriage" rel="nofollow noopener">Geo Fact Check, August 2025</a></li>
  <li><a href="https://pakistankanoon.com/statutes/guardians-and-wards-act-1890/" rel="nofollow noopener">Case notes on sections 17 and 25</a>, citing PLD 2025 SC 47, on poverty and remarriage</li>
  <li><a href="https://lex.com.pk/family-law/child-custody-in-pakistan/" rel="nofollow noopener">LEX, child custody in Pakistan</a>, on the traditional ages</li>
  <li><a href="https://tribune.com.pk/story/2541609/ihc-orders-weekly-video-calls-in-child-custody-case" rel="nofollow noopener">The Express Tribune, April 2025</a>, on weekly video calls</li>
</ul>
<p>Checked on 29 December 2026. This is general information, not advice on your case.</p>
`,
  },
  {
    slug: "maintenance-haq-mehr-pakistan-wife-children",
    translation: "maintenance-haq-mehr-pakistan-wife-children-urdu",
    image: "/images/blog/receipt.svg",
    imageAlt: "Drawing of a person holding a payment slip",
    title: "Maintenance in Pakistan: Kharcha for Wife and Children",
    description: "A wife can claim monthly maintenance, unpaid haq mehr and past dues in the Family Court. Children have their own right, which no parent can give away.",
    publishedAt: "2026-12-29",
    author: "Lawyer Diary",
    badgeLabel: "Legal guide",
    keywords: ["maintenance in Pakistan", "child maintenance Pakistan", "kharcha case family court", "haq mehr recovery", "nan nafqa", "iddat maintenance"],
    content: `
<p>If your husband has stopped paying for you or your children, you do not have to ask him for a favour. Maintenance (nan nafqa, or kharcha) is his legal duty. Haq mehr is a debt he owes you. This guide explains what you can claim, how the amount is fixed and what happens if he does not pay.</p>

<h2>What You Can Claim</h2>
${table("What a wife and children can claim", [
  ["Claim", "Who it belongs to", "For how long"],
  ["Wife’s maintenance", "The wife", "From the marriage until it ends"],
  ["Iddat maintenance", "The divorced wife", "The iddat period"],
  ["Past maintenance", "The wife", "File within six years"],
  ["Child maintenance", "The child", "Daughters usually until marriage. Sons usually until they are grown"],
  ["Haq mehr (dower)", "The wife", "Prompt dower when you ask. Deferred dower when it falls due"],
])}
<p>A grown son who is ill or disabled may still be entitled. For a grown son’s studies, the answer depends on the facts.</p>

<h2>What the Supreme Court Has Said</h2>
<ul>
  <li><strong>No rukhsati is needed.</strong> In September 2025 the court said maintenance starts from a valid nikah. It cannot be refused because the marriage was not consummated. In that case it also covered the iddat period.</li>
  <li><strong>Past months count.</strong> In November 2025 it said each unpaid month is a fresh default, and that the wife can recover past dues if she files within six years.</li>
  <li><strong>A job is not “disobedience”.</strong> A judgment reported in 2026 says a wife cannot be refused maintenance for having a career or for the label “disobedient”.</li>
</ul>
<p>A husband can object if he proves that his wife left the marriage completely and without reason. The burden is on him, and it is a heavy one.</p>

<h2>How the Court Fixes the Amount</h2>
<p>There is no fixed table or percentage. The court looks at the child’s real needs, and at the father’s income, means and way of life. Help the judge with figures:</p>
<ul>
  <li>school fees, books and transport</li>
  <li>food, rent and electricity</li>
  <li>doctor and medicine</li>
  <li>clothes and other regular costs</li>
</ul>
<p>If he hides his income, ask the court to call for records. In Punjab, the Family Court can get papers from any office or organisation to find out what he owns and earns.</p>

<h2>Filing the Case, Step by Step</h2>
<ol>
  <li><strong>Write down the dates.</strong> When did he stop paying? What did he pay before?</li>
  <li><strong>Collect proof.</strong> See the list of papers below.</li>
  <li><strong>File in the Family Court.</strong> You can claim dower where you ordinarily live. If you are also asking for dissolution or khula, all your claims can go in that one case.</li>
  <li><strong>Ask for interim maintenance.</strong> In Punjab, the court must fix it on the day he first appears. If he does not pay by the 14th of each month, he loses his defence and the court decides on your papers.</li>
  <li><strong>Get the decree.</strong> Ask for the yearly increase to be written in it.</li>
  <li><strong>Enforce it.</strong> If he still does not pay, go back to the same court.</li>
</ol>
<p>A wife can also apply to the Union Council for maintenance under section 9 of the Muslim Family Laws Ordinance 1961. Ask your lawyer which route is faster for you.</p>

<h2>The Yearly Increase</h2>
<p>In Punjab, if the decree says nothing, maintenance goes up by 10% each year. In April 2026 the Supreme Court looked at a decree that gave a percentage but did not say how to count it. It said the increase is worked out on the original amount each year, and does not compound.</p>
<p>For example, Rs 20,000 with a simple 10% increase becomes Rs 22,000 in the second year and Rs 24,000 in the third.</p>

<h2>Recovering Your Haq Mehr</h2>
<ul>
  <li><strong>Prompt dower (muajjal, معجل)</strong> is payable when you ask for it, even while you are married.</li>
  <li><strong>Deferred dower (muwajjal, مؤجل)</strong> is payable at the time written in the nikahnama, or when the marriage ends by divorce or death.</li>
  <li><strong>If the nikahnama does not say which,</strong> the whole dower is payable on demand. The Supreme Court repeated this in September 2026.</li>
  <li><strong>If he promised land or a house,</strong> he still owes it. If it was not transferred, the court can order its value.</li>
</ul>
<p>Khula can cost you part of your dower. Dissolution because of his fault does not work that way. Read our <a href="/blog/khula-pakistan-how-wife-can-file">khula guide</a> before you choose.</p>
<p>Do not wait long to claim dower. There are <a href="/blog/limitation-periods-pakistan-appeals-suits-table">time limits</a>, and the date they start from can be argued.</p>

<h2>If He Does Not Pay</h2>
<p>In Punjab, the court can give him up to 30 days. After that it can order recovery in the same way as unpaid land revenue. That is a strong power, and it can reach his property. In September 2026 the Lahore High Court also allowed a retired officer’s pension to be attached for child maintenance.</p>

<h2>Do Not Sign Away Your Child’s Right</h2>
<p>Some fathers offer a quick divorce if the mother gives up the children’s maintenance. In September 2026 the Lahore High Court said this right belongs to the child. A parent cannot give it up or reduce it. The court must look at the child’s needs for itself.</p>

<h2>Papers to Keep Ready</h2>
<ul>
  <li>Your CNIC and the nikahnama</li>
  <li>The children’s B-Forms</li>
  <li>Fee slips, rent, bills and medical receipts</li>
  <li>Bank records or messages that show what he paid and when he stopped</li>
  <li>Anything that shows his income: job, business, vehicle, property, travel</li>
</ul>

<h2>Common Questions</h2>
<h3>How much is child maintenance in Pakistan?</h3>
<p>There is no fixed amount. The court weighs the child’s needs against the father’s means.</p>
<h3>Can I claim maintenance without asking for divorce?</h3>
<p>Yes. A wife can claim maintenance while the marriage continues.</p>
<h3>Can I claim if I have a job?</h3>
<p>Yes. A wife’s career is not a reason to refuse her maintenance, and the father must still pay for the children.</p>
<h3>Does he have to pay if the children live with me?</h3>
<p>Yes. See our <a href="/blog/child-custody-pakistan-mother-father-rights">child custody guide</a> for how custody and visits work.</p>
<h3>Can he stop paying because he cannot meet the children?</h3>
<p>No. He should ask the court to fix or enforce visits. The children’s food and school fees cannot wait.</p>
<h3>What is the court fee?</h3>
<p>In Punjab it is Rs 15 for a family case. Your lawyer’s fee is separate.</p>

<h2>Sources</h2>
<ul>
  <li><a href="https://punjabcode.punjab.gov.pk/uploads/articles/family-courts-act-1964-xxxv-of-1964-pdf.pdf" rel="noopener">Family Courts Act 1964, as it applies in Punjab</a>, sections 7, 13, 17-A and 19</li>
  <li>Muslim Family Laws Ordinance 1961, sections 9 and 10</li>
  <li><a href="https://www.dawn.com/news/1941362" rel="nofollow noopener">Dawn, September 2025</a>, on maintenance from the nikah</li>
  <li><a href="https://www.nation.com.pk/19-Nov-2025/sc-declares-husband-legally-bound-provide-full-maintenance-wife" rel="nofollow noopener">The Nation, November 2025</a>, on past maintenance</li>
  <li><a href="https://lex.com.pk/blogs/disobedient-wife-pakistan-career-overseas-supreme-court/" rel="nofollow noopener">LEX on PLD 2026 SC 91</a>, on working wives</li>
  <li><a href="https://propakistani.pk/2026/08/03/supreme-court-clarifies-child-support-criteria/" rel="nofollow noopener">ProPakistani, August 2026</a>, on how the amount is fixed</li>
  <li><a href="https://shahbazshahlaw.com/articles/child-maintenance-annual-increase-simple-compound-2026-scp-167" rel="nofollow noopener">Note on 2026 SCP 167</a>, on the yearly increase</li>
  <li><a href="https://islamabadmail.com/dower-wifes-legal-right-not-price-of-marriage-supreme-court-rules/" rel="nofollow noopener">Islamabad Mail, September 2026</a>, on dower</li>
  <li><a href="https://pklegal.org/judgments/lhc-2026-6427/" rel="nofollow noopener">Summary of 2026 LHC 6427</a> and <a href="https://pklegal.org/weekly-legal-insights/pakistan-family-law-brief-9-oct-2026-shiqaq-khula-maintenance-dower/" rel="nofollow noopener">of 2026 LHC 6545</a>, on giving up a child’s right and on pensions</li>
  <li><a href="https://sahsol.lums.edu.pk/node/12831" rel="nofollow noopener">LUMS Law Journal</a>, on how long a father must pay</li>
</ul>
<p>Checked on 29 December 2026. This is general information, not advice on your case.</p>
`,
  },
  {
    slug: "child-custody-pakistan-mother-father-rights-urdu",
    translation: "child-custody-pakistan-mother-father-rights",
    image: "/images/blog/documents.svg",
    imageAlt: "کاغذات ترتیب دیتے شخص کا خاکہ",
    title: "طلاق کے بعد بچے کس کے پاس رہیں گے؟ ماں اور باپ کے حقوق",
    seoTitle: "بچوں کی کسٹڈی پاکستان: ماں اور باپ کے حقوق",
    description: "عدالت دیکھتی ہے کہ بچے کے لیے کیا بہتر ہے۔ چھوٹے بچے عموماً ماں کے پاس رہتے ہیں۔ صرف سات سال کی عمر، دوسری شادی یا کم آمدن سے فیصلہ نہیں ہوتا۔",
    publishedAt: "2026-12-29",
    author: "Lawyer Diary",
    badgeLabel: "قانونی رہنمائی",
    keywords: ["بچوں کی کسٹڈی", "بچوں کی تحویل", "طلاق کے بعد بچے", "حضانت", "ماں کا حق حضانت"],
    content: `
<div lang="ur" dir="rtl">
<p>ماں باپ الگ ہوں تو اکثر دونوں کو کہا جاتا ہے کہ قانون دوسرے کے ساتھ ہے۔ اصل میں قانون بچے کے ساتھ ہے۔ فیملی کورٹ کا بنیادی سوال ایک ہے: اس بچے کے لیے کیا بہتر ہے؟ یہاں پڑھیں کہ عدالت یہ فیصلہ کیسے کرتی ہے، ماں اور باپ کیا مانگ سکتے ہیں اور درخواست کیسے دی جاتی ہے۔</p>

<h2>تحویل اور ولایت الگ چیزیں ہیں</h2>
${table("تحویل اور ولایت کا موازنہ", [
  ["", "تحویل (حضانت)", "ولایت"],
  ["مطلب", "بچہ روزمرہ کس کے پاس رہے گا", "بڑے فیصلوں اور جائیداد کی قانونی ذمہ داری"],
  ["عموماً کس کے پاس", "بچہ چھوٹا ہو تو اکثر ماں", "باپ قدرتی ولی ہے"],
  ["کیا عدالت بدل سکتی ہے؟", "جی ہاں، اگر بچے کی بہتری اسی میں ہو", "جی ہاں، اگر باپ نااہل ثابت ہو"],
])}
<p>یعنی بچہ ماں کے پاس رہ سکتا ہے اور باپ پھر بھی ولی رہتا ہے۔ بچے کا خرچہ باپ کے ذمے ہی رہتا ہے۔</p>

<h2>سات سال اور بلوغت کی عمر کا کیا مطلب ہے؟</h2>
<p>اکثر کہا جاتا ہے کہ بیٹا سات سال کا ہو تو باپ کے پاس جائے گا اور بیٹی بلوغت پر۔ یہ روایتی سنی (حنفی) اصول ہے۔ روایتی شیعہ اصول میں بیٹا دودھ چھڑانے تک اور بیٹی سات سال تک ماں کے پاس رہتی ہے۔</p>
<p>یہ عمریں صرف ابتدائی رہنمائی ہیں۔ سالگرہ آتے ہی بچہ خود بخود دوسرے کے پاس نہیں جاتا۔ سپریم کورٹ کہہ چکی ہے کہ ایسے اصول حتمی نہیں، بچے کی بہتری ان سے پہلے ہے۔</p>

<h2>جج کن باتوں کو دیکھتا ہے؟</h2>
<p>گارڈینز اینڈ وارڈز ایکٹ 1890 کی دفعہ 17 کے مطابق عدالت یہ دیکھتی ہے:</p>
<ul>
  <li>بچے کی عمر، جنس اور مذہب</li>
  <li>درخواست دینے والے کا کردار اور صلاحیت</li>
  <li>بچے سے اس کا رشتہ کتنا قریبی ہے</li>
  <li>بچے کا اس سے موجودہ تعلق</li>
  <li>بچے کی اپنی مرضی، اگر وہ سمجھ دار ہو</li>
</ul>
<p>جج عملی باتیں بھی دیکھتا ہے: بچے کو سکول کون لے جاتا ہے، گھر پر کون ہوتا ہے اور کیا بچہ محفوظ ہے۔</p>

<h2>تین عام غلط فہمیاں</h2>
<ul>
  <li><strong>”ماں دوسری شادی کرے تو بچہ چھن جاتا ہے۔“</strong> خود بخود نہیں۔ مارچ 2024 میں سپریم کورٹ نے کہا کہ صرف دوسری شادی کی وجہ سے ماں کو محروم نہیں کیا جا سکتا۔ 2025 میں اس کے الٹ پھیلائی گئی خبر جانچ پر غلط نکلی۔</li>
  <li><strong>”باپ زیادہ کماتا ہے، اس لیے وہی جیتے گا۔“</strong> سپریم کورٹ کے مطابق ماں کی غربت اسے انکار کرنے کی درست وجہ نہیں۔ خرچہ ہر صورت میں باپ نے دینا ہے۔</li>
  <li><strong>”خلع لینے والی ماں بچے چھوڑ دیتی ہے۔“</strong> خلع سے صرف نکاح ختم ہوتا ہے، تحویل کا فیصلہ نہیں ہوتا۔ ہماری <a href="/blog/khula-pakistan-how-wife-can-file-urdu">خلع کی رہنمائی</a> پڑھیں۔</li>
</ul>

<h2>درخواست کیسے دیں، قدم بہ قدم</h2>
<ol>
  <li><strong>پہلے آپس میں طے کرنے کی کوشش کریں۔</strong> سکول، چھٹیوں اور ملاقات کا تحریری معاہدہ بچے کے لیے لمبے مقدمے سے بہتر ہے۔ عدالت سے کہیں کہ اسے ریکارڈ کرے۔</li>
  <li><strong>درست عدالت چنیں۔</strong> درخواست فیملی کورٹ میں دیں، جو گارڈین کورٹ کا کام بھی کرتی ہے۔ عموماً وہی عدالت ہوتی ہے جس کے علاقے میں بچہ رہتا ہے۔</li>
  <li><strong>درخواست دائر کریں۔</strong> بیوی خلع یا تنسیخِ نکاح کے دعوے میں ہی تحویل مانگ سکتی ہے۔</li>
  <li><strong>عبوری حکم مانگیں۔</strong> دفعہ 12 کے تحت عدالت بچے کو پیش کرنے کا حکم دے سکتی ہے اور طے کر سکتی ہے کہ مقدمے کے دوران بچہ کس کے پاس رہے۔</li>
  <li><strong>بچے کی زندگی کا ثبوت دیں۔</strong> سکول، علاج اور گھر کے کاغذات لائیں۔ جج بچے سے بات بھی کر سکتا ہے۔</li>
  <li><strong>حتمی حکم لیں۔</strong> اس میں لکھا ہو کہ بچہ کس کے پاس رہے گا اور دوسرا والد یا والدہ کب ملے گا۔</li>
</ol>
<p>بچے کو زبردستی نہ لے جائیں اور نہ چھپائیں۔ اس سے بچہ ڈر جاتا ہے اور آپ کا مقدمہ کمزور ہوتا ہے۔</p>

<h2>دوسرے والد یا والدہ کی ملاقات</h2>
<p>جس کے پاس بچہ نہ ہو وہ عدالت سے ملاقات کا مقررہ شیڈول مانگ سکتا ہے۔ اکثر احکام میں مہینے کے دن طے ہوتے ہیں، اور عید اور چھٹیاں بھی شامل کی جا سکتی ہیں۔ دور رہنے والے ویڈیو کال بھی مانگ سکتے ہیں۔ اپریل 2025 میں اسلام آباد ہائی کورٹ نے بیرونِ ملک رہنے والی ماں اور بیٹی کی ہفتہ وار ویڈیو کال کا حکم دیا۔</p>
<p>دن، وقت اور جگہ صاف لکھوائیں۔ دوسرا فریق ملاقات روکے تو اسی عدالت میں جائیں۔ اس وجہ سے بچے کا خرچہ بند نہ کریں۔</p>

<h2>بچے کو بیرونِ ملک لے جانا</h2>
<p>عدالت کا مقرر کردہ ولی بچے کو عدالت کے علاقے سے باہر لے جانے کے لیے اجازت لینے کا پابند ہے۔ اگر خطرہ ہو کہ دوسرا فریق بچے کو لے جائے گا تو اسی دن وکیل کو بتائیں اور فوری حکم مانگیں۔ آپ خود باہر رہتے ہیں تو ہماری <a href="/ur/overseas">بیرونِ ملک رہنے والوں کی رہنمائی</a> دیکھیں۔</p>

<h2>ضروری کاغذات</h2>
<ul>
  <li>آپ کا شناختی کارڈ اور بچے کا ب فارم</li>
  <li>نکاح نامہ، اور طلاق یا خلع کے کاغذات اگر ہوں</li>
  <li>سکول کی رپورٹ، فیس کی رسیدیں اور حفاظتی ٹیکوں کا کارڈ</li>
  <li>علاج کا ریکارڈ، خاص طور پر اگر بچے کو خصوصی توجہ چاہیے</li>
  <li>گھر اور آمدن کا ثبوت</li>
  <li>تشدد یا لاپروائی کا ثبوت: پیغامات، رپورٹیں، گواہوں کے نام</li>
</ul>

<h2>عام سوالات</h2>
<h3>طلاق کے بعد بچے کس کو ملتے ہیں؟</h3>
<p>اسے جو بچے کی ضرورتیں بہتر پوری کر سکے۔ چھوٹے بچے عموماً ماں کے پاس رہتے ہیں، جب تک اس سے بچے کو نقصان نہ ہو۔</p>
<h3>کیا سات سال کے بعد باپ بیٹے کو لے سکتا ہے؟</h3>
<p>وہ درخواست دے سکتا ہے، مگر صرف سات سال کا ہونا کافی نہیں۔ اسے دکھانا ہوگا کہ یہ تبدیلی بچے کے لیے بہتر ہے۔</p>
<h3>کیا بچہ خود فیصلہ کر سکتا ہے کہ کس کے ساتھ رہے؟</h3>
<p>بچہ سمجھ دار ہو تو عدالت اس کی مرضی دیکھ سکتی ہے۔ فیصلہ جج کرتا ہے۔</p>
<h3>کیا نوکری کرنے والی ماں سے بچہ لے لیا جاتا ہے؟</h3>
<p>نہیں۔ 2025 کے ایک مقدمے میں سپریم کورٹ نے کہا کہ نوکری سے ماں کی اہلیت کم نہیں ہوتی۔</p>
<h3>بچہ ماں کے پاس ہو تو کیا باپ خرچہ دے گا؟</h3>
<p>جی ہاں۔ ہماری <a href="/blog/maintenance-haq-mehr-pakistan-wife-children-urdu">خرچے اور حق مہر کی رہنمائی</a> پڑھیں۔</p>
<h3>اگر بچہ گود لیا ہوا ہو؟</h3>
<p>اس کے اصول الگ ہیں۔ ہماری <a href="/blog/adopted-child-pakistan-law-shariah-end-relationship-urdu">لے پالک بچوں کی رہنمائی</a> پڑھیں۔</p>
<h3>کیا تحویل کا حکم ہمیشہ کے لیے ہوتا ہے؟</h3>
<p>نہیں۔ بچے کے حالات میں بڑی تبدیلی آئے تو دوبارہ عدالت جایا جا سکتا ہے۔</p>

<h2>حوالہ جات</h2>
<ul>
  <li><a href="https://pakistancode.gov.pk/pdffiles/administratord265c726d2d564a9377ed7a8e04708ae.pdf" rel="noopener">گارڈینز اینڈ وارڈز ایکٹ 1890</a>، دفعات 9، 12، 17، 19، 25 اور 26</li>
  <li><a href="https://punjabcode.punjab.gov.pk/uploads/articles/family-courts-act-1964-xxxv-of-1964-pdf.pdf" rel="noopener">فیملی کورٹس ایکٹ 1964، پنجاب</a>، دفعات 7 اور 25</li>
  <li><a href="https://pakistancaselaw.com/case/194020/shaista-habib-vs-muhammad-arif-habib-2024-pld-supreme-court-629" rel="nofollow noopener">شائستہ حبیب بنام محمد عارف حبیب، PLD 2024 SC 629</a>، ماں کی دوسری شادی پر</li>
  <li><a href="https://tribune.com.pk/story/2383247/second-marriage-no-bar-to-deny-mothers-right-to-custody-sc" rel="nofollow noopener">ایکسپریس ٹریبیون، اکتوبر 2022</a>، روایتی اصول اور بچے کی بہتری پر</li>
  <li><a href="https://www.geo.tv/latest/620597-fact-check-supreme-court-has-not-ruled-that-mothers-lose-custody-upon-remarriage" rel="nofollow noopener">جیو فیکٹ چیک، اگست 2025</a></li>
  <li><a href="https://pakistankanoon.com/statutes/guardians-and-wards-act-1890/" rel="nofollow noopener">دفعات 17 اور 25 پر فیصلوں کا خلاصہ</a>، بحوالہ PLD 2025 SC 47</li>
  <li><a href="https://lex.com.pk/family-law/child-custody-in-pakistan/" rel="nofollow noopener">LEX</a>، روایتی عمروں پر</li>
  <li><a href="https://tribune.com.pk/story/2541609/ihc-orders-weekly-video-calls-in-child-custody-case" rel="nofollow noopener">ایکسپریس ٹریبیون، اپریل 2025</a>، ویڈیو کال پر</li>
</ul>
<p>یہ معلومات 29 دسمبر 2026 کو دیکھی گئیں۔ یہ عام رہنمائی ہے، آپ کے مقدمے پر قانونی مشورہ نہیں۔</p>
</div>
`,
  },
  {
    slug: "maintenance-haq-mehr-pakistan-wife-children-urdu",
    translation: "maintenance-haq-mehr-pakistan-wife-children",
    image: "/images/blog/receipt.svg",
    imageAlt: "ادائیگی کی رسید پکڑے شخص کا خاکہ",
    title: "بیوی اور بچوں کا خرچہ اور حق مہر کیسے لیں؟ مکمل طریقہ",
    seoTitle: "بیوی بچوں کا خرچہ اور حق مہر: قانونی طریقہ",
    description: "بیوی فیملی کورٹ سے ماہانہ خرچہ، پچھلے مہینوں کی رقم اور باقی حق مہر مانگ سکتی ہے۔ بچوں کا خرچہ ان کا اپنا حق ہے، جسے کوئی معاف نہیں کر سکتا۔",
    publishedAt: "2026-12-29",
    author: "Lawyer Diary",
    badgeLabel: "قانونی رہنمائی",
    keywords: ["بچوں کا خرچہ", "نان نفقہ", "حق مہر کی وصولی", "خرچے کا دعویٰ", "عدت کا خرچہ"],
    content: `
<div lang="ur" dir="rtl">
<p>اگر شوہر نے آپ کا یا بچوں کا خرچہ بند کر دیا ہے تو یہ کوئی احسان نہیں جو آپ مانگ رہی ہیں۔ نان نفقہ اس کی قانونی ذمہ داری ہے، اور حق مہر آپ کا قرض ہے جو اس نے ادا کرنا ہے۔ یہاں پڑھیں کہ آپ کیا مانگ سکتی ہیں، رقم کیسے طے ہوتی ہے اور وہ نہ دے تو کیا ہوگا۔</p>

<h2>آپ کیا مانگ سکتی ہیں؟</h2>
${table("بیوی اور بچے کیا مانگ سکتے ہیں", [
  ["مطالبہ", "کس کا حق", "کب تک"],
  ["بیوی کا خرچہ", "بیوی", "نکاح سے اس کے ختم ہونے تک"],
  ["عدت کا خرچہ", "طلاق یافتہ بیوی", "عدت کی مدت"],
  ["پچھلا خرچہ", "بیوی", "چھ سال کے اندر دعویٰ کریں"],
  ["بچوں کا خرچہ", "بچہ", "بیٹی کا عموماً شادی تک، بیٹے کا عموماً بڑا ہونے تک"],
  ["حق مہر", "بیوی", "معجل مانگنے پر، مؤجل مقررہ وقت پر"],
])}
<p>بڑا بیٹا بیمار یا معذور ہو تو اس کا حق باقی رہ سکتا ہے۔ بڑے بیٹے کی تعلیم کے خرچ کا فیصلہ حالات پر ہوتا ہے۔</p>

<h2>سپریم کورٹ نے کیا کہا ہے؟</h2>
<ul>
  <li><strong>رخصتی شرط نہیں۔</strong> ستمبر 2025 میں عدالت نے کہا کہ خرچے کا حق درست نکاح سے شروع ہو جاتا ہے۔ اس مقدمے میں عدت کا خرچہ بھی شامل تھا۔</li>
  <li><strong>پچھلے مہینے بھی گنے جاتے ہیں۔</strong> نومبر 2025 میں عدالت نے کہا کہ ہر مہینے کی عدم ادائیگی نئی خلاف ورزی ہے، اور چھ سال کے اندر دعویٰ ہو تو پچھلی رقم مل سکتی ہے۔</li>
  <li><strong>نوکری نافرمانی نہیں۔</strong> 2026 میں شائع ہونے والے فیصلے کے مطابق کیریئر یا ”نافرمان“ کہنے سے بیوی کا خرچہ نہیں روکا جا سکتا۔</li>
</ul>
<p>شوہر تب اعتراض کر سکتا ہے جب وہ ثابت کرے کہ بیوی نے بلا وجہ ازدواجی زندگی مکمل چھوڑ دی۔ یہ ثابت کرنا اسی کی ذمہ داری ہے، اور معیار سخت ہے۔</p>

<h2>عدالت رقم کیسے طے کرتی ہے؟</h2>
<p>کوئی مقررہ رقم یا فیصد نہیں ہے۔ عدالت بچے کی اصل ضرورت اور باپ کی آمدن، حیثیت اور رہن سہن دیکھتی ہے۔ جج کو حساب بنا کر دیں:</p>
<ul>
  <li>سکول کی فیس، کتابیں اور آنا جانا</li>
  <li>کھانا، کرایہ اور بجلی</li>
  <li>ڈاکٹر اور دوائی</li>
  <li>کپڑے اور دوسرے مستقل خرچ</li>
</ul>
<p>شوہر آمدن چھپائے تو عدالت سے ریکارڈ منگوانے کا کہیں۔ پنجاب میں فیملی کورٹ کسی بھی دفتر یا ادارے سے اس کی آمدن اور جائیداد کے کاغذ منگوا سکتی ہے۔</p>

<h2>دعویٰ کیسے کریں، قدم بہ قدم</h2>
<ol>
  <li><strong>تاریخیں لکھیں۔</strong> خرچہ کب بند ہوا؟ پہلے کتنا ملتا تھا؟</li>
  <li><strong>ثبوت جمع کریں۔</strong> کاغذات کی فہرست نیچے ہے۔</li>
  <li><strong>فیملی کورٹ میں دعویٰ کریں۔</strong> مہر کا دعویٰ وہاں ہو سکتا ہے جہاں آپ رہتی ہیں۔ خلع یا تنسیخِ نکاح بھی مانگ رہی ہیں تو سب مطالبے ایک ہی دعوے میں لکھیں۔</li>
  <li><strong>عبوری خرچہ مانگیں۔</strong> پنجاب میں عدالت کو شوہر کی پہلی پیشی پر ہی یہ مقرر کرنا ہوتا ہے۔ وہ ہر مہینے کی 14 تاریخ تک نہ دے تو اس کا دفاع ختم ہو جاتا ہے اور عدالت آپ کے کاغذات پر فیصلہ کرتی ہے۔</li>
  <li><strong>ڈگری لیں۔</strong> سالانہ اضافہ بھی اس میں لکھوائیں۔</li>
  <li><strong>عمل درآمد کرائیں۔</strong> پھر بھی رقم نہ ملے تو اسی عدالت میں جائیں۔</li>
</ol>
<p>بیوی مسلم فیملی لاز آرڈیننس 1961 کی دفعہ 9 کے تحت یونین کونسل میں بھی خرچے کی درخواست دے سکتی ہے۔ وکیل سے پوچھیں کہ آپ کے لیے کون سا راستہ جلدی ہوگا۔</p>

<h2>سالانہ اضافہ</h2>
<p>پنجاب میں ڈگری خاموش ہو تو خرچہ ہر سال 10 فیصد بڑھتا ہے۔ اپریل 2026 میں سپریم کورٹ کے سامنے ایسی ڈگری تھی جس میں فیصد لکھا تھا مگر حساب کا طریقہ نہیں۔ عدالت نے کہا کہ اضافہ ہر سال اصل رقم پر لگے گا، بڑھی ہوئی رقم پر نہیں۔</p>
<p>مثال: 20,000 روپے پر 10 فیصد سادہ اضافہ ہو تو دوسرے سال 22,000 اور تیسرے سال 24,000 روپے بنتے ہیں۔</p>

<h2>حق مہر کیسے وصول کریں؟</h2>
<ul>
  <li><strong>معجل مہر</strong> آپ جب مانگیں واجب ہے، چاہے نکاح قائم ہو۔</li>
  <li><strong>مؤجل مہر</strong> نکاح نامے میں لکھے وقت پر، یا طلاق یا وفات پر واجب ہوتا ہے۔</li>
  <li><strong>نکاح نامے میں قسم نہ لکھی ہو</strong> تو پورا مہر مانگنے پر واجب ہے۔ سپریم کورٹ نے ستمبر 2026 میں یہی دہرایا۔</li>
  <li><strong>زمین یا مکان لکھا ہو</strong> اور منتقل نہ ہوا ہو تو حق ختم نہیں ہوتا۔ عدالت اس کی قیمت دلا سکتی ہے۔</li>
</ul>
<p>خلع میں مہر کا کچھ حصہ چھوڑنا پڑ سکتا ہے۔ شوہر کے قصور پر تنسیخِ نکاح میں ایسا نہیں۔ فیصلہ کرنے سے پہلے ہماری <a href="/blog/khula-pakistan-how-wife-can-file-urdu">خلع کی رہنمائی</a> پڑھیں۔</p>
<p>مہر کے دعوے میں دیر نہ کریں۔ اس کی قانونی میعاد ہوتی ہے، اور یہ کب شروع ہوئی، اس پر بحث ہو سکتی ہے۔</p>

<h2>اگر وہ رقم نہ دے</h2>
<p>پنجاب میں عدالت زیادہ سے زیادہ 30 دن دے سکتی ہے۔ اس کے بعد وہ رقم اس طرح وصول کرنے کا حکم دے سکتی ہے جیسے زمین کے سرکاری واجبات وصول ہوتے ہیں۔ یہ سخت کارروائی ہے اور جائیداد تک جا سکتی ہے۔ ستمبر 2026 میں لاہور ہائی کورٹ نے بچوں کے خرچے کے لیے ایک ریٹائرڈ افسر کی پنشن سے وصولی کی بھی اجازت دی۔</p>

<h2>بچے کا حق معاف نہ کریں</h2>
<p>کچھ باپ کہتے ہیں کہ بچوں کا خرچہ چھوڑ دو تو جلدی طلاق دے دوں گا۔ ستمبر 2026 میں لاہور ہائی کورٹ نے کہا کہ یہ حق بچے کا ہے۔ ماں یا باپ اسے نہ معاف کر سکتے ہیں نہ کم۔ عدالت کو بچے کی ضرورت خود دیکھنی ہوتی ہے۔</p>

<h2>ضروری کاغذات</h2>
<ul>
  <li>آپ کا شناختی کارڈ اور نکاح نامہ</li>
  <li>بچوں کے ب فارم</li>
  <li>فیس، کرائے، بل اور علاج کی رسیدیں</li>
  <li>بینک ریکارڈ یا پیغامات جن سے پتا چلے کہ وہ کتنا دیتا تھا اور کب بند کیا</li>
  <li>اس کی آمدن کا کوئی ثبوت: نوکری، کاروبار، گاڑی، جائیداد، سفر</li>
</ul>

<h2>عام سوالات</h2>
<h3>پاکستان میں بچوں کا خرچہ کتنا ہوتا ہے؟</h3>
<p>کوئی مقررہ رقم نہیں۔ عدالت بچے کی ضرورت اور باپ کی حیثیت دیکھ کر طے کرتی ہے۔</p>
<h3>کیا طلاق مانگے بغیر خرچہ مل سکتا ہے؟</h3>
<p>جی ہاں۔ نکاح قائم ہو تب بھی بیوی خرچے کا دعویٰ کر سکتی ہے۔</p>
<h3>میں نوکری کرتی ہوں، کیا پھر بھی خرچہ مانگ سکتی ہوں؟</h3>
<p>جی ہاں۔ بیوی کی نوکری خرچہ روکنے کی وجہ نہیں، اور بچوں کا خرچہ باپ کو دینا ہی ہے۔</p>
<h3>بچے میرے پاس ہیں، کیا باپ پھر بھی خرچہ دے گا؟</h3>
<p>جی ہاں۔ تحویل اور ملاقات کے لیے ہماری <a href="/blog/child-custody-pakistan-mother-father-rights-urdu">بچوں کی تحویل کی رہنمائی</a> دیکھیں۔</p>
<h3>ملاقات نہ ہونے پر کیا وہ خرچہ روک سکتا ہے؟</h3>
<p>نہیں۔ وہ ملاقات کے لیے عدالت سے رجوع کرے۔ بچوں کا کھانا اور سکول کی فیس انتظار نہیں کر سکتے۔</p>
<h3>عدالتی فیس کتنی ہے؟</h3>
<p>پنجاب میں فیملی مقدمے کی فیس 15 روپے ہے۔ وکیل کی فیس الگ ہے۔</p>

<h2>حوالہ جات</h2>
<ul>
  <li><a href="https://punjabcode.punjab.gov.pk/uploads/articles/family-courts-act-1964-xxxv-of-1964-pdf.pdf" rel="noopener">فیملی کورٹس ایکٹ 1964، پنجاب</a>، دفعات 7، 13، 17-A اور 19</li>
  <li>مسلم فیملی لاز آرڈیننس 1961، دفعات 9 اور 10</li>
  <li><a href="https://www.dawn.com/news/1941362" rel="nofollow noopener">ڈان، ستمبر 2025</a>، نکاح سے خرچے کے حق پر</li>
  <li><a href="https://www.nation.com.pk/19-Nov-2025/sc-declares-husband-legally-bound-provide-full-maintenance-wife" rel="nofollow noopener">دی نیشن، نومبر 2025</a>، پچھلے خرچے پر</li>
  <li><a href="https://lex.com.pk/blogs/disobedient-wife-pakistan-career-overseas-supreme-court/" rel="nofollow noopener">PLD 2026 SC 91 پر LEX</a>، نوکری کرنے والی بیوی پر</li>
  <li><a href="https://propakistani.pk/2026/08/03/supreme-court-clarifies-child-support-criteria/" rel="nofollow noopener">پرو پاکستانی، اگست 2026</a>، رقم طے کرنے پر</li>
  <li><a href="https://shahbazshahlaw.com/articles/child-maintenance-annual-increase-simple-compound-2026-scp-167" rel="nofollow noopener">2026 SCP 167 پر نوٹ</a>، سالانہ اضافے پر</li>
  <li><a href="https://islamabadmail.com/dower-wifes-legal-right-not-price-of-marriage-supreme-court-rules/" rel="nofollow noopener">اسلام آباد میل، ستمبر 2026</a>، حق مہر پر</li>
  <li><a href="https://pklegal.org/judgments/lhc-2026-6427/" rel="nofollow noopener">2026 LHC 6427 کا خلاصہ</a> اور <a href="https://pklegal.org/weekly-legal-insights/pakistan-family-law-brief-9-oct-2026-shiqaq-khula-maintenance-dower/" rel="nofollow noopener">2026 LHC 6545 کا خلاصہ</a></li>
  <li><a href="https://sahsol.lums.edu.pk/node/12831" rel="nofollow noopener">LUMS لا جرنل</a>، باپ کی ذمہ داری کی مدت پر</li>
</ul>
<p>یہ معلومات 29 دسمبر 2026 کو دیکھی گئیں۔ یہ عام رہنمائی ہے، آپ کے مقدمے پر قانونی مشورہ نہیں۔</p>
</div>
`,
  },
  {
    slug: "adopted-child-pakistan-law-shariah-end-relationship",
    translation: "adopted-child-pakistan-law-shariah-end-relationship-urdu",
    image: "/images/blog/judge.svg",
    imageAlt: "Drawing of a judge at a desk",
    title: "Adopted Child in Pakistan: Can You End the Relationship?",
    description: "Adoption in Pakistan does not make a child your legal heir, so there is usually no legal tie to cancel. Age, NADRA papers and past gifts decide the rest.",
    publishedAt: "2026-12-31",
    author: "Lawyer Diary",
    badgeLabel: "Legal guide",
    keywords: ["adopted child Pakistan law", "adoption in Islam", "disown adopted son Pakistan", "adopted child inheritance Pakistan", "aaq nama adopted child", "guardianship of adopted child"],
    content: `
<p>You took in a child and raised them. Now they are grown, and there are threats, theft, drugs or constant fights at home. You may be asking whether you can end the relationship, and whether that would be a sin.</p>
<p>In Pakistan, adoption does not make a child your son or daughter in law. So there is usually no legal tie to cancel. What you can do depends on three things: the child’s age, what the official papers say, and what you have already given them.</p>

<h2>The Short Answer</h2>
${table("What you can and cannot do in each situation", [
  ["Situation", "What you can do", "What you must not do"],
  ["The child is under 18", "Ask the guardian court to release you, or ask child protection for help", "Send the child away or leave them somewhere"],
  ["They are 18 or over", "Set house rules, agree a date to move out, or go to the civil court or the police", "Throw them out by force"],
  ["NADRA shows you as the real parents", "See a lawyer before you sign, file or publish anything", "Assume a notice or affidavit will fix the record"],
], 640)}

<h2>What Adoption Means in Pakistani Law</h2>
<p>Pakistan has no adoption statute. In February 2025 the Lahore High Court said that a child may be taken in under Islamic principles, but that no law sets out how. The court also said the child inherits from the birth parents, not from the people who raised them.</p>
<p>Legal responsibility comes from <strong>guardianship</strong>. A court can appoint you under the Guardians and Wards Act 1890. Many families never applied for this. If you did not, there is no court order to end. But anyone who has the care of a child must still keep that child safe.</p>

<h2>If the Child Is Under 18</h2>
<p>A difficult teenager is still a child. Leaving a child is a crime under the Pakistan Penal Code:</p>
<ul>
  <li><strong>Section 328:</strong> leaving a child under 12 with the intention of wholly abandoning them. It covers parents and anyone who has the care of the child. The punishment is up to seven years in prison, a fine, or both.</li>
  <li><strong>Section 328-A:</strong> assaulting, ill-treating, neglecting or abandoning a child under 18. The punishment is one to three years in prison, a fine, or both.</li>
</ul>
<p>If you cannot cope, there are lawful ways to get help:</p>
<ul>
  <li><strong>Call 1121</strong>, the child protection helpline in Punjab, Sindh, Khyber Pakhtunkhwa and Islamabad. The Ministry of Human Rights helpline is 1099.</li>
  <li><strong>If a court appointed you</strong>, apply to it under section 40 to be released. The court must find a good enough reason, and it can appoint someone else. Until then you must look after the child’s support, health and education.</li>
  <li><strong>If there was no court order</strong>, ask a lawyer about having a new guardian appointed. This may be someone from the birth family.</li>
  <li><strong>In Punjab</strong>, a 2004 law covers children who are “beyond the parental control”. A child protection court can place the child with a suitable person or in an institution. Other provinces have their own child protection laws.</li>
</ul>
<p>The court looks at what is best for the child, not only at what the adults want. Our <a href="/blog/child-custody-pakistan-mother-father-rights">child custody guide</a> explains how judges decide this.</p>

<h2>What Changes at 18 or 21</h2>
<p>A guardian’s power over a child ends when the child becomes an adult. That is normally at 18. If a court appointed a guardian before then, it is 21. The court can tell the guardian to hand over the child’s property and accounts.</p>
<p>We found no law that makes you support a healthy adult you once raised. Check any promise you gave to a court. If the person cannot manage alone because of a disability or illness, do not simply close the door. Plan their care with the family, a doctor and a lawyer.</p>

<h2>Can You Ask a Grown Child to Leave Your House?</h2>
<p>If the house is yours, they live there with your permission. You can ask them to go, in writing, with a fair date. If they refuse, do not change the locks or use force. Someone who forcibly and wrongfully removes an occupier can face a criminal case.</p>
<p>In 2025 the Supreme Court decided a dispute between a father and his grown children, <em>Abbas Asif Zaman v. The State</em>. It made three useful points:</p>
<ul>
  <li>When adult children have lived in the home with permission, the usual route is the civil court, such as a suit for possession or an injunction, or a domestic violence law.</li>
  <li>If an owner parent is thrown out or kept out by force or threats, a criminal case may follow.</li>
  <li>The daughter’s place in the home was protected unless a court decided otherwise. Take extra care if the person is a woman with nowhere safe to go.</li>
</ul>
<p>Those were children by birth. We found no reported Pakistani judgment on removing a grown adopted child, so ask a lawyer how the court in your area handles it.</p>
<p>Some websites still describe the Protection of Parents Ordinance 2021, which was used to order grown children out of a parent’s house. It expired in November 2021. We found no record that the bill to replace it became law.</p>

<h2>If There Is Violence, Theft or Drugs</h2>
<ul>
  <li><strong>In danger now:</strong> call the police on 15 and move to a safe place.</li>
  <li><strong>Theft and threats:</strong> theft from a home can bring up to seven years in prison. Threats can bring up to two years, or up to seven for a threat to kill or badly hurt someone. If the police will not act, read <a href="/blog/police-refuse-fir-pakistan-22-a-22-b">what to do when they refuse an FIR</a>.</li>
  <li><strong>Protection orders:</strong> domestic violence laws in Sindh (2013) and Islamabad (2026) include relationships by adoption. A court can order a violent person to stay away. Ask a lawyer which law applies in your province.</li>
  <li><strong>Drugs:</strong> addiction needs treatment. The Anti-Narcotics Force helpline is 1415, and its Islamabad centre says treatment there is free.</li>
</ul>

<h2>Does a Newspaper Aaq Notice Work?</h2>
<p>An aaq (disowning) notice only tells the public that you have cut ties. It does not remove anyone from your house, change a NADRA record, end a court guardianship or cancel a guarantee you signed.</p>
<ul>
  <li><strong>A child by birth</strong> still inherits. The Lahore High Court held this in <em>M. Yaqoob v. Ghulam Rasool</em> in 2010.</li>
  <li><strong>An adopted child</strong> has no automatic share from you, so the notice takes nothing away.</li>
</ul>
<p>Let a lawyer check the wording first. A notice that calls the person your son or daughter could be used later as evidence of parentage.</p>

<h2>Inheritance, Gifts and Wills</h2>
${table("What an adopted child can receive from you", [
  ["", "The rule", "If the relationship breaks down"],
  ["Inheritance", "No automatic share from you. They still inherit from their birth parents.", "There is no share to cancel"],
  ["Will (wasiyat)", "A Muslim can leave up to one third of the estate to someone who is not an heir", "It takes effect only after death. Ask a lawyer how to change yours."],
  ["Gift (hiba)", "Complete once it is offered, accepted and handed over", "Very hard to take back. In a 2023 case the Supreme Court said a gift can be revoked only before possession is handed over."],
], 640)}
<p>Do not try to take back property in their name by pressure. Ask a lawyer to read the papers first.</p>

<h2>If NADRA Shows You as the Birth Parents</h2>
<p>Many families did this out of love, or for school admission. It is still a serious problem. The Lahore High Court said in 2022 and again in 2025 that writing the adoptive parents’ names in place of the real ones goes against Islamic teaching. Knowingly giving NADRA false information can bring up to five years in prison, a fine of up to Rs 100,000, or both. Such a case can start only on a written complaint by NADRA.</p>
<p><strong>Do not assume the entry is easy to undo.</strong> The courts do not all point the same way. In a Sindh High Court case, relatives sued to show that a man was adopted and to keep him out of the inheritance. They lost. The court said only the recorded father may challenge fatherhood, within legal limits, and that a person who has always presented a child as their own may be stopped from denying it later. So a false entry can affect inheritance for years.</p>
<p>NADRA’s policy of September 2026 says:</p>
<ul>
  <li>parents’ details can be corrected only once</li>
  <li>if there is a birth certificate on record, it must be corrected first</li>
  <li>the card holder applies, so an adult has to take part</li>
  <li>some cases go to a verification board</li>
</ul>
<p>In the 2025 Lahore case, the birth mother had first gone to court for a declaration. See a lawyer before you file, because what you write may be used in a later case.</p>

<h2>What Shariah Says</h2>
<p><strong>Raising a child is a great good deed.</strong> In Sahih al-Bukhari (5304), the Prophet (peace be upon him) said that he and the one who looks after an orphan will be close together in Paradise. What the child does later does not cancel your kindness.</p>
<p><strong>Adoption does not change parentage.</strong> The Quran says: “Call them by [the names of] their fathers” (33:5). If the father is not known, the same verse calls them your brothers in faith. Sunni and Shia scholars we read agree that an adopted child keeps their real family name and does not inherit automatically.</p>
<p><strong>So there is no divorce-like step to end it.</strong> No words or notice are needed to undo a parentage that was never created. What remains is how you treat a person you raised.</p>
<p><strong>Mahram rules still matter.</strong> Growing up in your home does not make a child mahram. Breastfeeding in the first two years can. The schools differ on how much:</p>
<ul>
  <li>The Hanafi school accepts even a small amount.</li>
  <li>A hadith in Sahih Muslim (1452) speaks of five feedings, and some scholars require that number.</li>
  <li>For Shia readers, Ayatollah Sistani’s rulings speak of a full day and night, or fifteen full feedings, with other conditions.</li>
</ul>
<p>Milk ties affect marriage and hijab. They do not give inheritance. Where there is no such tie, hijab rules apply after puberty, and separate living space may be needed even when nobody has done wrong.</p>

<h3>May you ask a grown foster child to leave?</h3>
<p>We did not find a fatwa on exactly this question. The nearest answers are about grown sons by birth:</p>
<ul>
  <li>Jamia Usmania Peshawar and Mufti Salman Mansoorpuri say a father does not have to house an adult son and may ask him to leave. The Hanafi text they quote makes an exception for a child who cannot earn because of disability or illness.</li>
  <li>Jamia Banuri Town, asked about a disobedient child, advises patience, love and good company. It warns that turning the child out may make things worse.</li>
</ul>
<p>Taken together, these suggest that asking an adult to live elsewhere can be allowed, but should come last and without cruelty. That is our reading, not a fatwa. Give a mufti you trust the full facts.</p>

<h3>What you still owe them</h3>
<ul>
  <li>Do not oppress an orphan (Quran 93:9).</li>
  <li>Hand over anything that belongs to them, with witnesses (Quran 4:6).</li>
  <li>Do not shame them for being adopted. If they do not know, tell them gently.</li>
  <li>You may still leave them something in your will.</li>
</ul>

<h2>What to Do, Step by Step</h2>
<ol>
  <li><strong>Make everyone safe.</strong> If there is violence, get help first and talk later.</li>
  <li><strong>Talk with someone you both respect.</strong> An elder, an imam or someone from the birth family can help. Speak about what they did, not about being adopted.</li>
  <li><strong>Look for the cause.</strong> Drugs, debt, bad company, illness or learning late that they were adopted can all be behind it. See a doctor or counsellor.</li>
  <li><strong>Write down the rules.</strong> If living together is not working, agree a date to move out. Help with rent or a job if you can.</li>
  <li><strong>Protect your money.</strong> Check joint accounts, guarantees and anyone you have allowed to sign for you.</li>
  <li><strong>Collect the papers.</strong> Guardianship order, birth certificate, B-Form, CNIC, gift deeds, messages and police reports.</li>
  <li><strong>See a lawyer</strong> before an aaq notice, a NADRA application or a court case.</li>
</ol>

<h2>A Family Lawyer You Can Contact</h2>
<p><strong>Adv. Misbah Akram Rana</strong> is an advocate in Islamabad whose work includes family law, and also writes for this blog. You can get in touch through <a href="https://www.linkedin.com/in/misbahakramadvocatehighcourt/" target="_blank" rel="noopener noreferrer">LinkedIn</a>.</p>
<p>You are free to choose any lawyer. See <a href="/lawyers-in-islamabad">lawyers in Islamabad</a> or the <a href="/lawyers">lawyer directory</a>, and ask to see the lawyer’s bar council card before you pay.</p>

<h2>Non-Muslim Families and Adoption Abroad</h2>
<p>Muslim personal law applies where the parties are Muslims. In a 2012 Karachi case about Roman Catholic children, the couple still had to use the guardianship route, because there is no general adoption law.</p>
<p>Pakistan is not on the list of countries that have joined the 1993 Hague Adoption Convention. If a foreign court made the adoption order, you may be the legal parent in that country, with duties that do not end here. Take advice in both countries. Our <a href="/overseas">guide for people abroad</a> can help you work with a lawyer in Pakistan.</p>

<h2>Common Questions</h2>
<h3>Can I cancel an adoption in Pakistan?</h3>
<p>There is usually nothing to cancel, because adoption does not create legal parentage. A court guardianship can be ended by the court, and it stops when the child becomes an adult.</p>
<h3>Does an adopted child inherit in Pakistan?</h3>
<p>Not automatically, if the family is Muslim. You can give a gift in your lifetime or leave up to one third by will. The child still inherits from the birth parents.</p>
<h3>Can I put my adopted son out of the house when he turns 18?</h3>
<p>You can ask him to leave. If he refuses, use the civil court, or call the police if there is a crime. Do not use force.</p>
<h3>Is disowning an adopted child in a newspaper valid?</h3>
<p>It is only a public statement. It does not change parentage, inheritance or NADRA records.</p>
<h3>Am I responsible for his crimes or loans?</h3>
<p>An adult answers for his own crimes. For loans, check whether you signed as a guarantor or borrower. A notice does not cancel your signature.</p>
<h3>Is it a sin to end contact?</h3>
<p>Protecting yourself from harm is different from cruelty or false blame. The answer depends on the facts, so ask a mufti you trust.</p>

<h2>Sources</h2>
<p><strong>Laws and official records</strong></p>
<ul>
  <li><a href="https://pakistancode.gov.pk/pdffiles/administratord265c726d2d564a9377ed7a8e04708ae.pdf" rel="noopener">Guardians and Wards Act 1890</a>, sections 7, 24 and 39 to 42</li>
  <li><a href="https://www.federalshariatcourt.gov.pk/research/17-%20%20Majority%20Act.pdf" rel="noopener">Majority Act 1875, section 3</a>, Federal Shariat Court research paper</li>
  <li><a href="https://www.wipo.int/wipolex/en/text/497181" rel="noopener">Pakistan Penal Code</a>, sections 328, 380 and 506</li>
  <li><a href="https://www.ilo.org/media/43096/download" rel="noopener">Punjab Destitute and Neglected Children Act 2004</a></li>
  <li><a href="https://www.pas.gov.pk/uploads/acts/Sindh%20Act%20No.XX%20of%202013.pdf" rel="noopener">Sindh Domestic Violence Act 2013</a> and <a href="https://www.na.gov.pk/uploads/documents/69799f69ae4c4_844.pdf" rel="noopener">Domestic Violence Act 2026, Islamabad</a></li>
  <li><a href="https://www.nadra.gov.pk/assests/downloadsPdf/registration-policy-6-0-2-english.pdf" rel="noopener">NADRA Registration Policy 6.0.2</a>, pages 11 and 13, and <a href="https://www.nadra.gov.pk/assests/legalDocuments/nadra-ordianance-2000.pdf" rel="noopener">NADRA Ordinance 2000</a>, sections 30 and 31</li>
  <li>Senate of Pakistan: <a href="https://senate.gov.pk/en/ordinance.php" rel="noopener">list of ordinances</a> and <a href="https://senate.gov.pk/en/gbna.php?catid=186&amp;subcatid=276&amp;leftcatid=279&amp;cattitle=Bil" rel="noopener">list of bills</a>, on the 2021 parents’ ordinance and the 2022 bill</li>
  <li>Muslim Personal Law (Shariat) Application Act 1962, section 2, quoted by the <a href="https://www.federalshariatcourt.gov.pk/Judgments/Shariat%20Petition%20No.02-I%20of%202014-Najaat%20Welfare%20.pdf" rel="noopener">Federal Shariat Court in 2021</a></li>
  <li><a href="https://www.hcch.net/en/instruments/conventions/status-table/?cid=69" rel="noopener">Hague Adoption Convention, list of countries</a></li>
</ul>
<p><strong>Judgments</strong></p>
<ul>
  <li><a href="https://sys.lhc.gov.pk/appjudgments/2025LHC151.pdf" rel="noopener">Erum Shahzadi v. Additional District Judge, 2025 LHC 151</a>, on adoption, birth records and inheritance</li>
  <li><a href="https://sys.lhc.gov.pk/appjudgments/2022LHC7138.pdf" rel="noopener">Shahnaz Mai v. Additional District Judge, 2022 LHC 7138</a>, on the father’s name</li>
  <li><a href="https://sys.lhc.gov.pk/appjudgments/2025LHC368.pdf" rel="noopener">Jannat Gull v. The State, 2025 LHC 368</a>, on sections 328 and 328-A</li>
  <li><a href="https://www.supremecourt.gov.pk/downloads_judgements/crl.p._61_k_2025.pdf" rel="noopener">Abbas Asif Zaman v. The State, Supreme Court, Criminal Petition 61-K of 2025</a></li>
  <li><a href="${SHC}/MTQ3OTMzY2Ztcy1kYzgz" rel="noopener">Najmul Hassan v. Romana Qamar, Sindh High Court, HCA 166 of 2019</a>, on challenging parentage</li>
  <li><a href="https://pakistankanoon.com/supreme-court-law-review/sclr-november-2023/2023-sclr-55/" rel="nofollow noopener">Supreme Court, Civil Appeal 1551 of 2017</a>, on gifts</li>
  <li><a href="https://pakera.pk/aaq-nama-inheritance-pakistan/" rel="nofollow noopener">Pakera, on aaq notices</a>, reporting M. Yaqoob v. Ghulam Rasool. We could not open the judgment itself.</li>
  <li><a href="https://asadakhan.wordpress.com/2020/09/06/principles-and-practice-of-adoption-law-in-pakistan/" rel="nofollow noopener">Asad Khan, on Ingrid Pereira v. Additional District Judge, PLD 2012 Karachi 208</a></li>
</ul>
<p><strong>Shariah</strong></p>
<ul>
  <li>Quran <a href="https://quran.com/33/4-5" rel="noopener">33:4-5</a>, <a href="https://quran.com/93/9" rel="noopener">93:9</a> and <a href="https://quran.com/4/6" rel="noopener">4:6</a></li>
  <li><a href="https://sunnah.com/bukhari:5304" rel="noopener">Sahih al-Bukhari 5304</a>, on orphans, <a href="https://sunnah.com/bukhari:2742" rel="noopener">2742</a>, on one third, and <a href="https://sunnah.com/muslim:1452a" rel="noopener">Sahih Muslim 1452</a>, on breastfeeding</li>
  <li>Jamia Banuri Town: <a href="https://www.banuri.edu.pk/readquestion/144409100608/29-03-2023" rel="noopener">rules of adoption</a> and <a href="https://www.banuri.edu.pk/readquestion/nafarman-baitay-ko-ghar-say-nikalnay-ka-hukum-144202200777/06-10-2020" rel="noopener">on a disobedient child</a></li>
  <li><a href="https://www.darulifta.info/d/usmaniapsh/fatwa/cmk8/baap-ka-bete-ko-ghar-se-nikalna" rel="noopener">Jamia Usmania Peshawar</a> and <a href="https://www.darulifta.info/question/bX9m/nafrman-by-ko-gr-s-bar-nkalna" rel="noopener">Mufti Salman Mansoorpuri</a>, on an adult son and the father’s house</li>
  <li>Hanafi rulings on <a href="https://fatwaqa.com/en/fatawa/breastfeeding/ruling-on-adopting-a-child" rel="noopener">adoption and hijab</a> and <a href="https://islamqa.org/?p=32717" rel="noopener">the amount of milk</a></li>
  <li>Ayatollah Sistani: <a href="https://www.sistani.org/english/qa/01122/" rel="noopener">adoption</a>, <a href="https://www.sistani.org/english/qa/15217/" rel="noopener">inheritance</a> and <a href="https://www.sistani.org/english/book/48/8204/" rel="noopener">breastfeeding</a></li>
</ul>
<p><strong>Help</strong></p>
<ul>
  <li><a href="https://stateofchildren.com/helplines/" rel="nofollow noopener">Child protection helplines</a> and <a href="https://www.app.com.pk/?p=1118576" rel="nofollow noopener">APP, on free drug treatment</a></li>
</ul>
<p>Checked on 31 December 2026. This is general information, not a fatwa and not advice on your case.</p>
`,
  },
  {
    slug: "adopted-child-pakistan-law-shariah-end-relationship-urdu",
    translation: "adopted-child-pakistan-law-shariah-end-relationship",
    image: "/images/blog/judge.svg",
    imageAlt: "میز پر بیٹھے جج کا خاکہ",
    title: "لے پالک اولاد بڑی ہو کر بگڑ جائے تو کیا رشتہ ختم ہو سکتا ہے؟",
    seoTitle: "لے پالک اولاد سے رشتہ ختم کرنا: قانون اور شریعت",
    description: "پاکستان میں گود لینے سے بچہ قانونی وارث نہیں بنتا، اس لیے عموماً ختم کرنے کو کوئی قانونی رشتہ نہیں ہوتا۔ باقی بات عمر، نادرا ریکارڈ اور دیے گئے تحفوں پر ہے۔",
    publishedAt: "2026-12-31",
    author: "Lawyer Diary",
    badgeLabel: "قانونی رہنمائی",
    keywords: ["لے پالک بچہ", "گود لیا بچہ وراثت", "منہ بولا بیٹا شریعت", "عاق نامہ", "لے پالک کی ولدیت نادرا", "بچہ گود لینے کا قانون"],
    content: `
<div lang="ur" dir="rtl">
<p>آپ نے ایک بچے کو گود لیا اور پال پوس کر بڑا کیا۔ اب وہ بڑا ہو گیا ہے اور گھر میں دھمکیاں، چوری، نشہ یا روز کے جھگڑے ہیں۔ آپ سوچتے ہوں گے کہ کیا یہ رشتہ ختم ہو سکتا ہے، اور کیا ایسا کرنا گناہ ہوگا؟</p>
<p>پاکستان میں گود لینے سے بچہ قانون کی نظر میں آپ کا حقیقی بیٹا یا بیٹی نہیں بنتا۔ اس لیے عموماً ختم کرنے کو کوئی قانونی رشتہ ہوتا ہی نہیں۔ آپ کیا کر سکتے ہیں، یہ تین باتوں پر ہے: بچے کی عمر، سرکاری کاغذات میں کیا لکھا ہے، اور آپ اسے پہلے کیا دے چکے ہیں۔</p>

<h2>مختصر جواب</h2>
${table("کس صورت میں کیا ہو سکتا ہے اور کیا نہیں", [
  ["صورت", "آپ کیا کر سکتے ہیں", "کیا ہرگز نہ کریں"],
  ["بچہ 18 سال سے کم ہے", "گارڈین کورٹ سے ذمہ داری چھوڑنے کی اجازت مانگیں، یا بچوں کے تحفظ کے ادارے سے مدد لیں", "بچے کو گھر سے نکالنا یا کہیں چھوڑ آنا"],
  ["عمر 18 سال یا زیادہ ہے", "گھر کے اصول طے کریں، الگ رہنے کی تاریخ طے کریں، یا دیوانی عدالت یا پولیس سے رجوع کریں", "زبردستی گھر سے نکالنا"],
  ["نادرا میں آپ حقیقی والدین درج ہیں", "کچھ بھی دستخط، دائر یا شائع کرنے سے پہلے وکیل سے ملیں", "یہ سمجھنا کہ اشتہار یا حلف نامے سے ریکارڈ ٹھیک ہو جائے گا"],
], 640)}

<h2>پاکستانی قانون میں گود لینے کا مطلب</h2>
<p>پاکستان میں گود لینے کا کوئی الگ قانون نہیں۔ فروری 2025 میں لاہور ہائی کورٹ نے کہا کہ اسلامی اصولوں کے تحت بچہ پالنے کے لیے لیا جا سکتا ہے، مگر اس کا طریقہ کسی قانون میں نہیں لکھا۔ عدالت نے یہ بھی کہا کہ بچہ اپنے حقیقی والدین کا وارث ہوتا ہے، پالنے والوں کا نہیں۔</p>
<p>قانونی ذمہ داری <strong>ولایت (گارڈین شپ)</strong> سے آتی ہے۔ عدالت گارڈینز اینڈ وارڈز ایکٹ 1890 کے تحت آپ کو ولی مقرر کر سکتی ہے۔ بہت سے گھرانے یہ درخواست دیتے ہی نہیں۔ اگر آپ نے نہیں دی تو ختم کرنے کو کوئی عدالتی حکم بھی نہیں۔ لیکن بچہ جس کی نگرانی میں ہو، اس کی حفاظت اسی کے ذمے ہے۔</p>

<h2>اگر بچہ 18 سال سے کم ہے</h2>
<p>ضدی یا بگڑا ہوا نوجوان بھی ابھی بچہ ہے۔ بچے کو بے سہارا چھوڑنا تعزیراتِ پاکستان کے تحت جرم ہے:</p>
<ul>
  <li><strong>دفعہ 328:</strong> 12 سال سے کم عمر بچے کو ہمیشہ کے لیے چھوڑ دینے کی نیت سے کہیں چھوڑنا۔ یہ دفعہ والدین پر بھی لاگو ہے اور ہر اس شخص پر بھی جس کی نگرانی میں بچہ ہو۔ سزا سات سال تک قید، جرمانہ یا دونوں ہیں۔</li>
  <li><strong>دفعہ 328-A:</strong> 18 سال سے کم عمر بچے کو مارنا، اس سے برا سلوک کرنا، اس سے لاپروائی برتنا یا اسے چھوڑ دینا۔ سزا ایک سے تین سال قید، جرمانہ یا دونوں ہیں۔</li>
</ul>
<p>اگر حالات آپ کے بس سے باہر ہیں تو مدد کے قانونی راستے یہ ہیں:</p>
<ul>
  <li><strong>1121 پر کال کریں۔</strong> یہ پنجاب، سندھ، خیبر پختونخوا اور اسلام آباد میں بچوں کے تحفظ کی ہیلپ لائن ہے۔ وزارتِ انسانی حقوق کی ہیلپ لائن 1099 ہے۔</li>
  <li><strong>عدالت نے آپ کو ولی بنایا تھا</strong> تو دفعہ 40 کے تحت اسی عدالت میں ذمہ داری چھوڑنے کی درخواست دیں۔ وجہ عدالت کو معقول لگنی چاہیے، اور وہ کسی اور کو ولی بنا سکتی ہے۔ تب تک بچے کا خرچہ، صحت اور تعلیم آپ کی ذمہ داری ہے۔</li>
  <li><strong>عدالتی حکم نہیں تھا</strong> تو وکیل سے پوچھیں کہ نیا ولی کیسے مقرر ہو سکتا ہے۔ وہ بچے کے اصل خاندان سے بھی ہو سکتا ہے۔</li>
  <li><strong>پنجاب میں</strong> 2004 کا قانون ان بچوں کے لیے بھی ہے جو والدین کے قابو سے باہر ہوں۔ چائلڈ پروٹیکشن کورٹ بچے کو کسی مناسب شخص یا ادارے کے سپرد کر سکتی ہے۔ دوسرے صوبوں کے اپنے قوانین ہیں۔</li>
</ul>
<p>عدالت صرف بڑوں کی خواہش نہیں، بچے کی بہتری دیکھتی ہے۔ جج یہ فیصلہ کیسے کرتے ہیں، ہماری <a href="/blog/child-custody-pakistan-mother-father-rights-urdu">بچوں کی تحویل کی رہنمائی</a> میں پڑھیں۔</p>

<h2>18 یا 21 سال پر کیا بدلتا ہے؟</h2>
<p>بچہ بالغ ہو جائے تو ولی کا اختیار ختم ہو جاتا ہے۔ عام طور پر یہ عمر 18 سال ہے۔ اگر اس سے پہلے عدالت نے ولی مقرر کیا ہو تو 21 سال ہے۔ عدالت ولی سے کہہ سکتی ہے کہ بچے کی جائیداد اور حساب اس کے حوالے کرے۔</p>
<p>ہمیں ایسا کوئی قانون نہیں ملا جو آپ کو اپنے پالے ہوئے صحت مند بالغ کا خرچہ اٹھانے کا پابند کرے۔ البتہ عدالت میں کوئی وعدہ یا ضمانت دی ہو تو اسے دیکھ لیں۔ اگر وہ معذوری یا بیماری کی وجہ سے اکیلا نہیں رہ سکتا تو اس پر دروازہ بند نہ کریں۔ خاندان، ڈاکٹر اور وکیل کے ساتھ مل کر اس کی دیکھ بھال کا بندوبست کریں۔</p>

<h2>کیا بالغ لے پالک کو گھر چھوڑنے کا کہہ سکتے ہیں؟</h2>
<p>گھر آپ کا ہے تو وہ آپ کی اجازت سے رہ رہا ہے۔ آپ اسے تحریری طور پر، مناسب وقت دے کر، الگ رہنے کا کہہ سکتے ہیں۔ وہ نہ مانے تو تالے نہ بدلیں اور زور زبردستی نہ کریں۔ کسی رہنے والے کو ناجائز طور پر زبردستی نکالنے پر فوجداری مقدمہ بن سکتا ہے۔</p>
<p>2025 میں سپریم کورٹ نے ایک باپ اور اس کی بالغ اولاد کے جھگڑے کا فیصلہ کیا (<em>عباس آصف زمان بنام ریاست</em>)۔ اس سے تین باتیں سامنے آتی ہیں:</p>
<ul>
  <li>بالغ اولاد اجازت سے گھر میں رہتی آئی ہو تو عام راستہ دیوانی عدالت ہے، مثلاً قبضے کا دعویٰ یا حکمِ امتناعی، یا پھر گھریلو تشدد کا قانون۔</li>
  <li>مالک باپ یا ماں کو زور یا دھمکی سے گھر سے نکالا یا روکا جائے تو فوجداری کارروائی ہو سکتی ہے۔</li>
  <li>عدالت نے بیٹی کی رہائش کو تحفظ دیا، جب تک کوئی عدالت قانون کے مطابق اور فیصلہ نہ کرے۔ اگر معاملہ ایسی عورت کا ہے جس کے پاس کوئی محفوظ ٹھکانا نہیں تو خاص احتیاط کریں۔</li>
</ul>
<p>یہ سگی اولاد کا مقدمہ تھا۔ بالغ لے پالک کو گھر سے نکالنے پر ہمیں پاکستان کا کوئی شائع شدہ فیصلہ نہیں ملا۔ اس لیے وکیل سے پوچھیں کہ آپ کے علاقے کی عدالت ایسے معاملے میں کیا کرتی ہے۔</p>
<p>کچھ ویب سائٹوں پر اب بھی والدین کے تحفظ کا آرڈیننس 2021 لکھا ملتا ہے، جس کے تحت بالغ اولاد کو والدین کے گھر سے نکالنے کے حکم دیے گئے۔ وہ نومبر 2021 میں ختم ہو چکا ہے۔ اس کی جگہ لائے گئے بل کے قانون بننے کا ہمیں کوئی ریکارڈ نہیں ملا۔</p>

<h2>اگر تشدد، چوری یا نشے کا معاملہ ہو</h2>
<ul>
  <li><strong>فوری خطرہ ہو:</strong> پولیس کو 15 پر کال کریں اور محفوظ جگہ چلے جائیں۔</li>
  <li><strong>چوری اور دھمکی:</strong> گھر میں چوری پر سات سال تک قید ہو سکتی ہے۔ دھمکی پر دو سال تک، اور جان سے مارنے یا شدید زخمی کرنے کی دھمکی پر سات سال تک۔ پولیس کارروائی نہ کرے تو پڑھیں کہ <a href="/blog/police-refuse-fir-pakistan-22-a-22-b">ایف آئی آر درج نہ ہو تو کیا کریں</a> (انگریزی میں)۔</li>
  <li><strong>تحفظ کا حکم:</strong> سندھ (2013) اور اسلام آباد (2026) کے گھریلو تشدد کے قوانین میں گود لینے کا رشتہ بھی شامل ہے۔ عدالت تشدد کرنے والے کو دور رہنے کا حکم دے سکتی ہے۔ اپنے صوبے کے قانون کا وکیل سے پوچھیں۔</li>
  <li><strong>نشہ:</strong> نشے کی لت کا علاج ضروری ہے۔ اینٹی نارکوٹکس فورس کی ہیلپ لائن 1415 ہے، اور اس کے اسلام آباد مرکز کے مطابق وہاں علاج مفت ہے۔</li>
</ul>

<h2>کیا اخبار میں عاق کرنے کا اشتہار کافی ہے؟</h2>
<p>عاق نامہ صرف لوگوں کو بتاتا ہے کہ آپ نے تعلق ختم کر دیا ہے۔ اس سے کوئی گھر سے نہیں نکلتا، نادرا کا ریکارڈ نہیں بدلتا، عدالت کی دی ہوئی ولایت ختم نہیں ہوتی اور آپ کی دستخط کی ہوئی ضمانت بھی منسوخ نہیں ہوتی۔</p>
<ul>
  <li><strong>سگی اولاد</strong> پھر بھی وارث رہتی ہے۔ لاہور ہائی کورٹ نے 2010 میں <em>ایم یعقوب بنام غلام رسول</em> میں یہی قرار دیا۔</li>
  <li><strong>لے پالک</strong> کا آپ کی وراثت میں خود بخود کوئی حصہ ہوتا ہی نہیں، اس لیے اشتہار سے کچھ نہیں بدلتا۔</li>
</ul>
<p>اشتہار سے پہلے اس کے الفاظ وکیل کو دکھائیں۔ اس میں اسے اپنا بیٹا یا بیٹی لکھا ہو تو یہ بعد میں ولدیت کے ثبوت کے طور پر استعمال ہو سکتا ہے۔</p>

<h2>وراثت، تحفہ اور وصیت</h2>
${table("لے پالک کو آپ سے کیا مل سکتا ہے", [
  ["", "اصول", "تعلق خراب ہو جائے تو"],
  ["وراثت", "آپ کی وراثت میں خود بخود حصہ نہیں۔ وہ اپنے حقیقی والدین کا وارث رہتا ہے۔", "ختم کرنے کو کوئی حصہ ہی نہیں"],
  ["وصیت", "مسلمان ایک تہائی تک ترکہ ایسے شخص کے لیے چھوڑ سکتا ہے جو وارث نہ ہو", "وصیت وفات کے بعد ہی نافذ ہوتی ہے۔ اسے بدلنے کا طریقہ وکیل سے پوچھیں۔"],
  ["ہبہ (تحفہ)", "پیشکش، قبولیت اور قبضہ دینے سے مکمل ہو جاتا ہے", "واپس لینا بہت مشکل ہے۔ 2023 کے ایک فیصلے میں سپریم کورٹ نے کہا کہ ہبہ صرف قبضہ دینے سے پہلے منسوخ ہو سکتا ہے۔"],
], 640)}
<p>جو جائیداد اس کے نام ہو چکی، اسے دباؤ ڈال کر واپس لینے کی کوشش نہ کریں۔ پہلے کاغذات وکیل کو دکھائیں۔</p>

<h2>اگر نادرا میں آپ حقیقی والدین کے طور پر درج ہیں</h2>
<p>بہت سے لوگوں نے محبت میں یا سکول کے داخلے کے لیے ایسا کیا، مگر یہ سنجیدہ مسئلہ ہے۔ لاہور ہائی کورٹ نے 2022 میں اور پھر 2025 میں کہا کہ حقیقی والدین کی جگہ پالنے والوں کا نام لکھوانا اسلامی احکام کے خلاف ہے۔ نادرا کو جان بوجھ کر غلط معلومات دینے پر پانچ سال تک قید، ایک لاکھ روپے تک جرمانہ، یا دونوں ہو سکتے ہیں۔ ایسا مقدمہ صرف نادرا کی تحریری شکایت پر شروع ہوتا ہے۔</p>
<p><strong>یہ نہ سمجھیں کہ اندراج آسانی سے بدل جائے گا۔</strong> عدالتوں کے فیصلے ایک جیسے نہیں۔ سندھ ہائی کورٹ کے ایک مقدمے میں رشتہ داروں نے دعویٰ کیا کہ ایک شخص لے پالک ہے اور اسے وراثت نہ ملے۔ وہ ہار گئے۔ عدالت نے کہا کہ ولدیت کو صرف وہی چیلنج کر سکتا ہے جو باپ کے طور پر درج ہے، اور وہ بھی قانون کی حدود میں۔ جو شخص ہمیشہ کسی کو اپنی اولاد کہتا رہا ہو، اسے بعد میں انکار سے روکا جا سکتا ہے۔ یعنی غلط اندراج کا اثر برسوں تک وراثت پر پڑ سکتا ہے۔</p>
<p>ستمبر 2026 کی نادرا پالیسی کے مطابق:</p>
<ul>
  <li>والدین کے کوائف صرف ایک بار درست ہو سکتے ہیں</li>
  <li>پیدائش کا سرٹیفکیٹ ریکارڈ میں ہو تو پہلے وہ درست کرانا ہوگا</li>
  <li>درخواست کارڈ والا خود دیتا ہے، اس لیے بالغ کا شامل ہونا ضروری ہے</li>
  <li>کچھ معاملے تصدیقی بورڈ کے پاس جاتے ہیں</li>
</ul>
<p>لاہور کے 2025 والے مقدمے میں حقیقی ماں نے پہلے عدالت سے ڈگری لی تھی۔ درخواست دینے سے پہلے وکیل سے ملیں، کیونکہ آپ کی لکھی بات بعد کے کسی مقدمے میں سامنے آ سکتی ہے۔</p>

<h2>شریعت کیا کہتی ہے؟</h2>
<p><strong>بچے کی پرورش بہت بڑی نیکی ہے۔</strong> صحیح بخاری (5304) میں ہے کہ نبی کریم ﷺ نے فرمایا کہ وہ اور یتیم کی کفالت کرنے والا جنت میں ایک دوسرے کے قریب ہوں گے۔ بچہ بعد میں جو بھی کرے، آپ کی نیکی ضائع نہیں ہوتی۔</p>
<p><strong>گود لینے سے نسب نہیں بدلتا۔</strong> قرآن کا حکم ہے کہ منہ بولے بیٹوں کو ان کے باپوں کی نسبت سے پکارو (الاحزاب: 5)۔ باپ معلوم نہ ہو تو اسی آیت میں انہیں دینی بھائی کہا گیا ہے۔ ہم نے جن سنی اور شیعہ علما کے جواب دیکھے، وہ متفق ہیں کہ بچے کی اصل ولدیت برقرار رہے گی اور وہ خود بخود وارث نہیں بنے گا۔</p>
<p><strong>اس لیے طلاق جیسا کوئی عمل درکار نہیں۔</strong> جو نسب بنا ہی نہیں، اسے ختم کرنے کے لیے کسی لفظ یا اشتہار کی ضرورت نہیں۔ اصل سوال یہ رہ جاتا ہے کہ جسے آپ نے پالا، اس سے سلوک کیسا ہو۔</p>
<p><strong>محرم کے احکام باقی رہتے ہیں۔</strong> صرف گھر میں پلنے سے کوئی محرم نہیں بنتا۔ پہلے دو سال میں دودھ پلانے سے بن سکتا ہے۔ کتنا دودھ کافی ہے، اس میں اختلاف ہے:</p>
<ul>
  <li>حنفی فقہ میں تھوڑی مقدار بھی کافی ہے۔</li>
  <li>صحیح مسلم (1452) کی ایک حدیث میں پانچ بار کا ذکر ہے، اور بعض علما یہی تعداد ضروری سمجھتے ہیں۔</li>
  <li>شیعہ قارئین کے لیے: آیت اللہ سیستانی کے ہاں ایک پورا دن رات، یا پندرہ بار پیٹ بھر کر پینا، دوسری شرطوں کے ساتھ۔</li>
</ul>
<p>دودھ کے رشتے کا اثر نکاح اور پردے پر ہے، وراثت پر نہیں۔ جہاں یہ رشتہ نہ ہو وہاں بلوغت کے بعد پردہ ہے، اور کسی کی غلطی نہ ہو تب بھی رہائش الگ رکھنے کی ضرورت پڑ سکتی ہے۔</p>

<h3>کیا بالغ لے پالک کو الگ رہنے کا کہنا جائز ہے؟</h3>
<p>خاص اس سوال پر ہمیں کوئی فتویٰ نہیں ملا۔ قریب ترین جواب سگے بیٹوں کے بارے میں ہیں:</p>
<ul>
  <li>جامعہ عثمانیہ پشاور اور مفتی سلمان منصورپوری کے مطابق بالغ بیٹے کو گھر میں رکھنا باپ پر لازم نہیں، اور وہ اسے جانے کا کہہ سکتا ہے۔ جو حنفی عبارت انہوں نے نقل کی ہے، اس میں وہ اولاد مستثنیٰ ہے جو معذوری یا بیماری کی وجہ سے کما نہ سکے۔</li>
  <li>جامعہ بنوری ٹاؤن سے نافرمان بچے کے بارے میں پوچھا گیا تو جواب میں صبر، محبت اور اچھی صحبت کا مشورہ دیا گیا، اور خبردار کیا گیا کہ گھر سے نکالنے پر وہ مزید بگڑ سکتا ہے۔</li>
</ul>
<p>ان جوابات سے لگتا ہے کہ بالغ کو الگ رہنے کا کہنا جائز ہو سکتا ہے، مگر یہ آخری راستہ ہو اور اس میں ظلم نہ ہو۔ یہ ہماری سمجھ ہے، فتویٰ نہیں۔ پوری صورتحال کسی قابلِ اعتماد مفتی کو بتا کر پوچھیں۔</p>

<h3>آپ پر اب بھی کیا لازم ہے؟</h3>
<ul>
  <li>یتیم پر سختی نہ کریں (الضحیٰ: 9)۔</li>
  <li>اس کی جو چیز آپ کے پاس ہے، گواہوں کے سامنے اس کے حوالے کریں (النساء: 6)۔</li>
  <li>اسے لے پالک ہونے کا طعنہ نہ دیں۔ اسے معلوم نہ ہو تو نرمی سے بتائیں۔</li>
  <li>آپ چاہیں تو اب بھی وصیت میں اس کے لیے کچھ چھوڑ سکتے ہیں۔</li>
</ul>

<h2>کیا کریں، قدم بہ قدم</h2>
<ol>
  <li><strong>پہلے سب کو محفوظ کریں۔</strong> تشدد ہو رہا ہو تو پہلے مدد لیں، بات بعد میں کریں۔</li>
  <li><strong>کسی ایسے شخص کو بٹھا کر بات کریں جس کی دونوں عزت کرتے ہوں۔</strong> خاندان کا بزرگ، امام صاحب یا اصل خاندان کا کوئی فرد۔ بات اس کے کام پر کریں، لے پالک ہونے پر نہیں۔</li>
  <li><strong>وجہ ڈھونڈیں۔</strong> نشہ، قرض، بری صحبت، بیماری یا دیر سے پتہ چلنا کہ وہ لے پالک ہے، ان میں سے کچھ بھی ہو سکتا ہے۔ ڈاکٹر یا کونسلر سے ملیں۔</li>
  <li><strong>اصول لکھ لیں۔</strong> ساتھ رہنا ممکن نہ ہو تو الگ ہونے کی تاریخ طے کریں۔ ہو سکے تو کرائے یا نوکری میں مدد کریں۔</li>
  <li><strong>اپنے پیسے محفوظ کریں۔</strong> مشترکہ اکاؤنٹ، ضمانتیں اور مختار نامے دیکھ لیں۔</li>
  <li><strong>کاغذات جمع کریں۔</strong> ولایت کا حکم، پیدائش کا سرٹیفکیٹ، ب فارم، شناختی کارڈ، ہبہ نامہ، پیغامات اور پولیس رپورٹیں۔</li>
  <li><strong>وکیل سے ملیں۔</strong> عاق نامے، نادرا کی درخواست یا مقدمے سے پہلے۔</li>
</ol>

<h2>فیملی وکیل سے رابطہ</h2>
<p><strong>ایڈووکیٹ مصباح اکرم رانا</strong> کا تعلق اسلام آباد سے ہے۔ ان کے کام میں عائلی مقدمات شامل ہیں اور ان کے مضامین اس بلاگ پر بھی شائع ہوتے ہیں۔ رابطے کے لیے ان کا <a href="https://www.linkedin.com/in/misbahakramadvocatehighcourt/" target="_blank" rel="noopener noreferrer">لنکڈ اِن پروفائل</a> دیکھیں۔</p>
<p>آپ کوئی بھی وکیل چن سکتے ہیں۔ <a href="/ur/lawyers-in-islamabad">اسلام آباد کے وکلا</a> یا <a href="/ur/lawyers">وکلا کی ڈائریکٹری</a> دیکھیں، اور فیس دینے سے پہلے وکیل کا بار کونسل کارڈ دیکھ لیں۔</p>

<h2>غیر مسلم خاندان اور بیرونِ ملک گود لینا</h2>
<p>مسلم پرسنل لا وہاں لاگو ہوتا ہے جہاں فریق مسلمان ہوں۔ کراچی کے 2012 کے ایک مقدمے میں، جو رومن کیتھولک بچوں کے بارے میں تھا، جوڑے کو پھر بھی ولایت کا راستہ لینا پڑا، کیونکہ گود لینے کا کوئی عام قانون نہیں۔</p>
<p>پاکستان ان ملکوں کی فہرست میں نہیں جو 1993 کے ہیگ کنونشن برائے گود لینے میں شامل ہیں۔ اگر گود لینے کا حکم کسی غیر ملکی عدالت نے دیا تھا تو ہو سکتا ہے آپ وہاں قانونی والدین ہوں، اور وہ ذمہ داریاں یہاں ختم نہیں ہوتیں۔ دونوں ملکوں میں مشورہ لیں۔ پاکستان میں وکیل کے ساتھ کام کرنے کے لیے ہماری <a href="/ur/overseas">بیرونِ ملک رہنے والوں کی رہنمائی</a> دیکھیں۔</p>

<h2>عام سوالات</h2>
<h3>کیا پاکستان میں گود لینا منسوخ ہو سکتا ہے؟</h3>
<p>عموماً منسوخ کرنے کو کچھ ہوتا ہی نہیں، کیونکہ گود لینے سے قانونی ولدیت نہیں بنتی۔ عدالت کی دی ہوئی ولایت عدالت ختم کر سکتی ہے، اور بچے کے بالغ ہونے پر وہ خود ختم ہو جاتی ہے۔</p>
<h3>کیا لے پالک بچے کو وراثت ملتی ہے؟</h3>
<p>مسلمان گھرانے میں خود بخود نہیں۔ آپ زندگی میں تحفہ دے سکتے ہیں یا ایک تہائی تک وصیت کر سکتے ہیں۔ بچہ اپنے حقیقی والدین کا وارث رہتا ہے۔</p>
<h3>کیا لے پالک بیٹے کو 18 سال کا ہونے پر گھر سے نکال سکتے ہیں؟</h3>
<p>آپ اسے الگ رہنے کا کہہ سکتے ہیں۔ وہ نہ مانے تو دیوانی عدالت جائیں، اور جرم ہو تو پولیس کو بلائیں۔ زبردستی نہ کریں۔</p>
<h3>کیا اخبار میں لے پالک کو عاق کرنا درست ہے؟</h3>
<p>یہ صرف ایک اعلان ہے۔ اس سے ولدیت، وراثت یا نادرا کا ریکارڈ نہیں بدلتا۔</p>
<h3>کیا میں اس کے جرم یا قرض کا ذمہ دار ہوں؟</h3>
<p>بالغ اپنے جرم کا خود ذمہ دار ہے۔ قرض میں دیکھیں کہ آپ نے ضامن یا قرض لینے والے کے طور پر دستخط تو نہیں کیے۔ اشتہار سے آپ کے دستخط منسوخ نہیں ہوتے۔</p>
<h3>کیا تعلق ختم کرنا گناہ ہے؟</h3>
<p>نقصان سے اپنا بچاؤ کرنا اور بات ہے، ظلم یا جھوٹا الزام اور بات۔ جواب حالات پر ہے، اس لیے کسی قابلِ اعتماد مفتی سے پوچھیں۔</p>

<h2>حوالہ جات</h2>
<p><strong>قوانین اور سرکاری ریکارڈ</strong></p>
<ul>
  <li><a href="https://pakistancode.gov.pk/pdffiles/administratord265c726d2d564a9377ed7a8e04708ae.pdf" rel="noopener">گارڈینز اینڈ وارڈز ایکٹ 1890</a>، دفعات 7، 24 اور 39 تا 42</li>
  <li><a href="https://www.federalshariatcourt.gov.pk/research/17-%20%20Majority%20Act.pdf" rel="noopener">میجورٹی ایکٹ 1875، دفعہ 3</a>، وفاقی شرعی عدالت کا تحقیقی مقالہ</li>
  <li><a href="https://www.wipo.int/wipolex/en/text/497181" rel="noopener">تعزیراتِ پاکستان</a>، دفعات 328، 380 اور 506</li>
  <li><a href="https://www.ilo.org/media/43096/download" rel="noopener">پنجاب کا بے سہارا اور نظر انداز بچوں کا ایکٹ 2004</a></li>
  <li><a href="https://www.pas.gov.pk/uploads/acts/Sindh%20Act%20No.XX%20of%202013.pdf" rel="noopener">سندھ گھریلو تشدد ایکٹ 2013</a> اور <a href="https://www.na.gov.pk/uploads/documents/69799f69ae4c4_844.pdf" rel="noopener">گھریلو تشدد ایکٹ 2026، اسلام آباد</a></li>
  <li><a href="https://www.nadra.gov.pk/assests/downloadsPdf/registration-policy-6-0-2-english.pdf" rel="noopener">نادرا رجسٹریشن پالیسی 6.0.2</a>، صفحات 11 اور 13، اور <a href="https://www.nadra.gov.pk/assests/legalDocuments/nadra-ordianance-2000.pdf" rel="noopener">نادرا آرڈیننس 2000</a>، دفعات 30 اور 31</li>
  <li>سینیٹ آف پاکستان: <a href="https://senate.gov.pk/en/ordinance.php" rel="noopener">آرڈیننسوں کی فہرست</a> اور <a href="https://senate.gov.pk/en/gbna.php?catid=186&amp;subcatid=276&amp;leftcatid=279&amp;cattitle=Bil" rel="noopener">بلوں کی فہرست</a>، والدین کے آرڈیننس 2021 اور بل 2022 پر</li>
  <li>مسلم پرسنل لا (شریعت) ایپلیکیشن ایکٹ 1962، دفعہ 2، بحوالہ <a href="https://www.federalshariatcourt.gov.pk/Judgments/Shariat%20Petition%20No.02-I%20of%202014-Najaat%20Welfare%20.pdf" rel="noopener">وفاقی شرعی عدالت، 2021</a></li>
  <li><a href="https://www.hcch.net/en/instruments/conventions/status-table/?cid=69" rel="noopener">ہیگ کنونشن برائے گود لینے کے رکن ممالک</a></li>
</ul>
<p><strong>عدالتی فیصلے</strong></p>
<ul>
  <li><a href="https://sys.lhc.gov.pk/appjudgments/2025LHC151.pdf" rel="noopener">ارم شہزادی بنام ایڈیشنل ڈسٹرکٹ جج، 2025 LHC 151</a>، گود لینے، پیدائش کے ریکارڈ اور وراثت پر</li>
  <li><a href="https://sys.lhc.gov.pk/appjudgments/2022LHC7138.pdf" rel="noopener">شہناز مائی بنام ایڈیشنل ڈسٹرکٹ جج، 2022 LHC 7138</a>، والد کے نام پر</li>
  <li><a href="https://sys.lhc.gov.pk/appjudgments/2025LHC368.pdf" rel="noopener">جنت گل بنام ریاست، 2025 LHC 368</a>، دفعات 328 اور 328-A پر</li>
  <li><a href="https://www.supremecourt.gov.pk/downloads_judgements/crl.p._61_k_2025.pdf" rel="noopener">عباس آصف زمان بنام ریاست، سپریم کورٹ، فوجداری پٹیشن 61-K سال 2025</a></li>
  <li><a href="${SHC}/MTQ3OTMzY2Ztcy1kYzgz" rel="noopener">نجم الحسن بنام رومانہ قمر، سندھ ہائی کورٹ، HCA 166 سال 2019</a>، ولدیت چیلنج کرنے پر</li>
  <li><a href="https://pakistankanoon.com/supreme-court-law-review/sclr-november-2023/2023-sclr-55/" rel="nofollow noopener">سپریم کورٹ، سول اپیل 1551 سال 2017</a>، ہبہ پر</li>
  <li><a href="https://pakera.pk/aaq-nama-inheritance-pakistan/" rel="nofollow noopener">پکیرا، عاق نامے پر</a>، بحوالہ ایم یعقوب بنام غلام رسول۔ اصل فیصلہ ہم نہیں کھول سکے۔</li>
  <li><a href="https://asadakhan.wordpress.com/2020/09/06/principles-and-practice-of-adoption-law-in-pakistan/" rel="nofollow noopener">اسد خان، انگرڈ پریرا بنام ایڈیشنل ڈسٹرکٹ جج، PLD 2012 Karachi 208 پر</a></li>
</ul>
<p><strong>شریعت</strong></p>
<ul>
  <li>قرآن: <a href="https://quran.com/33/4-5" rel="noopener">الاحزاب 4 اور 5</a>، <a href="https://quran.com/93/9" rel="noopener">الضحیٰ 9</a> اور <a href="https://quran.com/4/6" rel="noopener">النساء 6</a></li>
  <li><a href="https://sunnah.com/bukhari:5304" rel="noopener">صحیح بخاری 5304</a>، یتیم کی کفالت پر، <a href="https://sunnah.com/bukhari:2742" rel="noopener">2742</a>، ایک تہائی وصیت پر، اور <a href="https://sunnah.com/muslim:1452a" rel="noopener">صحیح مسلم 1452</a>، دودھ پلانے پر</li>
  <li>جامعہ بنوری ٹاؤن: <a href="https://www.banuri.edu.pk/readquestion/144409100608/29-03-2023" rel="noopener">بچہ گود لینے کے احکام</a> اور <a href="https://www.banuri.edu.pk/readquestion/nafarman-baitay-ko-ghar-say-nikalnay-ka-hukum-144202200777/06-10-2020" rel="noopener">نافرمان بچے کے بارے میں</a></li>
  <li><a href="https://www.darulifta.info/d/usmaniapsh/fatwa/cmk8/baap-ka-bete-ko-ghar-se-nikalna" rel="noopener">جامعہ عثمانیہ پشاور</a> اور <a href="https://www.darulifta.info/question/bX9m/nafrman-by-ko-gr-s-bar-nkalna" rel="noopener">مفتی سلمان منصورپوری</a>، بالغ بیٹے اور باپ کے گھر پر</li>
  <li>حنفی جوابات: <a href="https://fatwaqa.com/en/fatawa/breastfeeding/ruling-on-adopting-a-child" rel="noopener">گود لینا اور پردہ</a> اور <a href="https://islamqa.org/?p=32717" rel="noopener">دودھ کی مقدار</a></li>
  <li>آیت اللہ سیستانی: <a href="https://www.sistani.org/english/qa/01122/" rel="noopener">گود لینا</a>، <a href="https://www.sistani.org/english/qa/15217/" rel="noopener">وراثت</a> اور <a href="https://www.sistani.org/english/book/48/8204/" rel="noopener">دودھ پلانا</a></li>
</ul>
<p><strong>مدد</strong></p>
<ul>
  <li><a href="https://stateofchildren.com/helplines/" rel="nofollow noopener">بچوں کے تحفظ کی ہیلپ لائنیں</a> اور <a href="https://www.app.com.pk/?p=1118576" rel="nofollow noopener">اے پی پی، نشے کے مفت علاج پر</a></li>
</ul>
<p>یہ معلومات 31 دسمبر 2026 کو دیکھی گئیں۔ یہ عام رہنمائی ہے، فتویٰ یا آپ کے مقدمے پر قانونی مشورہ نہیں۔</p>
</div>
`,
  },
];
