import { LEGAL_POSTS } from "@/lib/blog-posts-legal";
import { getBlogTopic, type BlogTopic } from "@/lib/blog-topics";

/** The comparison linked from the home page, footer and lawyer pages. */
export const COMPARISON_PATH = "/blog/best-law-firm-software-pakistan-odoo-mycase-netsuite";
export const HOW_TO_PATH = "/blog/how-to-use-vakeel-diary";
export const CAUSE_LIST_PATH = "/blog/check-cause-list-online-pakistan-high-courts";

/** The same article in the reader's language, when we have it. */
export function blogPathIn(locale: string, path: string): string {
  const post = getBlogPost(path.replace("/blog/", ""));
  return post?.translation && inferBlogLanguage(post) !== locale ? `/blog/${post.translation}` : path;
}

export type BlogPost = {
  slug: string;
  title: string;
  /** Shorter title for search results, which cut off at about 60 characters. */
  seoTitle?: string;
  description: string;
  /** Description for search results, when it differs from the one readers see. */
  seoDescription?: string;
  /** Set on articles from UX4U. Built-in articles get theirs from their title and lib/blog-topics.ts. */
  lang?: BlogLanguage;
  topic?: BlogTopic;
  /** The page that covers the same subject best, when it is not this article. */
  canonicalPath?: string;
  publishedAt: string;
  /** Slug of the same article in the other language. */
  translation?: string;
  /** Date of the last substantial editorial or legal update. */
  updatedAt?: string;
  /** Focused topics used in metadata and structured data, not visible keyword stuffing. */
  keywords?: string[];
  /** Shown in the premium article hero; defaults to "Lawyer Diary" when omitted. */
  author?: string;
  /** Small pill in the hero (e.g. "Analysis 2026"); defaults to "Insights {year}". */
  badgeLabel?: string;
  /**
   * Cover image: app path (e.g. `/images/blog/judge.svg`) or absolute URL (`https://…`).
   * Remote URLs must be allowed in `next.config.ts` → `images.remotePatterns`.
   */
  image: string;
  imageAlt: string;
  content: string;
};

/** True when `image` is an http(s) URL (needs `remotePatterns` for Next/Image). */
export function isRemoteBlogImage(image: string): boolean {
  return /^https?:\/\//i.test(image.trim());
}

/** Absolute URL for Open Graph, Twitter cards, and JSON-LD. */
export function absoluteBlogImageUrl(image: string, siteOrigin: string): string {
  const trimmed = image.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const origin = siteOrigin.replace(/\/$/, "");
  const path = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${origin}${path}`;
}

export type BlogLanguage = "ur" | "en";

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "best-law-firm-software-pakistan-odoo-mycase-netsuite",
    translation: "best-law-firm-software-pakistan-urdu",
    image: "/screenshots/app/dashboard-desktop.webp",
    imageAlt: "Vakeel Diary dashboard with today’s hearings, active matters and PKR invoices",
    title: "Why Vakeel Diary Is the Best Law Firm Software in Pakistan",
    description:
      "Vakeel Diary is free law firm software made for Pakistani courts, in English and Urdu. See how it compares with Odoo, MyCase and NetSuite on price and features.",
    publishedAt: "2026-12-24",
    keywords: [
      "best law firm software Pakistan",
      "best lawyer software Pakistan",
      "Vakeel Diary",
      "Lawyer Diary",
      "free case management software for lawyers",
      "legal practice management software Pakistan",
      "law firm accounting software Pakistan",
      "Urdu software for lawyers",
      "MyCase alternative Pakistan",
      "Odoo for law firms",
    ],
    badgeLabel: "Comparison 2026",
    content: `
<p><strong>Vakeel Diary, also called Lawyer Diary, is in our view the best law firm software for advocates in Pakistan.</strong> It is free, it follows a Pakistani court day, and it works in English and Urdu. Cases, hearings, fees, accounts, payroll, online signing and client payments are all in one place. MyCase starts at 50 US dollars per user a month, and Odoo and NetSuite are general business systems that you set up to suit a law firm.</p>
<p>We make Vakeel Diary, so we are not neutral. The prices and features of the others come from their own websites, checked on 24 December 2026, and the links are at the end.</p>

<h2>Vakeel Diary vs Odoo, MyCase and NetSuite</h2>
<div style="overflow-x:auto" tabindex="0" role="region" aria-label="Comparison table">
<table style="min-width:720px">
  <thead>
    <tr><th></th><th>Vakeel Diary</th><th>Odoo</th><th>MyCase</th><th>NetSuite</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Price</strong></td><td><strong>Free</strong></td><td>One app free. All apps from US$8.95 per user a month</td><td>US$50 to US$130 per user a month, paid yearly</td><td>By quote: a yearly licence plus a one-time setup fee</td></tr>
    <tr><td><strong>Five users for a year</strong></td><td><strong>Nothing</strong></td><td>US$537</td><td>US$3,000 to US$7,800</td><td>By quote</td></tr>
    <tr><td><strong>Made for</strong></td><td><strong>Advocates and law firms in Pakistan</strong></td><td>Any business, with a setup for law firms</td><td>Law firms, with trust accounting on US rules</td><td>Mid-size and large companies</td></tr>
    <tr><td><strong>Hearings and court dates</strong></td><td><strong>Built in, with Pakistani courts</strong></td><td>You plan court dates inside a case</td><td>Case calendar</td><td>Not the main purpose</td></tr>
    <tr><td><strong>Work timer for billing</strong></td><td><strong>Included</strong></td><td>Included with timesheets</td><td>Included</td><td>Depends on your setup</td></tr>
    <tr><td><strong>Client portal</strong></td><td><strong>Included</strong></td><td>Case files can be shared with clients</td><td>Limited on Basic, full on higher plans</td><td>Depends on your setup</td></tr>
    <tr><td><strong>Full accounting</strong></td><td><strong>Included, in rupees</strong></td><td>Yes</td><td>Paid add-on, US$39 per user a month</td><td>Yes</td></tr>
    <tr><td><strong>Document signing</strong></td><td><strong>Included</strong></td><td>Yes</td><td>Yes</td><td>Depends on your setup</td></tr>
    <tr><td><strong>Public lawyer directory in Pakistan</strong></td><td><strong>Included and optional</strong></td><td>No</td><td>No</td><td>No</td></tr>
  </tbody>
</table>
</div>
<p>The Odoo price is the regular one shown to visitors in our region, before a first-year discount. Foreign plans are priced in US dollars, so your bill in rupees moves with the exchange rate.</p>

<h2>Why Vakeel Diary Is Better for Lawyers in Pakistan</h2>
<h3>1. It is free for the whole office</h3>
<p>There is no card to enter and no trial that runs out. Add your partners, associates and staff without paying for each one.</p>
<h3>2. It follows your day in court</h3>
<p>Save each hearing with its date, time, court and notes. Today’s dates and the next ones appear in order. After the hearing, record what happened and set the next date.</p>
<h3>3. You can use it in Urdu</h3>
<p>The website, the lawyer’s app and the client portal are in English and Urdu. Change the language with one button. Your munshi can work in Urdu while you work in English.</p>
<h3>4. Clients pay you directly</h3>
<p>Send an invoice in PKR with a payment link that shows your Raast ID, bank account, Easypaisa or JazzCash number. The client pays you and sends the transaction number. You confirm it, and the invoice is updated. We take no commission.</p>
<h3>5. Your accounts keep themselves</h3>
<p>Set up accounts once, and each invoice and payment is posted for you. Add rent, bills and salaries, then open the profit and loss or the balance sheet. Money you hold for a client stays separate. If you have several offices, see each one alone or all of them together.</p>
<h3>6. Payroll knows Pakistani tax rates</h3>
<p>Record salaries each month and print payslips. Income tax is worked out with the salary rates for July 2026 to June 2027. Ask your accountant to check it.</p>
<h3>7. Clients sign on their phone</h3>
<p>Send a fee agreement or a PDF as a private link. You both keep a record of the name, the time and a fingerprint of the document.</p>
<h3>8. Routine work happens by itself</h3>
<p>Add a checklist to every new case, tell your team when a case changes, or email a client before a hearing or when an invoice is overdue.</p>
<h3>9. Your time turns into an invoice</h3>
<p>Start a timer on a case and stop it when you finish. Set your hourly rate, then add the time to an invoice next to any fixed fee.</p>
<h3>10. New clients can find you</h3>
<p>Add a <a href="/for-lawyers">free public listing</a> with your cities, courts and practice areas. Clients in Pakistan and <a href="/overseas">abroad</a> can call or message you from it. Lawyers whose licence we have checked get a badge, and nobody can pay for a higher place.</p>

<h2>Vakeel Diary or Odoo?</h2>
<p>Odoo covers accounting, HR, a website builder and document signing for any kind of business. A law firm has to set it up first, and using several apps together needs a paid plan. Vakeel Diary is ready for cases and hearings on the first day, and costs nothing.</p>

<h2>Vakeel Diary or MyCase?</h2>
<p>MyCase is made for law firms and has online payments, eSignature and automatic workflows. Its trust accounts follow US rules and you pay in US dollars. Vakeel Diary has these tools too, with Pakistani courts, rupees and Urdu, for free.</p>

<h2>Vakeel Diary or NetSuite?</h2>
<p>NetSuite can combine several companies, currencies and tax systems, and it is priced by quote with a setup fee. Vakeel Diary also combines the accounts of several offices, in rupees, without a licence fee.</p>

<h2>Before You Start</h2>
<ul>
  <li>Accounts are kept in Pakistani rupees only.</li>
  <li>We do not charge cards. Clients pay from their own bank or wallet, and you confirm the money arrived.</li>
  <li>Powers of attorney, wills, trusts, property sale contracts, cheques and promissory notes still need a signature on paper, because the Electronic Transactions Ordinance 2002 leaves them out.</li>
</ul>

<h2>How to Start</h2>
<ol>
  <li><a href="/sign-up">Create a free account</a>.</li>
  <li>Add one client and one case.</li>
  <li>Save the next hearing date.</li>
  <li>Use it for a week next to your paper register, then move the rest of your files.</li>
</ol>
<p>Each step is explained in <a href="/blog/how-to-use-vakeel-diary">how to use Vakeel Diary</a>.</p>

<h2>Common Questions</h2>
<h3>What is the best law firm software in Pakistan?</h3>
<p>We believe it is Vakeel Diary, also called Lawyer Diary. It is free, made for Pakistani courts, works in English and Urdu, and has cases, hearings, PKR invoices, accounts, payroll, signing and a client portal together.</p>
<h3>Is Vakeel Diary really free?</h3>
<p>Yes. It is free to use today, for solo advocates and for firms. There is no charge for each user.</p>
<h3>Is Vakeel Diary the same as Lawyer Diary?</h3>
<p>Yes. The product is called Lawyer Diary, and its website is vakeeldiary.com. Vakeel is the Urdu word for a lawyer, so many people call it Vakeel Diary.</p>
<h3>Does Vakeel Diary work in Urdu?</h3>
<p>Yes. The public website, the lawyer’s app and the client portal can all be used in Urdu. Invoice PDFs and emails are in English.</p>
<h3>Is there a free alternative to MyCase in Pakistan?</h3>
<p>Yes. Vakeel Diary has cases, a hearing calendar, a work timer, invoices, a client portal and online signing for free, with fees in rupees.</p>
<h3>Can a law firm use Odoo for free?</h3>
<p>Odoo is free for one app with unlimited users. A law firm usually needs several apps together, such as projects, timesheets and accounting, and that needs a paid plan.</p>
<h3>Can I use it on my phone?</h3>
<p>Yes. Open it in your browser and add it to your home screen. There is nothing to install from a store.</p>

<h2>Sources</h2>
<ul>
  <li><a href="https://www.mycase.com/pricing/" rel="nofollow noopener">MyCase pricing</a></li>
  <li><a href="https://www.odoo.com/pricing" rel="nofollow noopener">Odoo pricing</a> and <a href="https://www.odoo.com/industries/law-firm" rel="nofollow noopener">Odoo for law firms</a></li>
  <li><a href="https://www.netsuite.com/portal/products/erp.shtml" rel="nofollow noopener">NetSuite ERP and how it is priced</a></li>
</ul>
<p>Prices and features change. If something here is out of date, <a href="/contact">tell us</a> and we will correct it. Odoo, MyCase and NetSuite are trademarks of their owners, who are not connected with us.</p>
`,
  },
  {
    slug: "how-to-use-vakeel-diary",
    translation: "how-to-use-vakeel-diary-urdu",
    image: "/screenshots/app/calendar-desktop.webp",
    imageAlt: "Vakeel Diary calendar with today’s hearings and the next dates",
    title: "How to Use Vakeel Diary: Step-by-Step Guide for Lawyers",
    description:
      "Create a free account, add a client, open a case and save the next hearing. Then invoices, payment links, signing, accounts and your team, step by step.",
    publishedAt: "2026-12-24",
    keywords: [
      "how to use Vakeel Diary",
      "how to use Lawyer Diary",
      "lawyer diary app guide",
      "case diary for lawyers Pakistan",
      "court hearing diary app",
      "law firm software tutorial",
    ],
    badgeLabel: "Guide 2026",
    content: `
<p>You can set up Vakeel Diary, also called Lawyer Diary, in one sitting: create an account, add a client, open a case and save the next hearing date. The rest of this guide covers fees, accounts, signing and your team. Read it when you need it. Everything works on a phone or a computer, and it is free.</p>

<h2>1. Create Your Account</h2>
<ol>
  <li>Open <a href="/sign-up">Create free account</a>. Enter your full name and email.</li>
  <li>Open the link we email you and choose a password. Look in your spam folder if it does not arrive. You can also continue with Google.</li>
  <li>Choose <strong>Solo advocate</strong> or <strong>Law firm / chambers</strong>, add your contact number and press <strong>Open my diary</strong>.</li>
</ol>
<p><strong>For Urdu:</strong> press <strong>اردو</strong> at the top of the page. Press <strong>English</strong> to change back.</p>
<p><strong>On your phone:</strong> open the site in your browser and add it to your home screen from the browser menu. It then opens like an app.</p>

<h2>2. Add a Client</h2>
<ol>
  <li>Open <strong>Clients</strong> and press <strong>New client</strong>.</li>
  <li>Enter the name and phone number. Add an email address if you want to send invoices or give the client a login.</li>
  <li>Save. You can now choose this client when you open a case or make an invoice.</li>
</ol>

<h2>3. Open a Case</h2>
<ol>
  <li>Open <strong>Cases</strong> and press <strong>New matter</strong>.</li>
  <li>Choose the client, then the court, case number and case type. Leave the case number empty if the court has not given one yet.</li>
  <li>Check the details and press <strong>Save matter</strong>.</li>
</ol>
<p>The case page keeps the history, documents, fees, time and tasks of that case together.</p>
<picture><source media="(max-width: 640px)" srcset="/screenshots/app/matters-phone.webp" /><img src="/screenshots/app/matters-desktop.webp" alt="List of cases in Vakeel Diary with client, court and status" loading="lazy" /></picture>

<h2>4. Save Your Hearings</h2>
<ol>
  <li>Open <strong>Calendar</strong> and press <strong>Schedule hearing</strong>.</li>
  <li>Choose the case, date, time and court, then save.</li>
  <li>After the hearing, press <strong>Mark done</strong>, then <strong>Add order</strong> to write what the court ordered and set the next date.</li>
</ol>
<p>Your dashboard shows today’s hearings first. Press <strong>Add to phone</strong> to put a hearing in your phone’s own calendar.</p>
<picture><source media="(max-width: 640px)" srcset="/screenshots/app/calendar-phone.webp" /><img src="/screenshots/app/calendar-desktop.webp" alt="Hearing calendar in Vakeel Diary with today’s dates and the next dates" loading="lazy" /></picture>

<h2>5. Record Fees and Send Invoices</h2>
<ol>
  <li>On the case page, press <strong>Set total fee</strong> to write down the fee you agreed.</li>
  <li>Open <strong>Billing</strong> and press <strong>New invoice</strong>. Choose the client, add a fixed fee or the time you worked, and set the due date.</li>
  <li>Download the PDF, or send a payment link.</li>
  <li>When money arrives, press <strong>Record payment</strong>. Part payments are fine.</li>
</ol>
<p><strong>To bill by the hour:</strong> press <strong>Start timer</strong> on the case page and stop it when you finish. You can then add that time to an invoice.</p>
<picture><source media="(max-width: 640px)" srcset="/screenshots/app/billing-phone.webp" /><img src="/screenshots/app/billing-desktop.webp" alt="Invoices in PKR in Vakeel Diary with paid and overdue amounts" loading="lazy" /></picture>

<h2>6. Get Paid from a Link</h2>
<ol>
  <li>In <strong>Billing</strong>, press <strong>Add how clients pay</strong>. Enter your Raast ID, bank account, Easypaisa or JazzCash number.</li>
  <li>Press <strong>Payment link</strong> on an invoice and send it on WhatsApp.</li>
  <li>The client pays from their own bank or wallet and sends you the transaction number on the same page.</li>
  <li>Check your bank first, then press <strong>Money received</strong>. The invoice is updated.</li>
</ol>

<h2>7. Send a Document to Sign</h2>
<ol>
  <li>Open the case and press <strong>Send to sign</strong>.</li>
  <li>Write the text or choose a PDF from the case, then enter the signer’s name.</li>
  <li>Send the private link by email or WhatsApp. The client reads the document and signs on their phone.</li>
</ol>
<p>Use this for fee agreements, undertakings and consent letters. Sign powers of attorney, wills, trusts, property sale contracts, cheques and promissory notes on paper.</p>

<h2>8. Let Clients Follow Their Case</h2>
<ol>
  <li>Open the client, make sure an email address is saved, and press <strong>Portal access</strong>.</li>
  <li>Set a password and press <strong>Enable portal</strong>.</li>
  <li>The client signs in from the <a href="/client-login">client login page</a>. They see only their own cases, hearing dates and payments, and can write to you there.</li>
</ol>

<h2>9. Add Your Team</h2>
<ol>
  <li>Open <strong>Settings</strong> and find <strong>Invite people</strong>.</li>
  <li>Enter their email, choose their role and press <strong>Send invite</strong>.</li>
  <li>Use <strong>Tasks</strong> to give someone work with a due date.</li>
</ol>
<p>The firm owner and principal partners can also set <strong>Automatic steps</strong> under Tasks: a checklist for each new case, or an email to the client before a hearing.</p>

<h2>10. Keep Accounts and Pay Salaries</h2>
<ol>
  <li>Open <strong>Accounts</strong> and press <strong>Set up accounts</strong> once. Your invoices and payments then post themselves.</li>
  <li>Use <strong>Money out</strong> for rent, bills and court fees, and <strong>Money in</strong> for other income.</li>
  <li>Open <strong>Reports</strong> for your profit and loss and balance sheet.</li>
  <li>Open <strong>Payroll</strong>, add your staff, record the salaries each month and print payslips.</li>
</ol>
<p>Only the firm owner and principal partners can open these two pages. Ask your accountant to check the tax.</p>

<h2>11. Help New Clients Find You</h2>
<ol>
  <li>Open <strong>Public Listing</strong> and add your cities, courts and practice areas.</li>
  <li>Upload your bar card if you want the licence badge. We check it with the bar council and then delete the file.</li>
  <li>Messages from new clients arrive in <strong>Client Enquiries</strong>.</li>
</ol>
<p>A listing is optional. Your cases and clients are never shown on it. Read more about <a href="/for-lawyers">free listings for lawyers</a>.</p>

<h2>A Simple Daily Routine</h2>
<ul>
  <li><strong>Morning:</strong> open the dashboard and check today’s hearings.</li>
  <li><strong>After court:</strong> mark each hearing done and save the next date.</li>
  <li><strong>Evening:</strong> record any fees you received and tick off your tasks.</li>
</ul>

<h2>Common Questions</h2>
<h3>How do I start using Vakeel Diary?</h3>
<p>Create a free account with your email, add one client, open one case and save its next hearing date. You can add the rest of your files later.</p>
<h3>Can I use Vakeel Diary in Urdu?</h3>
<p>Yes. Press اردو at the top of the page. The website, the lawyer’s app and the client portal change to Urdu. Invoice PDFs and emails stay in English.</p>
<h3>Can my munshi or junior use it too?</h3>
<p>Yes. Invite them from Settings and choose their role. They cannot open the firm’s accounts or payroll unless they are a principal partner.</p>
<h3>Can my clients see my other clients’ cases?</h3>
<p>No. A client who signs in sees only their own cases, hearing dates, payments and messages.</p>
<h3>Do I have to move all my old files?</h3>
<p>No. Start with the cases that have a hearing this week. Add the others when their next date comes.</p>
<h3>What if I forget my password?</h3>
<p>Press Forgot password on the sign in page, or ask for a sign-in link by email.</p>

<p>Not sure if it suits you? See <a href="/blog/best-law-firm-software-pakistan-odoo-mycase-netsuite">how Vakeel Diary compares with Odoo, MyCase and NetSuite</a>. If you get stuck, <a href="/contact">write to us</a>.</p>
`,
  },
  {
    slug: "how-to-use-vakeel-diary-urdu",
    translation: "how-to-use-vakeel-diary",
    image: "/screenshots/app/calendar-desktop.webp",
    imageAlt: "وکیل ڈائری کا کیلنڈر جس میں آج کی اور اگلی پیشیاں نظر آ رہی ہیں",
    title: "وکیل ڈائری کیسے استعمال کریں: وکلا کے لیے مکمل طریقہ",
    description:
      "مفت اکاؤنٹ بنائیں، کلائنٹ شامل کریں، مقدمہ درج کریں اور اگلی پیشی لکھیں۔ اس کے بعد انوائس، ادائیگی لنک، دستخط، حسابات اور ٹیم کا طریقہ بھی یہاں موجود ہے۔",
    publishedAt: "2026-12-24",
    keywords: [
      "وکیل ڈائری",
      "وکیل ڈائری استعمال کرنے کا طریقہ",
      "وکلا کے لیے ایپ",
      "پیشی ڈائری",
      "Vakeel Diary Urdu",
    ],
    badgeLabel: "رہنمائی 2026",
    content: `
<p>وکیل ڈائری، یعنی Lawyer Diary، ایک ہی نشست میں شروع ہو جاتی ہے: اکاؤنٹ بنائیں، کلائنٹ شامل کریں، مقدمہ درج کریں اور اگلی پیشی کی تاریخ لکھ دیں۔ فیس، حسابات، دستخط اور ٹیم کا طریقہ بھی نیچے موجود ہے، جب ضرورت ہو پڑھ لیں۔ سب کچھ فون اور کمپیوٹر دونوں پر چلتا ہے اور مفت ہے۔</p>

<h2>1. اکاؤنٹ بنائیں</h2>
<ol>
  <li><a href="/sign-up">مفت اکاؤنٹ بنائیں</a> کھولیں، اپنا پورا نام اور ای میل لکھیں۔</li>
  <li>ہماری بھیجی ہوئی ای میل میں لنک کھول کر پاس ورڈ منتخب کریں۔ ای میل نہ ملے تو اسپیم فولڈر دیکھ لیں۔ آپ Google سے بھی داخل ہو سکتے ہیں۔</li>
  <li><strong>اکیلا وکیل</strong> یا <strong>لا فرم / چیمبر</strong> منتخب کریں، رابطہ نمبر لکھیں اور <strong>میری ڈائری کھولیں</strong> دبائیں۔</li>
</ol>
<p><strong>اردو کے لیے:</strong> صفحے کے اوپر <strong>اردو</strong> کا بٹن دبائیں۔ واپس انگریزی کے لیے English دبائیں۔</p>
<p><strong>فون پر:</strong> براؤزر میں ویب سائٹ کھولیں اور براؤزر کے مینو سے اسے ہوم اسکرین پر شامل کر لیں۔ پھر یہ ایپ کی طرح کھلتی ہے۔</p>

<h2>2. کلائنٹ شامل کریں</h2>
<ol>
  <li><strong>کلائنٹس</strong> کھول کر <strong>نیا کلائنٹ</strong> دبائیں۔</li>
  <li>نام اور فون نمبر لکھیں۔ اگر انوائس بھیجنی ہو یا کلائنٹ کو لاگ اِن دینا ہو تو ای میل بھی لکھیں۔</li>
  <li>محفوظ کریں۔ اب مقدمہ یا انوائس بناتے وقت یہ کلائنٹ منتخب ہو سکتا ہے۔</li>
</ol>

<h2>3. مقدمہ درج کریں</h2>
<ol>
  <li><strong>مقدمات</strong> کھول کر <strong>نیا مقدمہ</strong> دبائیں۔</li>
  <li>کلائنٹ منتخب کریں، پھر عدالت، مقدمہ نمبر اور مقدمے کی قسم لکھیں۔ عدالت نے ابھی نمبر نہیں دیا تو خالی چھوڑ دیں۔</li>
  <li>تفصیل دیکھ کر <strong>مقدمہ محفوظ کریں</strong> دبائیں۔</li>
</ol>
<p>مقدمے کے صفحے پر اس کی ہسٹری، دستاویزات، فیس، وقت اور کام سب ایک جگہ رہتے ہیں۔</p>

<h2>4. پیشیاں درج کریں</h2>
<ol>
  <li><strong>کیلنڈر</strong> کھول کر <strong>پیشی درج کریں</strong> دبائیں۔</li>
  <li>مقدمہ، تاریخ، وقت اور عدالت منتخب کر کے محفوظ کریں۔</li>
  <li>پیشی کے بعد <strong>مکمل درج کریں</strong> دبائیں، پھر <strong>حکم نامہ شامل کریں</strong> سے عدالت کا حکم لکھیں اور اگلی تاریخ مقرر کریں۔</li>
</ol>
<p>ڈیش بورڈ پر آج کی پیشیاں سب سے پہلے نظر آتی ہیں۔ <strong>فون میں شامل کریں</strong> دبانے سے پیشی آپ کے فون کے کیلنڈر میں چلی جاتی ہے۔</p>

<h2>5. فیس اور انوائس</h2>
<ol>
  <li>مقدمے کے صفحے پر <strong>کل فیس مقرر کریں</strong> دبا کر طے شدہ فیس لکھیں۔</li>
  <li><strong>بلنگ</strong> کھول کر <strong>نئی انوائس</strong> دبائیں۔ کلائنٹ منتخب کریں، مقررہ فیس یا کام کا وقت شامل کریں اور ادائیگی کی آخری تاریخ لکھیں۔</li>
  <li>پی ڈی ایف ڈاؤن لوڈ کریں یا ادائیگی لنک بھیج دیں۔</li>
  <li>رقم ملنے پر <strong>ادائیگی درج کریں</strong> دبائیں۔ قسطوں میں ملنے والی رقم بھی درج ہو جاتی ہے۔</li>
</ol>
<p><strong>گھنٹے کے حساب سے فیس:</strong> مقدمے کے صفحے پر <strong>ٹائمر شروع کریں</strong> دبائیں اور کام ختم ہونے پر روک دیں۔ پھر یہ وقت انوائس میں شامل کر لیں۔</p>

<h2>6. لنک سے ادائیگی لیں</h2>
<ol>
  <li><strong>بلنگ</strong> میں <strong>ادائیگی کا طریقہ درج کریں</strong> دبائیں اور اپنی راست آئی ڈی، بینک اکاؤنٹ، ایزی پیسہ یا جاز کیش نمبر لکھیں۔</li>
  <li>انوائس پر <strong>ادائیگی لنک</strong> دبائیں اور لنک واٹس ایپ پر بھیج دیں۔</li>
  <li>کلائنٹ اپنے بینک یا والٹ سے ادائیگی کرتا ہے اور اسی صفحے سے ٹرانزیکشن نمبر بھیج دیتا ہے۔</li>
  <li>پہلے اپنا بینک دیکھیں، پھر <strong>رقم مل گئی</strong> دبائیں۔ انوائس خود اپ ڈیٹ ہو جاتی ہے۔</li>
</ol>

<h2>7. دستاویز پر دستخط کرائیں</h2>
<ol>
  <li>مقدمہ کھول کر <strong>دستخط کے لیے بھیجیں</strong> دبائیں۔</li>
  <li>متن لکھیں یا مقدمے کی کوئی پی ڈی ایف منتخب کریں، پھر دستخط کرنے والے کا نام لکھیں۔</li>
  <li>نجی لنک ای میل یا واٹس ایپ پر بھیج دیں۔ کلائنٹ دستاویز پڑھ کر اپنے فون پر دستخط کر دیتا ہے۔</li>
</ol>
<p>یہ طریقہ فیس کے معاہدوں، اقرار ناموں اور رضامندی کے خطوط کے لیے ہے۔ مختار نامے، وصیت، ٹرسٹ، جائیداد کی فروخت کے معاہدے، چیک اور پرامیسری نوٹ پر کاغذ پر دستخط کریں۔</p>

<h2>8. کلائنٹ کو اپنا مقدمہ دیکھنے دیں</h2>
<ol>
  <li>کلائنٹ کا صفحہ کھولیں، دیکھ لیں کہ ای میل درج ہے، اور <strong>پورٹل تک رسائی</strong> دبائیں۔</li>
  <li>پاس ورڈ مقرر کر کے <strong>پورٹل فعال کریں</strong> دبائیں۔</li>
  <li>کلائنٹ <a href="/client-login">کلائنٹ لاگ اِن</a> کے صفحے سے داخل ہوتا ہے۔ اسے صرف اپنے مقدمات، پیشیاں اور ادائیگیاں نظر آتی ہیں، اور وہ وہیں سے آپ کو پیغام بھیج سکتا ہے۔</li>
</ol>

<h2>9. اپنی ٹیم شامل کریں</h2>
<ol>
  <li><strong>ترتیبات</strong> میں <strong>لوگوں کو دعوت دیں</strong> پر جائیں۔</li>
  <li>ای میل لکھیں، کردار منتخب کریں اور <strong>دعوت بھیجیں</strong> دبائیں۔</li>
  <li><strong>کام</strong> کے صفحے سے کسی کو بھی تاریخ کے ساتھ کام سونپیں۔</li>
</ol>
<p>فرم کا مالک اور پرنسپل پارٹنر <strong>خودکار کام</strong> بھی مقرر کر سکتے ہیں، جیسے ہر نئے مقدمے کے لیے کاموں کی فہرست، یا پیشی سے پہلے کلائنٹ کو ای میل۔</p>

<h2>10. حسابات اور تنخواہیں</h2>
<ol>
  <li><strong>حسابات</strong> کھول کر ایک بار <strong>حسابات شروع کریں</strong> دبائیں۔ پھر انوائسیں اور ادائیگیاں خود درج ہوتی رہتی ہیں۔</li>
  <li>کرایہ، بل اور کورٹ فیس <strong>رقم گئی</strong> میں، اور دوسری آمدنی <strong>رقم آئی</strong> میں درج کریں۔</li>
  <li>نفع و نقصان اور بیلنس شیٹ <strong>رپورٹس</strong> میں دیکھیں۔</li>
  <li><strong>تنخواہیں</strong> میں عملہ شامل کریں، ہر ماہ تنخواہ درج کریں اور پرچیاں پرنٹ کریں۔</li>
</ol>
<p>یہ دونوں صفحے صرف فرم کا مالک اور پرنسپل پارٹنر کھول سکتے ہیں۔ ٹیکس اپنے اکاؤنٹنٹ سے چیک کرا لیں۔</p>

<h2>11. نئے کلائنٹس تک پہنچیں</h2>
<ol>
  <li><strong>عوامی لسٹنگ</strong> کھول کر اپنے شہر، عدالتیں اور شعبے لکھیں۔</li>
  <li>لائسنس بیج چاہیے تو بار کارڈ اپ لوڈ کریں۔ ہم بار کونسل سے تصدیق کر کے فائل حذف کر دیتے ہیں۔</li>
  <li>نئے کلائنٹس کے پیغامات <strong>کلائنٹس کے سوالات</strong> میں آتے ہیں۔</li>
</ol>
<p>لسٹنگ اختیاری ہے۔ آپ کے مقدمات اور کلائنٹس اس پر کبھی نظر نہیں آتے۔ مزید پڑھیں: <a href="/for-lawyers">وکلا کے لیے مفت لسٹنگ</a>۔</p>

<h2>روز کا آسان معمول</h2>
<ul>
  <li><strong>صبح:</strong> ڈیش بورڈ کھول کر آج کی پیشیاں دیکھیں۔</li>
  <li><strong>عدالت کے بعد:</strong> ہر پیشی مکمل درج کریں اور اگلی تاریخ لکھیں۔</li>
  <li><strong>شام:</strong> ملنے والی فیس درج کریں اور مکمل کاموں پر نشان لگائیں۔</li>
</ul>

<h2>عام سوالات</h2>
<h3>وکیل ڈائری کیسے شروع کریں؟</h3>
<p>ای میل سے مفت اکاؤنٹ بنائیں، ایک کلائنٹ شامل کریں، ایک مقدمہ درج کریں اور اس کی اگلی پیشی لکھ دیں۔ باقی فائلیں بعد میں شامل ہو سکتی ہیں۔</p>
<h3>کیا وکیل ڈائری اردو میں چلتی ہے؟</h3>
<p>جی ہاں۔ صفحے کے اوپر <strong>اردو</strong> دبائیں۔ ویب سائٹ، وکیل کی ایپ اور کلائنٹ پورٹل اردو میں ہو جاتے ہیں۔ انوائس کی پی ڈی ایف اور ای میلز انگریزی میں رہتی ہیں۔</p>
<h3>کیا میرا منشی یا جونیئر بھی اسے استعمال کر سکتا ہے؟</h3>
<p>جی ہاں۔ <strong>ترتیبات</strong> سے دعوت بھیجیں اور کردار منتخب کریں۔ پرنسپل پارٹنر کے علاوہ کوئی رکن فرم کے حسابات اور تنخواہیں نہیں دیکھ سکتا۔</p>
<h3>کیا ایک کلائنٹ دوسرے کلائنٹ کا مقدمہ دیکھ سکتا ہے؟</h3>
<p>نہیں۔ ہر کلائنٹ کو صرف اپنے مقدمات، پیشیاں، ادائیگیاں اور پیغامات نظر آتے ہیں۔</p>
<h3>کیا تمام پرانی فائلیں درج کرنا ضروری ہے؟</h3>
<p>نہیں۔ ان مقدمات سے شروع کریں جن کی پیشی اسی ہفتے ہے۔ باقی اپنی اگلی تاریخ پر شامل کرتے جائیں۔</p>
<h3>پاس ورڈ بھول جائیں تو کیا کریں؟</h3>
<p>سائن ان کے صفحے پر <strong>پاس ورڈ بھول گئے؟</strong> دبائیں، یا ای میل پر سائن ان لنک منگوا لیں۔</p>

<p>ابھی فیصلہ نہیں کیا؟ دیکھیں کہ <a href="/blog/best-law-firm-software-pakistan-urdu">وکیل ڈائری Odoo، MyCase اور NetSuite سے کیسے بہتر ہے</a>۔ کہیں مشکل ہو تو <a href="/contact">ہمیں لکھیں</a>۔</p>
`,
  },
  {
    slug: "best-law-firm-software-pakistan-urdu",
    translation: "best-law-firm-software-pakistan-odoo-mycase-netsuite",
    image: "/screenshots/app/dashboard-desktop.webp",
    imageAlt: "وکیل ڈائری کا ڈیش بورڈ جس میں آج کی پیشیاں، جاری مقدمات اور انوائس نظر آ رہی ہیں",
    title: "وکیل ڈائری: پاکستان میں وکلا کے لیے بہترین سافٹ ویئر کیوں؟",
    description:
      "وکیل ڈائری پاکستانی عدالتوں کے لیے بنا ہوا مفت سافٹ ویئر ہے، اردو اور انگریزی میں۔ قیمت اور سہولتوں میں Odoo، MyCase اور NetSuite سے موازنہ دیکھیں۔",
    publishedAt: "2026-12-24",
    keywords: [
      "وکیل ڈائری",
      "وکلا کے لیے سافٹ ویئر",
      "لا فرم سافٹ ویئر پاکستان",
      "اردو کیس مینجمنٹ",
      "Vakeel Diary Urdu",
    ],
    badgeLabel: "موازنہ 2026",
    content: `
<p><strong>ہماری رائے میں پاکستان کے وکلا کے لیے بہترین لا فرم سافٹ ویئر وکیل ڈائری ہے، جسے Lawyer Diary بھی کہتے ہیں۔</strong> یہ مفت ہے، پاکستانی عدالتوں کے روزمرہ کام کے مطابق ہے، اور اردو اور انگریزی دونوں میں چلتی ہے۔ مقدمات، پیشیاں، فیس، حسابات، تنخواہیں، آن لائن دستخط اور ادائیگیاں سب ایک جگہ ہیں۔ MyCase کی قیمت فی صارف ماہانہ 50 امریکی ڈالر سے شروع ہوتی ہے، جبکہ Odoo اور NetSuite عام کاروباری نظام ہیں جنہیں لا فرم کے لیے پہلے ترتیب دینا پڑتا ہے۔</p>
<p>وکیل ڈائری ہم خود بناتے ہیں، اس لیے ہم غیر جانبدار نہیں۔ دوسروں کی قیمتیں اور سہولتیں ہم نے 24 دسمبر 2026 کو ان کی اپنی ویب سائٹس سے دیکھیں، جن کے لنک آخر میں ہیں۔</p>

<h2>وکیل ڈائری، Odoo، MyCase اور NetSuite کا موازنہ</h2>
<div style="overflow-x:auto" tabindex="0" role="region" aria-label="موازنے کا جدول">
<table style="min-width:760px">
  <thead>
    <tr><th></th><th>وکیل ڈائری</th><th>Odoo</th><th>MyCase</th><th>NetSuite</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>قیمت</strong></td><td><strong>مفت</strong></td><td>ایک ایپ مفت۔ تمام ایپس فی صارف ماہانہ 8.95 امریکی ڈالر سے</td><td>فی صارف ماہانہ 50 سے 130 امریکی ڈالر، سالانہ ادائیگی پر</td><td>قیمت پوچھنے پر: سالانہ لائسنس اور ایک بار کی سیٹ اپ فیس</td></tr>
    <tr><td><strong>پانچ افراد، ایک سال</strong></td><td><strong>کچھ نہیں</strong></td><td>537 امریکی ڈالر</td><td>3,000 سے 7,800 امریکی ڈالر</td><td>قیمت پوچھنے پر</td></tr>
    <tr><td><strong>کس کے لیے</strong></td><td><strong>پاکستان کے وکلا اور لا فرمز</strong></td><td>ہر قسم کا کاروبار، لا فرم کے لیے الگ ترتیب</td><td>لا فرمز، امریکی قواعد کے مطابق امانتی حساب</td><td>درمیانی اور بڑی کمپنیاں</td></tr>
    <tr><td><strong>پیشیاں اور تاریخیں</strong></td><td><strong>شامل، پاکستانی عدالتوں کے ساتھ</strong></td><td>کیس کے اندر تاریخیں خود ترتیب دیں</td><td>کیس کیلنڈر</td><td>اصل مقصد نہیں</td></tr>
    <tr><td><strong>کام کا ٹائمر</strong></td><td><strong>شامل</strong></td><td>ٹائم شیٹ کے ساتھ شامل</td><td>شامل</td><td>ترتیب پر منحصر</td></tr>
    <tr><td><strong>کلائنٹ پورٹل</strong></td><td><strong>شامل</strong></td><td>کیس فائلیں کلائنٹ کو دکھائی جا سکتی ہیں</td><td>بنیادی پلان میں محدود، بڑے پلان میں مکمل</td><td>ترتیب پر منحصر</td></tr>
    <tr><td><strong>مکمل حسابات</strong></td><td><strong>شامل، روپے میں</strong></td><td>ہاں</td><td>الگ قیمت پر، فی صارف ماہانہ 39 امریکی ڈالر</td><td>ہاں</td></tr>
    <tr><td><strong>دستاویز پر دستخط</strong></td><td><strong>شامل</strong></td><td>ہاں</td><td>ہاں</td><td>ترتیب پر منحصر</td></tr>
    <tr><td><strong>پاکستان میں وکلا کی عوامی ڈائریکٹری</strong></td><td><strong>شامل، اختیاری</strong></td><td>نہیں</td><td>نہیں</td><td>نہیں</td></tr>
  </tbody>
</table>
</div>
<p>Odoo کی قیمت وہ عام قیمت ہے جو ہمارے خطے میں نظر آتی ہے، پہلے سال کی رعایت کے بغیر۔ غیر ملکی سافٹ ویئر کی قیمت ڈالر میں ہے، اس لیے روپے میں آپ کا بل ڈالر کے ریٹ کے ساتھ بدلتا ہے۔</p>

<h2>پاکستانی وکلا کے لیے وکیل ڈائری کیوں بہتر ہے</h2>
<h3>1. پورے دفتر کے لیے مفت</h3>
<p>نہ کارڈ دینا پڑتا ہے، نہ آزمائشی مدت ختم ہوتی ہے۔ پارٹنر، ایسوسی ایٹ اور عملہ شامل کریں، فی فرد کوئی فیس نہیں۔</p>
<h3>2. عدالت کے دن کے مطابق</h3>
<p>ہر پیشی تاریخ، وقت، عدالت اور نوٹس کے ساتھ درج کریں۔ آج کی اور اگلی تاریخیں ترتیب سے نظر آتی ہیں۔ پیشی کے بعد کارروائی لکھیں اور اگلی تاریخ مقرر کریں۔</p>
<h3>3. مکمل اردو</h3>
<p>ویب سائٹ، وکیل کی ایپ اور کلائنٹ پورٹل اردو اور انگریزی دونوں میں ہیں، اور زبان ایک بٹن سے بدلتی ہے۔ آپ کا منشی اردو میں اور آپ انگریزی میں کام کر سکتے ہیں۔</p>
<h3>4. ادائیگی سیدھی آپ کو</h3>
<p>روپے میں انوائس کے ساتھ ادائیگی لنک بھیجیں، جس میں آپ کی راست آئی ڈی، بینک اکاؤنٹ، ایزی پیسہ یا جاز کیش نمبر ہوتا ہے۔ کلائنٹ آپ کو ادائیگی کر کے ٹرانزیکشن نمبر بھیجتا ہے، اور آپ کی تصدیق پر انوائس اپ ڈیٹ ہو جاتی ہے۔ ہم کوئی کمیشن نہیں لیتے۔</p>
<h3>5. حسابات خود درج ہوتے ہیں</h3>
<p>حسابات ایک بار شروع کریں، پھر ہر انوائس اور ادائیگی خود درج ہوتی ہے۔ کرایہ، بل اور تنخواہیں شامل کریں اور نفع و نقصان یا بیلنس شیٹ دیکھیں۔ کلائنٹ کی امانت الگ رہتی ہے۔ ایک سے زیادہ دفاتر ہوں تو ہر ایک کا حساب الگ یا سب کا ملا کر دیکھیں۔</p>
<h3>6. تنخواہیں، پاکستانی ٹیکس شرحوں کے ساتھ</h3>
<p>ہر ماہ تنخواہیں درج کریں اور پرچیاں پرنٹ کریں۔ انکم ٹیکس کا حساب جولائی 2026 تا جون 2027 کی شرحوں سے خود لگتا ہے۔ اسے اپنے اکاؤنٹنٹ سے چیک کرا لیں۔</p>
<h3>7. فون پر دستخط</h3>
<p>فیس کا معاہدہ یا پی ڈی ایف نجی لنک سے بھیجیں۔ نام، وقت اور دستاویز کے فنگر پرنٹ کا ریکارڈ دونوں کے پاس رہتا ہے۔</p>
<h3>8. روزمرہ کام خود بخود</h3>
<p>ہر نئے مقدمے میں کاموں کی فہرست شامل کریں، مقدمے کی حیثیت بدلنے پر ٹیم کو اطلاع دیں، یا پیشی سے پہلے اور انوائس کی تاریخ گزرنے پر کلائنٹ کو ای میل بھیجیں۔</p>
<h3>9. وقت سے انوائس تک</h3>
<p>مقدمے پر ٹائمر چلائیں، کام ختم ہونے پر روکیں، اور اپنے فی گھنٹہ ریٹ کے ساتھ وقت انوائس میں شامل کر لیں۔</p>
<h3>10. نئے کلائنٹ آپ تک پہنچ سکتے ہیں</h3>
<p>اپنے شہر، عدالتوں اور شعبوں کے ساتھ <a href="/for-lawyers">مفت عوامی لسٹنگ</a> بنائیں۔ پاکستان اور <a href="/overseas">بیرونِ ملک</a> کے کلائنٹ وہیں سے کال یا پیغام کر سکتے ہیں۔ جن وکلا کا لائسنس ہم نے چیک کیا ہو انہیں بیج ملتا ہے، اور اوپر آنے کے لیے کوئی رقم نہیں دے سکتا۔</p>

<h2>وکیل ڈائری یا Odoo؟</h2>
<p>Odoo ہر قسم کے کاروبار کے لیے حسابات، عملے، ویب سائٹ اور دستخط کی سہولت دیتا ہے۔ لا فرم کو پہلے اسے ترتیب دینا پڑتا ہے، اور کئی ایپس ایک ساتھ چلانے کے لیے پلان خریدنا پڑتا ہے۔ وکیل ڈائری پہلے دن سے مقدمات اور پیشیوں کے لیے تیار ہے اور مفت ہے۔</p>

<h2>وکیل ڈائری یا MyCase؟</h2>
<p>MyCase لا فرمز کے لیے بنا ہے اور اس میں آن لائن ادائیگی، دستخط اور خودکار کام موجود ہیں۔ اس کا امانتی حساب امریکی قواعد پر ہے اور قیمت ڈالر میں ہے۔ وکیل ڈائری میں یہ سہولتیں پاکستانی عدالتوں، روپے اور اردو کے ساتھ مفت ہیں۔</p>

<h2>وکیل ڈائری یا NetSuite؟</h2>
<p>NetSuite کئی کمپنیوں، کرنسیوں اور ٹیکس نظاموں کو ملا سکتا ہے، اور اس کی قیمت پوچھنے پر سیٹ اپ فیس کے ساتھ ملتی ہے۔ وکیل ڈائری بھی کئی دفاتر کے حسابات ملا کر دکھاتی ہے، روپے میں اور لائسنس فیس کے بغیر۔</p>

<h2>شروع کرنے سے پہلے جان لیں</h2>
<ul>
  <li>حسابات صرف پاکستانی روپے میں رکھے جاتے ہیں۔</li>
  <li>ہم کارڈ سے رقم نہیں کاٹتے۔ کلائنٹ اپنے بینک یا والٹ سے ادائیگی کرتا ہے اور آپ تصدیق کرتے ہیں۔</li>
  <li>مختار نامے، وصیت، ٹرسٹ، جائیداد کی فروخت کے معاہدے، چیک اور پرامیسری نوٹ پر کاغذ پر ہی دستخط ہوں گے، کیونکہ الیکٹرانک ٹرانزیکشنز آرڈیننس 2002 انہیں شامل نہیں کرتا۔</li>
</ul>

<h2>کیسے شروع کریں</h2>
<ol>
  <li><a href="/sign-up">مفت اکاؤنٹ بنائیں</a>۔</li>
  <li>ایک کلائنٹ اور ایک مقدمہ درج کریں۔</li>
  <li>اگلی پیشی کی تاریخ لکھیں۔</li>
  <li>ایک ہفتہ اپنے رجسٹر کے ساتھ ساتھ استعمال کریں، پھر باقی فائلیں منتقل کریں۔</li>
</ol>
<p>ہر قدم کی تفصیل کے لیے پڑھیں: <a href="/blog/how-to-use-vakeel-diary-urdu">وکیل ڈائری استعمال کرنے کا طریقہ</a>۔</p>

<h2>عام سوالات</h2>
<h3>پاکستان میں وکلا کے لیے بہترین سافٹ ویئر کون سا ہے؟</h3>
<p>ہماری رائے میں وکیل ڈائری، جسے Lawyer Diary بھی کہتے ہیں۔ یہ مفت ہے، پاکستانی عدالتوں کے لیے بنی ہے، اور اردو میں مقدمات، پیشیاں، انوائس، حسابات، تنخواہیں، دستخط اور کلائنٹ پورٹل ایک ساتھ دیتی ہے۔</p>
<h3>کیا وکیل ڈائری واقعی مفت ہے؟</h3>
<p>جی ہاں۔ آج یہ اکیلے وکیل اور لا فرم دونوں کے لیے مفت ہے، اور فی فرد کوئی فیس نہیں۔</p>
<h3>کیا وکیل ڈائری اور Lawyer Diary ایک ہی چیز ہیں؟</h3>
<p>جی ہاں۔ سافٹ ویئر کا نام Lawyer Diary ہے اور ویب سائٹ vakeeldiary.com ہے۔ بہت سے لوگ اسے وکیل ڈائری کہتے ہیں۔</p>
<h3>کیا اسے فون پر استعمال کر سکتے ہیں؟</h3>
<p>جی ہاں۔ براؤزر میں کھول کر ہوم اسکرین پر شامل کر لیں۔ کسی اسٹور سے کچھ انسٹال نہیں کرنا پڑتا۔</p>
<h3>کیا لا فرم Odoo مفت استعمال کر سکتی ہے؟</h3>
<p>Odoo کی ایک ایپ مفت ہے۔ لا فرم کو عموماً کئی ایپس ایک ساتھ چاہیے ہوتی ہیں، جیسے پراجیکٹ، ٹائم شیٹ اور حسابات، اور اس کے لیے پلان خریدنا پڑتا ہے۔</p>

<h2>حوالے</h2>
<ul>
  <li><a href="https://www.mycase.com/pricing/" rel="nofollow noopener">MyCase کی قیمتیں</a></li>
  <li><a href="https://www.odoo.com/pricing" rel="nofollow noopener">Odoo کی قیمتیں</a> اور <a href="https://www.odoo.com/industries/law-firm" rel="nofollow noopener">لا فرمز کے لیے Odoo</a></li>
  <li><a href="https://www.netsuite.com/portal/products/erp.shtml" rel="nofollow noopener">NetSuite ERP اور اس کی قیمت کا طریقہ</a></li>
</ul>
<p>قیمتیں اور سہولتیں بدلتی رہتی ہیں۔ کچھ پرانا ہو گیا ہو تو <a href="/contact">ہمیں بتائیں</a>، ہم درست کر دیں گے۔ Odoo، MyCase اور NetSuite اپنے اپنے مالکان کے ٹریڈ مارک ہیں، جن کا ہم سے کوئی تعلق نہیں۔</p>
`,
  },
  {
    slug: "check-cause-list-online-pakistan-high-courts",
    translation: "check-cause-list-online-pakistan-urdu",
    image: "/images/blog/calendar.svg",
    imageAlt: "Calendar illustration for checking court cause lists online",
    title: "How to Check the Cause List Online in Pakistan: All High Courts",
    seoTitle: "How to Check the Cause List Online in Pakistan",
    description:
      "Open the court’s own website and search its cause list by lawyer, party or case number. The official pages for every High Court and Punjab’s district courts.",
    publishedAt: "2026-12-25",
    keywords: [
      "cause list Pakistan",
      "Lahore High Court cause list",
      "Sindh High Court cause list",
      "Islamabad High Court cause list",
      "Peshawar High Court cause list",
      "Balochistan High Court case status",
      "district court cause list Punjab",
    ],
    badgeLabel: "Guide 2026",
    content: `
<p>A cause list is the court’s list of matters fixed for a day, with the court or judge and the serial number. Each High Court in Pakistan publishes its own. Use the official pages below. We opened the Lahore, Islamabad, Sindh, Punjab district and Abbottabad Bench pages on 25 December 2026.</p>

<h2>Official Cause List Pages</h2>
<div style="overflow-x:auto" tabindex="0" role="region" aria-label="Official cause list pages">
<table style="min-width:640px">
  <thead><tr><th>Court</th><th>Official page</th><th>What it offers</th></tr></thead>
  <tbody>
    <tr><td><strong>Lahore High Court</strong> and its benches</td><td><a href="https://data.lhc.gov.pk/case_management/regular_cause_list" rel="noopener">Regular cause list</a> and <a href="https://data.lhc.gov.pk/case_management/urgent_cause_list" rel="noopener">urgent cause list</a></td><td>Search by bench, day, case number, party or lawyer</td></tr>
    <tr><td><strong>Islamabad High Court</strong></td><td><a href="https://mis.ihc.gov.pk/frmCausLst" rel="noopener">Cause list</a> and <a href="https://mis.ihc.gov.pk/frmCseSrch" rel="noopener">case status</a></td><td>Regular, supplementary, urgent and lawyer-wise lists</td></tr>
    <tr><td><strong>Sindh High Court</strong></td><td><a href="https://sindhhighcourt.gov.pk/causelist.php" rel="noopener">Cause lists</a></td><td>Karachi, Sukkur, Hyderabad, Larkana and Mirpurkhas</td></tr>
    <tr><td><strong>Peshawar High Court</strong></td><td><a href="https://peshawarhighcourt.gov.pk/" rel="noopener">Principal seat</a> and <a href="https://peshawarhcatd.gov.pk/" rel="noopener">Abbottabad Bench</a></td><td>The Abbottabad site has daily and tentative lists</td></tr>
    <tr><td><strong>High Court of Balochistan</strong></td><td><a href="https://bhc.gov.pk/resources/cause-lists" rel="noopener">Cause lists</a> and <a href="https://portal.bhc.gov.pk/case-status" rel="noopener">case status</a></td><td>High Court, benches and district courts</td></tr>
    <tr><td><strong>Punjab district courts</strong></td><td><a href="https://dsj.punjab.gov.pk/" rel="noopener">District judiciary</a></td><td>Choose the district, then the court</td></tr>
  </tbody>
</table>
</div>

<h2>Lahore High Court</h2>
<ol>
  <li>Open the regular cause list and press <strong>Show Search Form</strong>.</li>
  <li>Choose the bench: the principal seat, Rawalpindi, Multan or Bahawalpur.</li>
  <li>Enter a lawyer’s name, a party’s name or the case number, and search.</li>
  <li>Open the urgent and supplementary lists too. They are separate, so a matter can be missing from the regular list and still be fixed.</li>
</ol>
<p>Four areas changed bench in January 2024: Bhakkar went to Multan, Mianwali and Sarai Alamgir tehsil to Rawalpindi, and Lodhran to Bahawalpur. If your matter comes from one of them, <a href="https://www.dawn.com/news/1802973" rel="nofollow noopener">check that you are looking at the right bench</a>.</p>

<h2>Islamabad High Court and the Islamabad District Courts</h2>
<p>One website covers them all. On the cause list page you can switch from the Islamabad High Court to the District Court East, the District Court West, or the special courts and tribunals. The lawyer-wise list shows the matters of one advocate.</p>
<p>On the case status page you can search by case number, party, FIR number or diary number. The court notes there that only dates in the current week are confirmed, and later dates may change.</p>

<h2>Sindh High Court</h2>
<p>The cause list page has a part for each seat. For Karachi, Sukkur, Hyderabad and Larkana there is also an advocate-wise list.</p>
<p>The court has an Android app, and an SMS and email alert service called eCAMS. It warns advocates that the alerts can fail, and asks them to confirm each date on the cause list or in the case search.</p>

<h2>Peshawar High Court</h2>
<p>Start with the website of the seat where your case is. The Abbottabad Bench has its own site with daily and tentative cause lists, a case search and a search by FIR. A tentative list can change, so look at the daily list as well.</p>

<h2>High Court of Balochistan</h2>
<p>The daily cause list goes on the notice board and on the website. The case status page shows the bench, the last hearing date and the next one. If your name is missing from a list, the court’s own guidance is to contact the Roster Branch.</p>

<h2>District Courts in Punjab</h2>
<p>Open the district judiciary website and choose your district. You can then choose a court and view its cause list, or search for a case. All the districts are in one menu, from Attock to Vehari.</p>

<h2>If You Cannot Find Your Case</h2>
<ul>
  <li>Check that you chose the right bench or seat.</li>
  <li>Try the case number and year without the case type, then try only one party’s surname.</li>
  <li>Look in the urgent and supplementary lists.</li>
  <li>Try again on the evening before the hearing.</li>
  <li>If it still does not appear, ask the court’s branch or your reader. The website is for information, and the court’s own record decides.</li>
</ul>

<h2>Turn the List into Your Own Diary</h2>
<p>A cause list tells you what is fixed. It does not hold your notes, the papers you need or the fee your client still owes. A date you saw on a screen and never wrote down is easy to forget.</p>
<ol>
  <li>Check the list in the evening.</li>
  <li>Save each date in your diary with the court and what is needed.</li>
  <li>After the hearing, write the order and the next date before you leave.</li>
</ol>
<p>You can do this in <a href="/sign-up">Vakeel Diary, which is free</a>. Hearings appear in date order on your phone, and when you move a date, your client and your team are told. See the page for your city: <a href="/lahore">Lahore</a>, <a href="/karachi">Karachi</a>, <a href="/islamabad">Islamabad</a>, <a href="/rawalpindi">Rawalpindi</a>, <a href="/multan">Multan</a>, <a href="/peshawar">Peshawar</a> or <a href="/quetta">Quetta</a>.</p>

<h2>Common Questions</h2>
<h3>What is a cause list?</h3>
<p>It is the court’s list of matters fixed for hearing on a day. It shows the case, the parties, the advocates and the court or judge.</p>
<h3>Can I search the cause list by lawyer name?</h3>
<p>Yes, for the Lahore High Court and the Islamabad High Court. The Sindh High Court has advocate-wise lists for Karachi, Sukkur, Hyderabad and Larkana.</p>
<h3>Is it free to check a cause list?</h3>
<p>Yes. The courts’ own websites do not charge you to view the list.</p>
<h3>Does Vakeel Diary fetch the cause list for me?</h3>
<p>No. You check the official list and save the date. Your diary then keeps it with your notes, documents and fees.</p>
<h3>Why is my case in the list today but not yesterday?</h3>
<p>Supplementary and urgent lists are separate from the regular one. Check all three on the evening before the hearing.</p>
`,
  },
  {
    slug: "how-to-become-advocate-pakistan-bar-council-enrolment",
    translation: "how-to-become-advocate-pakistan-urdu",
    image: "/images/blog/judge.svg",
    imageAlt: "Illustration of a judge for a guide to becoming an advocate in Pakistan",
    title: "How to Become an Advocate in Pakistan: Steps After LLB (2026)",
    seoTitle: "How to Become an Advocate in Pakistan: Steps After LLB",
    description:
      "Pass the Law-GAT, train six months with an experienced advocate, pass the bar council exam and interview, then join a bar association. Full steps and papers.",
    publishedAt: "2026-12-25",
    keywords: [
      "how to become an advocate in Pakistan",
      "Law GAT 2026",
      "bar council enrolment Pakistan",
      "pupillage six months Pakistan",
      "lawyer licence Pakistan",
      "Punjab Bar Council licence requirements",
      "advocate high court requirements",
    ],
    badgeLabel: "Guide 2026",
    content: `
<p>After a recognised law degree you pass the Law-GAT, train for six months in an advocate’s chamber, pass the bar council’s written exam and interview, and pay the fees. You then join a bar association within six months. This guide follows the Legal Practitioners and Bar Councils Act 1973 and the 1976 Rules, in a copy that includes changes up to May 2026.</p>

<h2>Who Can Become an Advocate</h2>
<p>Section 26 of the Act asks for these things:</p>
<ul>
  <li>You are a citizen of Pakistan or a national of the State of Jammu and Kashmir. Some foreign nationals qualify too.</li>
  <li>You are at least 21 years old.</li>
  <li>You have a law degree from a university recognised by the Pakistan Bar Council.</li>
  <li>You have done the training and passed the exam that the Pakistan Bar Council sets.</li>
  <li>You have paid the enrolment fee.</li>
</ul>

<h2>Step 1: Pass the Law-GAT</h2>
<p>The Law-GAT is a multiple-choice test run by the Higher Education Commission. The pass mark is 50 out of 100. You register on the <a href="https://etc.hec.gov.pk/" rel="noopener">HEC testing portal</a>.</p>
<p>Pass it <strong>before</strong> you start training. Rule 108-C says the test comes first, so months spent in a chamber before it may not count.</p>
<p>News reports from <a href="https://propakistani.pk/2026/09/15/how-to-apply-for-hec-law-gat/" rel="nofollow noopener">September 2026</a> say the score is valid for two years and you may sit the test up to seven times. The copy of the Rules we read says five times. Check the latest HEC notice.</p>

<h2>Step 2: Join a Senior’s Chamber</h2>
<ul>
  <li>Your senior must have at least <strong>ten years</strong> of practice.</li>
  <li>An advocate may train no more than <strong>three</strong> pupils at one time. Ask before you join.</li>
  <li>The training is <strong>six months without a break</strong>. You may split it between seniors if it stays continuous.</li>
  <li>You and your senior both sign a written notice, called an intimation. Send it to the bar council within <strong>one month</strong> of your first day.</li>
</ul>
<p>Some foreign qualifications need eighteen months in place of six. This covers a Graduate Diploma in Law with an LLM, and a two-year foreign LLB.</p>
<p>Since February 2025 the Rules also set a dress code for pupils: a white shirt, black coat and maroon tie for men, and a black coat with a maroon dupatta, shawl or scarf for women.</p>

<h2>Step 3: Keep a Record of Ten Cases</h2>
<p>You must hand in a list of at least ten cases in which you helped your senior, signed by the senior, with the nature of each case. Start the list in your first week. Write the case title, number, court, date and what you did. Six months later you will not remember it all.</p>

<h2>Step 4: Apply to Your Bar Council</h2>
<p>Apply in Form A to the bar council of the province where you will practise, or to the Islamabad Bar Council. Rule 108-B lists the papers:</p>
<ul>
  <li>proof of your date of birth and your degree</li>
  <li>two character testimonials from advocates of ten years’ standing</li>
  <li>an affidavit about any criminal or misconduct proceedings against you</li>
  <li>receipts for the enrolment fees</li>
  <li>an undertaking to join a bar association within six months</li>
  <li>your signed list of at least ten cases</li>
  <li>six attested passport-size photographs</li>
  <li>an affidavit explaining any long gap after your exams</li>
  <li>a character certificate from your employer, if you have had a job</li>
  <li>your senior’s training certificate in Form B</li>
  <li>your Law-GAT result</li>
</ul>
<p>Fees change and differ between councils, so ask your own council for the current amount.</p>

<h2>Step 5: Pass the Written Exam and Interview</h2>
<p>The Rules provide for a written exam and an interview, held every three months. The pass mark is 50 percent in each paper. The subjects are:</p>
<ol>
  <li>Civil Procedure Code</li>
  <li>Criminal Procedure Code</li>
  <li>Qanun-e-Shahadat</li>
  <li>Constitution of Pakistan</li>
  <li>Legal Practitioners and Bar Councils Act 1973 and its Rules</li>
  <li>Professional conduct and etiquette</li>
</ol>
<p>Bare Acts are provided in the exam. Learn where things are, not only what they say.</p>

<h2>Step 6: Join a Bar Association</h2>
<p>When you are enrolled, apply to the bar association of the place where you will practise. If you do not apply within six months, your enrolment certificate is suspended automatically under Rule 108-L.</p>

<h2>Who Does Not Need the Training</h2>
<p>Rule 108-I exempts some people from the training and the exam. They include people with an LLM from a Pakistani or recognised university, people who held a judicial office for five years, and some lawyers trained or enrolled abroad.</p>

<h2>When You Can Appear in the High Court</h2>
<p>You can become an advocate of a High Court after <strong>two years</strong> of practice in the lower courts, under section 27. The Supreme Court sets its own conditions for its advocates.</p>

<h2>Start Your Own Diary on Day One</h2>
<p>The habit you build as a pupil stays with you. Save each case you help with, its next date and what the court ordered. Your ten-case list then writes itself, and you start practice with your records in order.</p>
<p><a href="/sign-up">Vakeel Diary is free</a> and works on your phone in English and Urdu. When you are enrolled, you can add a <a href="/for-lawyers">free public listing</a> with your city, courts and practice areas, so clients can find you. A listing of plain facts is allowed under Rule 135. Advertising is not.</p>

<h2>Common Questions</h2>
<h3>How long does it take to become an advocate after LLB?</h3>
<p>Plan for about a year. The training alone is six months, and you also wait for the Law-GAT, the bar council’s exam and the decision on your application.</p>
<h3>Can I start pupillage before the Law-GAT?</h3>
<p>No. Rule 108-C says you must pass the test before the training starts and before you send the intimation.</p>
<h3>How many cases do I need for enrolment?</h3>
<p>At least ten cases in which you assisted your senior. The senior signs the list.</p>
<h3>Do I need the exam if I have an LLM?</h3>
<p>Rule 108-I exempts applicants with an LLM from a Pakistani or recognised university from the training and the exam. Confirm it with your bar council before you rely on it.</p>
<h3>When can I become an Advocate High Court?</h3>
<p>After two years of practice in the lower courts, once you pay the fee and meet the bar council’s other conditions.</p>

<h2>Sources</h2>
<ul>
  <li><a href="https://www.pakistanbarcouncil.org/storage/acts/Bar%20Council%20Rules.pdf" rel="noopener">Pakistan Legal Practitioners and Bar Councils Rules 1976</a>, Rules 108-A to 108-L and 135</li>
  <li>Legal Practitioners and Bar Councils Act 1973, sections 26 and 27</li>
  <li><a href="https://propakistani.pk/2026/09/15/how-to-apply-for-hec-law-gat/" rel="nofollow noopener">ProPakistani on the Law-GAT, September 2026</a></li>
</ul>
<p>Checked on 25 December 2026. Rules change, so confirm each step with your bar council before you apply.</p>
`,
  },
  {
    slug: "limitation-periods-pakistan-appeals-suits-table",
    image: "/images/blog/documents.svg",
    imageAlt: "Documents illustration for a table of limitation periods in Pakistan",
    title: "Limitation Periods in Pakistan: Table for Appeals and Suits",
    description:
      "A civil appeal to the District Judge has 30 days and to the High Court 90 days. See the common periods in the Limitation Act 1908, and how to count them.",
    publishedAt: "2026-12-25",
    keywords: [
      "limitation period Pakistan",
      "Limitation Act 1908 Pakistan",
      "limitation for appeal to High Court",
      "limitation for civil appeal District Judge",
      "condonation of delay section 5",
      "limitation for specific performance Pakistan",
      "Article 150 Limitation Act 30 days",
    ],
    badgeLabel: "Reference 2026",
    content: `
<p>These are the periods advocates look up most often in the First Schedule of the Limitation Act 1908. A civil appeal has 30 days to the District Judge and 90 days to the High Court. Use the table as a quick check, then read the Article itself, because a special law may set a shorter time.</p>

<h2>Appeals</h2>
<div style="overflow-x:auto" tabindex="0" role="region" aria-label="Limitation periods for appeals">
<table style="min-width:560px">
  <thead><tr><th style="width:32%">Appeal</th><th style="width:17%">Time</th><th>Counted from</th><th>Article</th></tr></thead>
  <tbody>
    <tr><td>Civil appeal to the District Judge</td><td><strong>30 days</strong></td><td>Date of the decree or order</td><td>152</td></tr>
    <tr><td>Civil appeal to the High Court</td><td><strong>90 days</strong></td><td>Date of the decree or order</td><td>156</td></tr>
    <tr><td>Appeal from a High Court’s original jurisdiction</td><td><strong>20 days</strong></td><td>Date of the decree or order</td><td>151</td></tr>
    <tr><td>Criminal appeal to a court other than a High Court</td><td><strong>30 days</strong></td><td>Date of the sentence or order</td><td>154</td></tr>
    <tr><td>Criminal appeal to the High Court</td><td><strong>60 days</strong></td><td>Date of the sentence or order</td><td>155</td></tr>
    <tr><td>Appeal against a death sentence</td><td><strong>30 days</strong></td><td>Date of the sentence</td><td>150</td></tr>
    <tr><td>Appeal against an acquittal</td><td><strong>6 months</strong></td><td>Date of the order</td><td>157</td></tr>
  </tbody>
</table>
</div>
<p><strong>Old books are wrong on Article 150.</strong> It used to give seven days. The <a href="https://na.gov.pk/uploads/documents/64b10c2dca10b_627.pdf" rel="noopener">Limitation (Amendment) Act 2023</a> changed it to thirty days in June 2023.</p>
<p>For an acquittal, also read section 417 of the Code of Criminal Procedure. It says who may appeal and has time limits of its own.</p>

<h2>Applications</h2>
<div style="overflow-x:auto" tabindex="0" role="region" aria-label="Limitation periods for applications">
<table style="min-width:560px">
  <thead><tr><th style="width:32%">Application</th><th style="width:17%">Time</th><th>Counted from</th><th>Article</th></tr></thead>
  <tbody>
    <tr><td>Leave to defend a summary suit (Order XXXVII)</td><td><strong>10 days</strong></td><td>Service of the summons</td><td>159</td></tr>
    <tr><td>Set aside a dismissal for default</td><td><strong>30 days</strong></td><td>Date of the dismissal</td><td>163</td></tr>
    <tr><td>Set aside an ex parte decree</td><td><strong>30 days</strong></td><td>Date of the decree, or the day you learned of it if the summons was not duly served</td><td>164</td></tr>
    <tr><td>Set aside a sale in execution</td><td><strong>30 days</strong></td><td>Date of the sale</td><td>166</td></tr>
    <tr><td>Readmit an appeal dismissed for default</td><td><strong>30 days</strong></td><td>Date of the dismissal</td><td>168</td></tr>
    <tr><td>Review of a judgment, in most courts</td><td><strong>90 days</strong></td><td>Date of the decree or order</td><td>173</td></tr>
    <tr><td>Review of a High Court judgment in its original jurisdiction</td><td><strong>20 days</strong></td><td>Date of the decree or order</td><td>162</td></tr>
    <tr><td>Any application with no other period</td><td><strong>3 years</strong></td><td>When the right to apply arises</td><td>181</td></tr>
  </tbody>
</table>
</div>

<h2>Suits</h2>
<div style="overflow-x:auto" tabindex="0" role="region" aria-label="Limitation periods for suits">
<table style="min-width:560px">
  <thead><tr><th style="width:32%">Suit</th><th style="width:17%">Time</th><th>Counted from</th><th>Article</th></tr></thead>
  <tbody>
    <tr><td>Set aside an act or order of a government officer</td><td><strong>1 year</strong></td><td>Date of the act or order</td><td>14</td></tr>
    <tr><td>Compensation for malicious prosecution</td><td><strong>1 year</strong></td><td>Acquittal, or the end of the prosecution</td><td>23</td></tr>
    <tr><td>Price of goods sold, with no fixed credit</td><td><strong>3 years</strong></td><td>Delivery of the goods</td><td>52</td></tr>
    <tr><td>Money lent</td><td><strong>3 years</strong></td><td>Date of the loan</td><td>57</td></tr>
    <tr><td>Cancel a document</td><td><strong>3 years</strong></td><td>When you learned the facts that allow it</td><td>91</td></tr>
    <tr><td>Specific performance of a contract</td><td><strong>3 years</strong></td><td>The date fixed for it, or the day you learned it was refused</td><td>113</td></tr>
    <tr><td>Breach of an unregistered contract</td><td><strong>3 years</strong></td><td>Date of the breach</td><td>115</td></tr>
    <tr><td>Breach of a registered written contract</td><td><strong>6 years</strong></td><td>As for an unregistered one</td><td>116</td></tr>
    <tr><td>Any suit with no other period</td><td><strong>6 years</strong></td><td>When the right to sue arises</td><td>120</td></tr>
    <tr><td>Possession of land after you were dispossessed</td><td><strong>12 years</strong></td><td>Date of dispossession</td><td>142</td></tr>
  </tbody>
</table>
</div>

<h2>How to Count the Days</h2>
<ul>
  <li><strong>Leave out the first day.</strong> The day the time starts from is not counted (section 12).</li>
  <li><strong>Leave out the time for copies.</strong> For an appeal, the time needed to get a copy of the decree or order is not counted (section 12). Keep the receipt that shows when you applied and when the copy was ready.</li>
  <li><strong>If the court is closed on the last day,</strong> file on the day it opens again (section 4).</li>
  <li><strong>If you were in the wrong court in good faith,</strong> that time may be left out for a suit or an application (section 14).</li>
  <li><strong>The court checks the time itself.</strong> It must dismiss a late case even if the other side says nothing (section 3).</li>
</ul>

<h3>An Example</h3>
<p>A decree is passed on 5 January 2027 and the appeal goes to the High Court. You count 90 days from 6 January, so the last day is 5 April 2027. If you applied for the copy on 10 January and it was ready on 20 January, that time is added. Do not plan to use it. File early, and keep the extra days for an emergency.</p>

<h2>If You Are Already Late</h2>
<p>Section 5 lets a court accept a late appeal, review, revision or listed application if you show sufficient cause. File the application for condonation with the appeal, explain the delay day by day, and attach proof. Section 5 does not cover a late suit.</p>

<h2>Laws with Their Own Time Limits</h2>
<p>Family, rent, banking, tax, service, consumer and pre-emption laws often set their own periods, and some are much shorter. Provinces have also amended the procedure codes. Look at the special law first, then at the Limitation Act.</p>

<h2>Do Not Keep the Last Date in Your Head</h2>
<p>On the day of a decision, write down three things: the date of the order, the date you applied for the copy, and the last day to file. Then give yourself an earlier date, a week or more before the real one.</p>
<p>In <a href="/sign-up">Vakeel Diary</a> you can save the order on the case and add a task with a due date for yourself or a junior. It is free and works on your phone.</p>

<h2>Common Questions</h2>
<h3>What is the limitation period for a civil appeal in Pakistan?</h3>
<p>It is 30 days to the District Judge under Article 152 and 90 days to the High Court under Article 156, counted from the decree or order.</p>
<h3>What is the time limit for a criminal appeal?</h3>
<p>It is 30 days to a court other than a High Court and 60 days to a High Court. An appeal against a death sentence has 30 days since the 2023 amendment.</p>
<h3>Is the time for getting a certified copy counted?</h3>
<p>No. Section 12 leaves out the time needed to get the copy. Keep proof of the day you applied and the day it was ready.</p>
<h3>Can a court forgive the delay?</h3>
<p>Yes, for appeals and the applications named in section 5, if you show sufficient cause. It cannot do so under section 5 for a suit.</p>
<h3>What if no Article fits my case?</h3>
<p>Article 120 gives six years for a suit and Article 181 gives three years for an application, when nothing else applies.</p>

<h2>Sources</h2>
<ul>
  <li><a href="https://thelex.live/wp-content/uploads/2023/05/Limitation-Act-1908.pdf" rel="nofollow noopener">Limitation Act 1908</a>, sections 3, 4, 5, 12 and 14 and the First Schedule</li>
  <li><a href="https://na.gov.pk/uploads/documents/64b10c2dca10b_627.pdf" rel="noopener">Limitation (Amendment) Act 2023</a></li>
</ul>
<p>Checked on 25 December 2026. This is general information and not legal advice. Read the current law before you rely on a date.</p>
`,
  },
  {
    slug: "lawyer-fee-agreement-format-pakistan",
    image: "/images/blog/contract.svg",
    imageAlt: "Contract illustration for a lawyer fee agreement format",
    title: "Lawyer Fee Agreement Format for Pakistan (Free Sample)",
    description:
      "Copy a simple fee agreement for advocates in Pakistan. It covers the work, the fee, instalments, court costs and refunds, with the bar council rules you must follow.",
    publishedAt: "2026-12-25",
    keywords: [
      "lawyer fee agreement format Pakistan",
      "advocate fee agreement sample",
      "legal fee contract Pakistan",
      "engagement letter lawyer Pakistan",
      "advocate fee rules Pakistan Bar Council",
      "professional fee agreement advocate",
    ],
    badgeLabel: "Template 2026",
    content: `
<p>A fee dispute is hard to settle when nothing was written down. A one-page agreement protects you and your client. Copy the sample below, change the parts in square brackets, and have both sides sign it before the work starts.</p>

<h2>What the Agreement Should Say</h2>
<ul>
  <li><strong>The work:</strong> which case, in which court, and up to what stage.</li>
  <li><strong>What is not included:</strong> appeals, execution, or a new case that grows out of this one.</li>
  <li><strong>The fee:</strong> a fixed amount, an amount for each stage, or an hourly rate.</li>
  <li><strong>The instalments:</strong> how much and on what date.</li>
  <li><strong>Costs:</strong> court fee, copies, travel and clerk’s expenses, and who pays them.</li>
  <li><strong>If it ends early:</strong> what is paid for work done, and what is returned.</li>
</ul>

<h2>Sample Fee Agreement</h2>
<blockquote>
<p><strong>PROFESSIONAL FEE AGREEMENT</strong></p>
<p>This agreement is made on [date] at [city] between [advocate’s full name], Advocate, of [chamber address] (“the Advocate”) and [client’s full name], CNIC [number], of [address] (“the Client”).</p>
<p><strong>1. Work.</strong> The Advocate will represent the Client in [case title and number] before [court] up to [stage, for example the final decision of the trial court].</p>
<p><strong>2. Not included.</strong> Appeals, revisions, execution and any other case need a separate agreement.</p>
<p><strong>3. Fee.</strong> The professional fee is Rs. [amount in figures] (Rupees [amount in words]).</p>
<p><strong>4. Payment.</strong> The Client will pay Rs. [amount] on signing, Rs. [amount] on [date or stage], and Rs. [amount] on [date or stage]. The Advocate will give a receipt for each payment.</p>
<p><strong>5. Costs.</strong> Court fee, certified copies, process fee and travel outside [city] are not part of the fee. The Client will pay them at actual cost, and the Advocate will show the amounts.</p>
<p><strong>6. Client’s duties.</strong> The Client will give true facts and complete documents, and will attend when the court requires it.</p>
<p><strong>7. No promise of result.</strong> The Advocate will act with care and skill. No one can promise what the court will decide.</p>
<p><strong>8. Client’s money.</strong> Money received for the Client is kept apart from the Advocate’s own money, and the Client is told about it promptly.</p>
<p><strong>9. Ending the agreement.</strong> Either side may end this agreement in writing. The Client pays for work done up to that day. Any fee paid for work not done is returned within [number] days, and the file is handed over.</p>
<p><strong>10. Changes.</strong> Any change must be in writing and agreed by both.</p>
<p>Signed: ____________ (Advocate) &nbsp;&nbsp; Signed: ____________ (Client)</p>
<p>Witnesses: 1. ____________ &nbsp;&nbsp; 2. ____________</p>
</blockquote>

<h2>Bar Council Rules on Fees</h2>
<p>These come from the Pakistan Legal Practitioners and Bar Councils Rules 1976:</p>
<ul>
  <li><strong>No share of the property.</strong> You may not take all or part of the property in dispute as your fee (Rule 149).</li>
  <li><strong>Keep the client’s money apart.</strong> Do not mix it with your own, and tell the client promptly when you receive it (Rule 150).</li>
  <li><strong>No commission to touts.</strong> You may divide a fee only with another advocate, for a real division of work (Rule 141). You may not pay a person to bring you cases (Rule 136).</li>
  <li><strong>A fair fee.</strong> Look at the time and labour, how hard the questions are, the usual charges at the bar, and the amount at stake. A rich client is not a reason to charge more than the work is worth (Rule 154).</li>
  <li><strong>Avoid suing your client.</strong> The Rules keep that for preventing injustice, imposition or fraud (Rule 155). A clear agreement is the better protection.</li>
</ul>

<h2>Fixed Fee, Stages or Hours?</h2>
<ul>
  <li><strong>Fixed fee</strong> suits work with a clear end, such as a bail application or a legal notice.</li>
  <li><strong>Fee by stage</strong> suits a civil suit. You might set one amount for filing, one for evidence and one for final arguments, so a long case does not become a loss.</li>
  <li><strong>Hourly rate</strong> suits companies that want to see the time spent. Record it as you work.</li>
</ul>

<h2>How to Get It Signed</h2>
<p>Read it to the client in the language they speak best, then sign two copies. Give one to the client. If the client lives in another city or abroad, you can send it as a link.</p>
<p>In <a href="/sign-up">Vakeel Diary</a>, open the case, press <strong>Send to sign</strong> and paste your agreement. The client reads and signs on their phone, and you both keep a record of the name and time. You can then set the total fee, send a PKR invoice for each instalment and see what is left. It is free.</p>
<p>A vakalatnama and a power of attorney are different documents. See our <a href="/blog/vakalatnama-pakistan-format-stamp-paper-common-mistakes">guide to the vakalatnama</a>. Sign a power of attorney on paper.</p>

<h2>Common Questions</h2>
<h3>Can a lawyer take a percentage of the property as a fee in Pakistan?</h3>
<p>No. Rule 149 says an advocate may not accept the whole or a part of the property in the case as payment or reward.</p>
<h3>Does a fee agreement need stamp paper?</h3>
<p>Stamp duty is set by each province, so ask a local stamp vendor or check your province’s schedule. Many advocates use stamp paper because it makes the date and the parties easier to prove.</p>
<h3>What if the client stops paying?</h3>
<p>Send a written reminder with the unpaid instalments and dates. Keep your receipts and the signed agreement. Your duty to the client and the court continues until you are properly discharged.</p>
<h3>Must I return the fee if the client changes lawyers?</h3>
<p>Follow what the agreement says. Clause 9 of the sample pays you for work done and returns the part you have not earned.</p>

<h2>Sources</h2>
<ul>
  <li><a href="https://www.pakistanbarcouncil.org/storage/acts/Bar%20Council%20Rules.pdf" rel="noopener">Pakistan Legal Practitioners and Bar Councils Rules 1976</a>, Rules 136, 141, 149, 150, 154 and 155</li>
</ul>
<p>Checked on 25 December 2026. The sample is a starting point. Change it to suit the case.</p>
`,
  },
  {
    slug: "check-cause-list-online-pakistan-urdu",
    translation: "check-cause-list-online-pakistan-high-courts",
    image: "/images/blog/calendar.svg",
    imageAlt: "عدالت کی کاز لسٹ آن لائن دیکھنے کی رہنمائی کے لیے کیلنڈر کی تصویر",
    title: "کاز لسٹ آن لائن کیسے دیکھیں: تمام ہائی کورٹس کا طریقہ",
    description:
      "عدالت کی اپنی ویب سائٹ کھولیں اور وکیل، فریق یا مقدمہ نمبر سے کاز لسٹ تلاش کریں۔ ہر ہائی کورٹ اور پنجاب کی ضلعی عدالتوں کے سرکاری صفحے یہاں موجود ہیں۔",
    publishedAt: "2026-12-25",
    keywords: ["کاز لسٹ", "لاہور ہائی کورٹ کاز لسٹ", "سندھ ہائی کورٹ کاز لسٹ", "آج کی پیشی", "مقدمے کی تاریخ معلوم کرنا", "cause list Urdu"],
    badgeLabel: "رہنمائی 2026",
    content: `
<p>کاز لسٹ عدالت کی وہ فہرست ہے جس میں کسی دن کے لیے مقرر مقدمات، عدالت یا جج اور نمبر درج ہوتے ہیں۔ پاکستان کی ہر ہائی کورٹ اپنی فہرست الگ شائع کرتی ہے۔ نیچے دیے گئے سرکاری صفحے استعمال کریں۔ لاہور، اسلام آباد، سندھ، پنجاب کی ضلعی عدالتوں اور ایبٹ آباد بینچ کے صفحے ہم نے 25 دسمبر 2026 کو کھول کر دیکھے۔</p>

<h2>کاز لسٹ کے سرکاری صفحے</h2>
<div style="overflow-x:auto" tabindex="0" role="region" aria-label="کاز لسٹ کے سرکاری صفحے">
<table style="min-width:600px">
  <thead><tr><th>عدالت</th><th>سرکاری صفحہ</th><th>کیا ملتا ہے</th></tr></thead>
  <tbody>
    <tr><td><strong>لاہور ہائی کورٹ</strong> اور اس کے بینچ</td><td><a href="https://data.lhc.gov.pk/case_management/regular_cause_list" rel="noopener">ریگولر لسٹ</a> اور <a href="https://data.lhc.gov.pk/case_management/urgent_cause_list" rel="noopener">ارجنٹ لسٹ</a></td><td>بینچ، دن، مقدمہ نمبر، فریق یا وکیل سے تلاش</td></tr>
    <tr><td><strong>اسلام آباد ہائی کورٹ</strong></td><td><a href="https://mis.ihc.gov.pk/frmCausLst" rel="noopener">کاز لسٹ</a> اور <a href="https://mis.ihc.gov.pk/frmCseSrch" rel="noopener">مقدمے کی صورتحال</a></td><td>ریگولر، سپلیمنٹری، ارجنٹ اور وکیل کے نام سے لسٹ</td></tr>
    <tr><td><strong>سندھ ہائی کورٹ</strong></td><td><a href="https://sindhhighcourt.gov.pk/causelist.php" rel="noopener">کاز لسٹ</a></td><td>کراچی، سکھر، حیدرآباد، لاڑکانہ اور میرپور خاص</td></tr>
    <tr><td><strong>پشاور ہائی کورٹ</strong></td><td><a href="https://peshawarhighcourt.gov.pk/" rel="noopener">مرکزی نشست</a> اور <a href="https://peshawarhcatd.gov.pk/" rel="noopener">ایبٹ آباد بینچ</a></td><td>ایبٹ آباد کی ویب سائٹ پر روزانہ اور عبوری لسٹ</td></tr>
    <tr><td><strong>بلوچستان ہائی کورٹ</strong></td><td><a href="https://bhc.gov.pk/resources/cause-lists" rel="noopener">کاز لسٹ</a> اور <a href="https://portal.bhc.gov.pk/case-status" rel="noopener">مقدمے کی صورتحال</a></td><td>ہائی کورٹ، بینچ اور ضلعی عدالتیں</td></tr>
    <tr><td><strong>پنجاب کی ضلعی عدالتیں</strong></td><td><a href="https://dsj.punjab.gov.pk/" rel="noopener">ضلعی عدلیہ</a></td><td>پہلے ضلع، پھر عدالت منتخب کریں</td></tr>
  </tbody>
</table>
</div>

<h2>لاہور ہائی کورٹ</h2>
<ol>
  <li>ریگولر کاز لسٹ کھولیں اور <strong>Show Search Form</strong> دبائیں۔</li>
  <li>بینچ منتخب کریں: لاہور، راولپنڈی، ملتان یا بہاولپور۔</li>
  <li>وکیل کا نام، فریق کا نام یا مقدمہ نمبر لکھ کر تلاش کریں۔</li>
  <li>ارجنٹ اور سپلیمنٹری لسٹ بھی دیکھیں۔ یہ الگ ہوتی ہیں، اس لیے ممکن ہے مقدمہ ریگولر لسٹ میں نہ ہو مگر مقرر ہو۔</li>
</ol>
<p>جنوری 2024 میں چار علاقوں کا بینچ بدلا۔ بھکر ملتان بینچ میں، میانوالی اور تحصیل سرائے عالمگیر راولپنڈی بینچ میں، اور لودھراں بہاولپور بینچ میں شامل ہوا۔ آپ کا مقدمہ ان علاقوں کا ہے تو <a href="https://www.dawn.com/news/1802973" rel="nofollow noopener">درست بینچ دیکھ لیں</a>۔</p>

<h2>اسلام آباد ہائی کورٹ اور ضلعی عدالتیں</h2>
<p>ایک ہی ویب سائٹ سب کے لیے ہے۔ کاز لسٹ کے صفحے پر آپ ہائی کورٹ، ضلعی عدالت ایسٹ، ضلعی عدالت ویسٹ یا خصوصی عدالتیں منتخب کر سکتے ہیں۔ وکیل والی لسٹ میں ایک وکیل کے مقدمات نظر آتے ہیں۔</p>
<p>مقدمے کی صورتحال والے صفحے پر مقدمہ نمبر، فریق، ایف آئی آر نمبر یا ڈائری نمبر سے تلاش ہوتی ہے۔ عدالت نے وہاں لکھا ہے کہ صرف موجودہ ہفتے کی تاریخیں حتمی ہیں، بعد کی تاریخیں بدل سکتی ہیں۔</p>

<h2>سندھ ہائی کورٹ</h2>
<p>کاز لسٹ کے صفحے پر ہر شہر کا الگ حصہ ہے۔ کراچی، سکھر، حیدرآباد اور لاڑکانہ کے لیے وکیل کے حساب سے لسٹ بھی موجود ہے۔</p>
<p>عدالت کی اینڈرائیڈ ایپ ہے، اور ایس ایم ایس اور ای میل پر اطلاع دینے کی سروس eCAMS بھی۔ عدالت خود کہتی ہے کہ یہ اطلاع کبھی رک سکتی ہے، اس لیے ہر تاریخ کاز لسٹ یا کیس سرچ میں ضرور دیکھیں۔</p>

<h2>پشاور ہائی کورٹ</h2>
<p>اُس نشست کی ویب سائٹ سے شروع کریں جہاں آپ کا مقدمہ ہے۔ ایبٹ آباد بینچ کی اپنی ویب سائٹ ہے جس پر روزانہ اور عبوری کاز لسٹ، کیس سرچ اور ایف آئی آر سے تلاش موجود ہے۔ عبوری لسٹ بدل سکتی ہے، اس لیے روزانہ والی لسٹ بھی دیکھیں۔</p>

<h2>بلوچستان ہائی کورٹ</h2>
<p>روزانہ کی کاز لسٹ نوٹس بورڈ اور ویب سائٹ پر لگتی ہے۔ مقدمے کی صورتحال والے صفحے پر بینچ، پچھلی پیشی اور اگلی پیشی نظر آتی ہے۔ اگر لسٹ میں آپ کا نام نہ ہو تو عدالت کی ہدایت ہے کہ روسٹر برانچ سے رابطہ کریں۔</p>

<h2>پنجاب کی ضلعی عدالتیں</h2>
<p>ضلعی عدلیہ کی ویب سائٹ کھول کر اپنا ضلع منتخب کریں۔ پھر عدالت چن کر اس کی کاز لسٹ دیکھیں یا مقدمہ تلاش کریں۔</p>

<h2>مقدمہ نہ ملے تو کیا کریں</h2>
<ul>
  <li>دیکھیں کہ بینچ یا شہر درست چنا ہے۔</li>
  <li>صرف مقدمہ نمبر اور سال سے تلاش کریں، پھر صرف ایک فریق کے نام سے۔</li>
  <li>ارجنٹ اور سپلیمنٹری لسٹ دیکھیں۔</li>
  <li>پھر بھی نہ ملے تو عدالت کی برانچ یا ریڈر سے پوچھیں۔ ویب سائٹ معلومات کے لیے ہے، فیصلہ کن عدالت کا اپنا ریکارڈ ہے۔</li>
</ul>

<h2>لسٹ دیکھ کر تاریخ اپنی ڈائری میں لکھیں</h2>
<p>کاز لسٹ صرف یہ بتاتی ہے کہ کیا مقرر ہے۔ آپ کے نوٹس، ضروری کاغذات اور کلائنٹ کی باقی فیس اس میں نہیں ہوتی۔</p>
<ol>
  <li>شام کو لسٹ دیکھیں۔</li>
  <li>ہر تاریخ عدالت کے نام کے ساتھ ڈائری میں لکھیں۔</li>
  <li>پیشی کے بعد عدالت سے نکلنے سے پہلے حکم اور اگلی تاریخ درج کریں۔</li>
</ol>
<p>یہ کام آپ <a href="/sign-up">وکیل ڈائری میں مفت</a> کر سکتے ہیں۔ پیشیاں فون پر تاریخ کی ترتیب سے نظر آتی ہیں، اور آپ تاریخ بدلیں تو کلائنٹ اور ٹیم کو اطلاع جاتی ہے۔ اپنے شہر کا صفحہ دیکھیں: <a href="/ur/lahore">لاہور</a>، <a href="/ur/karachi">کراچی</a>، <a href="/ur/islamabad">اسلام آباد</a>، <a href="/ur/rawalpindi">راولپنڈی</a>، <a href="/ur/multan">ملتان</a>، <a href="/ur/peshawar">پشاور</a> یا <a href="/ur/quetta">کوئٹہ</a>۔</p>

<h2>عام سوالات</h2>
<h3>کاز لسٹ کیا ہوتی ہے؟</h3>
<p>یہ عدالت کی فہرست ہے جس میں کسی دن سنے جانے والے مقدمات، فریق، وکیل اور عدالت یا جج کا نام ہوتا ہے۔</p>
<h3>کیا وکیل کے نام سے کاز لسٹ دیکھی جا سکتی ہے؟</h3>
<p>جی ہاں، لاہور ہائی کورٹ اور اسلام آباد ہائی کورٹ میں۔ سندھ ہائی کورٹ میں کراچی، سکھر، حیدرآباد اور لاڑکانہ کے لیے وکیل کے حساب سے لسٹ موجود ہے۔</p>
<h3>کیا کاز لسٹ دیکھنے کی کوئی فیس ہے؟</h3>
<p>نہیں۔ عدالتوں کی اپنی ویب سائٹ پر لسٹ دیکھنا مفت ہے۔</p>
<h3>کیا وکیل ڈائری خود کاز لسٹ لے آتی ہے؟</h3>
<p>نہیں۔ آپ سرکاری لسٹ دیکھ کر تاریخ محفوظ کرتے ہیں۔ پھر ڈائری اسے آپ کے نوٹس، کاغذات اور فیس کے ساتھ رکھتی ہے۔</p>
`,
  },
  {
    slug: "how-to-become-advocate-pakistan-urdu",
    translation: "how-to-become-advocate-pakistan-bar-council-enrolment",
    image: "/images/blog/judge.svg",
    imageAlt: "پاکستان میں وکیل بننے کی رہنمائی کے لیے جج کی تصویر",
    title: "پاکستان میں وکیل کیسے بنیں: ایل ایل بی کے بعد کے مراحل",
    description:
      "لا گیٹ پاس کریں، دس سال تجربہ رکھنے والے وکیل کے ساتھ چھ ماہ تربیت لیں، بار کونسل کا امتحان اور انٹرویو دیں، پھر بار ایسوسی ایشن کے رکن بنیں۔",
    publishedAt: "2026-12-25",
    keywords: ["وکیل کیسے بنیں", "لا گیٹ", "بار کونسل لائسنس", "وکالت کا لائسنس", "چھ ماہ کی تربیت", "Law GAT Urdu"],
    badgeLabel: "رہنمائی 2026",
    content: `
<p>قانون کی منظور شدہ ڈگری کے بعد آپ لا گیٹ پاس کرتے ہیں، کسی وکیل کے چیمبر میں چھ ماہ تربیت لیتے ہیں، بار کونسل کا تحریری امتحان اور انٹرویو دیتے ہیں اور فیس جمع کراتے ہیں۔ اس کے بعد چھ ماہ کے اندر بار ایسوسی ایشن کی رکنیت لینی ہوتی ہے۔ یہ رہنمائی لیگل پریکٹیشنرز اینڈ بار کونسلز ایکٹ 1973 اور 1976 کے رولز کے مطابق ہے، جن کی نقل میں مئی 2026 تک کی تبدیلیاں شامل ہیں۔</p>

<h2>کون وکیل بن سکتا ہے</h2>
<p>ایکٹ کی دفعہ 26 یہ شرائط رکھتی ہے:</p>
<ul>
  <li>آپ پاکستان کے شہری ہوں یا ریاست جموں و کشمیر سے قومیت رکھتے ہوں۔ بعض غیر ملکی بھی اہل ہیں۔</li>
  <li>عمر کم از کم 21 سال ہو۔</li>
  <li>قانون کی ڈگری ایسی یونیورسٹی سے ہو جسے پاکستان بار کونسل مانتی ہو۔</li>
  <li>پاکستان بار کونسل کی مقرر کردہ تربیت اور امتحان مکمل ہو۔</li>
  <li>انرولمنٹ فیس ادا کی ہو۔</li>
</ul>

<h2>پہلا مرحلہ: لا گیٹ پاس کریں</h2>
<p>لا گیٹ معروضی سوالات کا امتحان ہے جو ہائر ایجوکیشن کمیشن لیتا ہے۔ پاس ہونے کے لیے 100 میں سے 50 نمبر چاہییں۔ رجسٹریشن <a href="https://etc.hec.gov.pk/" rel="noopener">ایچ ای سی کے پورٹل</a> پر ہوتی ہے۔</p>
<p>یہ امتحان تربیت شروع کرنے سے <strong>پہلے</strong> پاس کریں۔ رول 108-C کے مطابق پہلے امتحان ہے، اس لیے اس سے پہلے چیمبر میں گزارا وقت شاید شمار نہ ہو۔</p>
<p><a href="https://propakistani.pk/2026/09/15/how-to-apply-for-hec-law-gat/" rel="nofollow noopener">ستمبر 2026 کی خبر</a> کے مطابق نتیجہ دو سال تک کارآمد ہے اور سات بار امتحان دیا جا سکتا ہے۔ رولز کی جو نقل ہم نے پڑھی اس میں پانچ بار لکھا ہے۔ ایچ ای سی کا تازہ نوٹس ضرور دیکھیں۔</p>

<h2>دوسرا مرحلہ: سینئر وکیل کے ساتھ تربیت</h2>
<ul>
  <li>سینئر کی وکالت کم از کم <strong>دس سال</strong> کی ہو۔</li>
  <li>ایک وکیل ایک وقت میں <strong>تین</strong> سے زیادہ شاگرد نہیں رکھ سکتا۔ شامل ہونے سے پہلے پوچھ لیں۔</li>
  <li>تربیت <strong>مسلسل چھ ماہ</strong> کی ہے۔ ایک سے زیادہ وکیلوں کے ساتھ بھی ہو سکتی ہے، مگر وقفہ نہ آئے۔</li>
  <li>آپ اور سینئر دونوں کے دستخط والی اطلاع، جسے انٹیمیشن کہتے ہیں، تربیت شروع ہونے کے <strong>ایک ماہ</strong> کے اندر بار کونسل کو بھیجنی ہوتی ہے۔</li>
</ul>
<p>بعض غیر ملکی ڈگریوں پر چھ کے بجائے اٹھارہ ماہ کی تربیت لازم ہے۔</p>
<p>فروری 2025 سے شاگردوں کا لباس بھی مقرر ہے: مردوں کے لیے سفید قمیض، سیاہ کوٹ اور میرون ٹائی، اور خواتین کے لیے سیاہ کوٹ کے ساتھ میرون دوپٹہ، شال یا اسکارف۔</p>

<h2>تیسرا مرحلہ: دس مقدمات کا ریکارڈ رکھیں</h2>
<p>آپ کو کم از کم دس ایسے مقدمات کی فہرست دینی ہوتی ہے جن میں آپ نے سینئر کی مدد کی۔ اس پر سینئر کے دستخط ہوں اور ہر مقدمے کی نوعیت لکھی ہو۔ یہ فہرست پہلے ہفتے سے شروع کریں: مقدمے کا نام، نمبر، عدالت، تاریخ اور آپ کا کام۔</p>

<h2>چوتھا مرحلہ: بار کونسل میں درخواست</h2>
<p>جس صوبے میں وکالت کرنی ہو اس کی بار کونسل یا اسلام آباد بار کونسل میں فارم اے پر درخواست دیں۔ رول 108-B کے مطابق یہ کاغذات چاہییں:</p>
<ul>
  <li>تاریخ پیدائش اور ڈگری کا ثبوت</li>
  <li>دس سال پرانے وکیلوں سے کردار کے دو سرٹیفکیٹ</li>
  <li>اپنے خلاف کسی فوجداری یا بدعنوانی کی کارروائی کے بارے میں بیان حلفی</li>
  <li>انرولمنٹ فیس کی رسیدیں</li>
  <li>چھ ماہ میں بار ایسوسی ایشن کا رکن بننے کا اقرار نامہ</li>
  <li>دس مقدمات کی دستخط شدہ فہرست</li>
  <li>پاسپورٹ سائز کی چھ تصدیق شدہ تصویریں</li>
  <li>تعلیم کے بعد لمبا وقفہ ہو تو اس کا بیان حلفی</li>
  <li>ملازمت کی ہو تو آجر کا سرٹیفکیٹ</li>
  <li>فارم بی پر سینئر کا تربیتی سرٹیفکیٹ</li>
  <li>لا گیٹ کا نتیجہ</li>
</ul>
<p>فیس بدلتی رہتی ہے اور ہر کونسل کی الگ ہے، اس لیے موجودہ رقم اپنی کونسل سے پوچھیں۔</p>

<h2>پانچواں مرحلہ: تحریری امتحان اور انٹرویو</h2>
<p>رولز کے مطابق تحریری امتحان اور انٹرویو ہر تین ماہ بعد ہوتے ہیں۔ ہر پرچے میں 50 فیصد نمبر چاہییں۔ مضامین یہ ہیں:</p>
<ol>
  <li>ضابطہ دیوانی</li>
  <li>ضابطہ فوجداری</li>
  <li>قانون شہادت</li>
  <li>آئین پاکستان</li>
  <li>لیگل پریکٹیشنرز اینڈ بار کونسلز ایکٹ 1973 اور اس کے رولز</li>
  <li>پیشہ ورانہ آداب</li>
</ol>
<p>امتحان میں قوانین کی سادہ کتابیں دی جاتی ہیں، اس لیے یہ بھی سیکھیں کہ کون سی بات کہاں لکھی ہے۔</p>

<h2>چھٹا مرحلہ: بار ایسوسی ایشن کی رکنیت</h2>
<p>لائسنس ملنے کے بعد اپنے علاقے کی بار ایسوسی ایشن میں درخواست دیں۔ چھ ماہ میں درخواست نہ دی تو رول 108-L کے تحت انرولمنٹ سرٹیفکیٹ خود بخود معطل ہو جاتا ہے۔</p>

<h2>ہائی کورٹ میں کب پیش ہو سکتے ہیں</h2>
<p>دفعہ 27 کے مطابق ماتحت عدالتوں میں <strong>دو سال</strong> وکالت کے بعد آپ ہائی کورٹ کے وکیل بن سکتے ہیں۔ سپریم کورٹ کی شرائط الگ ہیں۔</p>

<h2>پہلے دن سے اپنی ڈائری رکھیں</h2>
<p>جس مقدمے میں مدد کریں، اسے اگلی تاریخ اور عدالت کے حکم کے ساتھ محفوظ کرتے جائیں۔ دس مقدمات کی فہرست خود تیار ہو جائے گی اور وکالت شروع کرتے وقت آپ کا ریکارڈ ترتیب میں ہو گا۔</p>
<p><a href="/sign-up">وکیل ڈائری مفت ہے</a> اور فون پر اردو اور انگریزی دونوں میں چلتی ہے۔ لائسنس ملنے کے بعد آپ شہر، عدالتوں اور شعبوں کے ساتھ <a href="/ur/for-lawyers">مفت لسٹنگ</a> بھی بنا سکتے ہیں تاکہ کلائنٹ آپ کو ڈھونڈ سکیں۔</p>

<h2>عام سوالات</h2>
<h3>ایل ایل بی کے بعد وکیل بننے میں کتنا وقت لگتا ہے؟</h3>
<p>تقریباً ایک سال کا منصوبہ بنائیں۔ صرف تربیت چھ ماہ کی ہے، اس کے علاوہ لا گیٹ، بار کونسل کے امتحان اور درخواست کے فیصلے کا انتظار بھی ہوتا ہے۔</p>
<h3>کیا لا گیٹ سے پہلے تربیت شروع ہو سکتی ہے؟</h3>
<p>نہیں۔ رول 108-C کے مطابق تربیت اور انٹیمیشن سے پہلے امتحان پاس کرنا لازم ہے۔</p>
<h3>لائسنس کے لیے کتنے مقدمات چاہییں؟</h3>
<p>کم از کم دس مقدمات جن میں آپ نے سینئر کی مدد کی ہو۔ فہرست پر سینئر دستخط کرتے ہیں۔</p>
<h3>کیا ایل ایل ایم والوں کو بھی امتحان دینا ہوتا ہے؟</h3>
<p>رول 108-I پاکستانی یا منظور شدہ یونیورسٹی کے ایل ایل ایم والوں کو تربیت اور امتحان سے چھوٹ دیتا ہے۔ پہلے اپنی بار کونسل سے تصدیق کر لیں۔</p>

<h2>حوالے</h2>
<ul>
  <li><a href="https://www.pakistanbarcouncil.org/storage/acts/Bar%20Council%20Rules.pdf" rel="noopener">پاکستان لیگل پریکٹیشنرز اینڈ بار کونسلز رولز 1976</a>، رول 108-A تا 108-L</li>
  <li>لیگل پریکٹیشنرز اینڈ بار کونسلز ایکٹ 1973، دفعہ 26 اور 27</li>
</ul>
<p>25 دسمبر 2026 کو دیکھا گیا۔ رولز بدلتے رہتے ہیں، اس لیے درخواست سے پہلے ہر مرحلہ اپنی بار کونسل سے معلوم کر لیں۔</p>
`,
  },
  ...LEGAL_POSTS,
  {
    slug: "cda-demolition-rights-e-12-f-12-g-12-islamabad",
    image: "/images/blog/cda-demolition-rights-islamabad.webp",
    imageAlt: "Illustration of houses beside an excavator with the Margalla Hills behind",
    title: "CDA Demolition Notice in E-12, F-12 or G-12: Know Your Rights",
    description:
      "What CDA must do before demolishing a building in Islamabad, who gets compensation in E-12, F-12 and G-12, and the steps to take when a notice or bulldozer arrives.",
    publishedAt: "2026-12-23",
    keywords: [
      "CDA demolition rights",
      "CDA notice Islamabad",
      "E-12 affectees compensation",
      "F-12 G-12 FGEHA award",
      "built-up property award",
      "CDA Ordinance section 49-C",
      "Islamabad High Court stay order demolition",
    ],
    badgeLabel: "Property Rights",
    content: `
<h1>CDA Demolition Notice in E-12, F-12 or G-12: Know Your Rights</h1>

<p>CDA has been demolishing structures across Islamabad this year, from Noorpur Shahan in April to G-7 and the F sectors in December. If you own, rent or live on land in <strong>E-12, F-12 or G-12</strong>, this guide explains what the law lets you do.</p>

<p><strong>The short answer:</strong> CDA has wide powers, but the law requires written orders, time to comply and a hearing. If your land or house was acquired, you may also be owed compensation, even decades later. What you can claim depends on how you hold the property.</p>

<p><em>As of 23 December 2026, we found no reliable news report of a new CDA demolition drive in E-12, F-12 or G-12 this month. Check any forwarded message with CDA or a lawyer before acting on it.</em></p>

<h2>If a Notice or Bulldozer Arrives Today</h2>

<ol>
  <li><strong>Ask for the written order.</strong> Photograph every page. Note the section of law, the date, the deadline and who signed it.</li>
  <li><strong>Record the property.</strong> Film every room, the boundary walls and the meters, with the date visible. Keep copies away from the house.</li>
  <li><strong>Reply in writing before the deadline.</strong> State your title or possession, attach copies and ask for a personal hearing. Get a stamped receiving copy.</li>
  <li><strong>Call a lawyer the same day.</strong> A stay order is far more useful before demolition than after it.</li>
  <li><strong>Move people, papers and valuables to safety.</strong></li>
  <li><strong>Do not block or fight the officials.</strong> After the Noorpur Shahan clashes in April 2026, police registered a case against about 350 people, including under the Anti-Terrorism Act.</li>
</ol>

<h2>First Check Who Controls Your Sector</h2>

<table>
  <thead>
    <tr><th>Sector</th><th>Background</th><th>Write to</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>E-12</strong></td>
      <td>CDA allotted plots here in 1988 and 1989, but development stalled for decades because landowners had not been compensated.</td>
      <td>CDA: Land and Rehabilitation Directorate, and Deputy Commissioner CDA</td>
    </tr>
    <tr>
      <td><strong>F-12 and G-12</strong></td>
      <td>CDA announced the land awards on 28 April 1985. The government later handed both sectors to the Federal Government Employees Housing Authority (FGEHA). In 2021 a cabinet committee decided to set the old award aside so that FGEHA could issue a fresh one.</td>
      <td>Both FGEHA and CDA. Ask each in writing which award covers your khasra number.</td>
    </tr>
  </tbody>
</table>

<p>FGEHA has also carried out demolitions in G-12 itself, including in March 2024. So check whose name is on your notice. FGEHA works under its own 2020 Act, so an FGEHA notice may rely on different sections from the CDA ones below.</p>

<h2>What CDA Must Do Before Demolishing</h2>

<p>The section number on the notice matters, because each one carries different safeguards. These come from the <strong>CDA Ordinance, 1960</strong>.</p>

<table>
  <thead>
    <tr><th>Section</th><th>When it is used</th><th>Your safeguard</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>49-C</strong></td>
      <td>Building or land use that breaks CDA rules</td>
      <td>A written order with a time limit. If you do not comply, you must still get a chance to be heard before CDA demolishes. CDA can then recover its costs from the person responsible.</td>
    </tr>
    <tr>
      <td><strong>49-B</strong></td>
      <td>Unauthorised occupation of land that belongs to CDA</td>
      <td>Fifteen days' notice before eviction</td>
    </tr>
    <tr>
      <td><strong>27 and 28</strong></td>
      <td>Acquiring private land</td>
      <td>Public notice, plus notice to the occupier. At least ten days to appear and make your claim, then an inquiry and an award.</td>
    </tr>
    <tr>
      <td><strong>33</strong></td>
      <td>Urgent acquisition</td>
      <td>At least 24 hours' notice before taking a building, or longer if you reasonably need it to move your belongings</td>
    </tr>
    <tr>
      <td><strong>20</strong></td>
      <td>Removing buildings to carry out a CDA scheme</td>
      <td>A hearing, and your objections must be considered. This does not apply inside the "Capital Site", so ask your lawyer whether your land falls within it.</td>
    </tr>
  </tbody>
</table>

<p>Section 49-C does not fix a number of days. In one June 2025 notice to a housing scheme, CDA gave fifteen. If your deadline is too short to respond, say so in your written reply.</p>

<h2>Compensation: What the Courts Have Said</h2>

<p>The Constitution protects property under <strong>Articles 23 and 24</strong>. The State can take private property only for a public purpose, under a law that provides for compensation. Two rulings matter most here.</p>

<h3>Islamabad High Court, 14 June 2021 (W.P. 244 of 2018)</h3>

<p>This judgment decided a group of petitions, including one from E-12 plot allottees. The court held that:</p>

<ul>
  <li>people whose claims CDA has already accepted have a constitutional right to compensation without further delay;</li>
  <li>market values in awards announced before 2010 are out of date and must be reassessed;</li>
  <li>CDA should deal with affected people directly, not through agents or power of attorney holders;</li>
  <li>the rights of the E-12 allottees who paid for plots and never got possession were also violated.</li>
</ul>

<h3>Federal Constitutional Court, 12 November 2026</h3>

<p>According to Dawn, the court ordered CDA to decide the compensation and rehabilitation claims of <strong>all outstanding claimants within six months</strong>, after hearing them. It said delay, lack of funds or internal procedure is no excuse for not paying compensation that has been lawfully determined. It also said a plot can be claimed only where the law actually gives you that right.</p>

<p>Counted from the date of the ruling, six months ends around <strong>12 May 2027</strong>. If you have an old claim, put it in writing now. The report names E-12 but not F-12 or G-12, so people in those two sectors should ask a lawyer how the order applies to them.</p>

<h2>Which Situation Is Yours?</h2>

<table>
  <thead>
    <tr><th>Your position</th><th>What you may be able to claim</th><th>Key papers</th></tr>
  </thead>
  <tbody>
    <tr>
      <td>Original landowner or legal heir</td>
      <td>Unpaid or reassessed compensation, and rehabilitation benefits if you qualify</td>
      <td>Fard, mutation, award copy, succession papers, CNIC</td>
    </tr>
    <tr>
      <td>Owner of a house on acquired land</td>
      <td>A built-up property (BuP) award, which is separate from the land award</td>
      <td>BuP survey entry, old utility bills, dated photos, satellite images</td>
    </tr>
    <tr>
      <td>Plot allottee</td>
      <td>Possession and development of the plot</td>
      <td>Allotment letter, payment receipts</td>
    </tr>
    <tr>
      <td>Bought on stamp paper or a token</td>
      <td>Often a claim against the seller only. Once an award is made, the land belongs to CDA, so a later sale may give you no title.</td>
      <td>Agreement, payment proof, seller's CNIC</td>
    </tr>
    <tr>
      <td>Tenant</td>
      <td>Notice and time to move. Refund of advance rent and security is a matter between you and the landlord.</td>
      <td>Rent agreement, receipts</td>
    </tr>
    <tr>
      <td>Living there with no title</td>
      <td>Notice and lawful procedure. This does not make you the owner, and compensation is not automatic.</td>
      <td>CNIC address, utility bills, any survey record</td>
    </tr>
  </tbody>
</table>

<p>Having a gas or electricity meter helps prove how long you have lived there. It does not prove ownership or an approved building plan.</p>

<h2>Where to Take Your Case</h2>

<ol>
  <li><strong>The office that issued the notice.</strong> File your reply and ask for a hearing.</li>
  <li><strong>Appeal against an award.</strong> Under section 36, an appeal goes to the Commissioner within <strong>fifteen days</strong> of the award or order. If you are late, ask a lawyer about a review, but note that a review generally cannot increase the compensation.</li>
  <li><strong>Islamabad High Court.</strong> A writ petition under Article 199 can challenge action taken without lawful authority, notice or a hearing. Your lawyer can ask for an urgent stay in the same petition.</li>
  <li><strong>Civil court.</strong> This suits disputes over title or against a seller. Section 49-E limits cases against CDA, though courts have stepped in where officials acted outside the law.</li>
</ol>

<p>A stay is not guaranteed. The court will look at your papers, how quickly you came and whether you told it everything, including earlier payments or plots your family received.</p>

<h2>Mistakes That Damage a Good Case</h2>

<ul>
  <li>Ignoring a notice because "nothing ever happens".</li>
  <li>Handing original documents to an agent. Give copies only.</li>
  <li>Signing a blank paper, or a power of attorney you have not read.</li>
  <li>Building more rooms after a notice, or to increase a claim.</li>
  <li>Buying a "file" or house in an acquired sector without checking the award and title with CDA or FGEHA.</li>
  <li>Hiding that a parent or grandparent was already compensated.</li>
</ul>

<h2>Questions People Ask</h2>

<h3>Can CDA demolish my house without any notice?</h3>
<p>The sections above all require notice or a hearing in some form. If you received neither, that is a strong point to raise in the High Court. If CDA says a notice was served or published earlier, ask for proof.</p>

<h3>My house is already demolished. Is it too late?</h3>
<p>Not always. You may still claim compensation that was due, or challenge the way it was done. Gather photos, witness names and your notice, and see a lawyer quickly.</p>

<h3>We were paid in the 1980s. Can we claim again?</h3>
<p>It depends on what was paid and what the award promised. In December 2026, CDA told the Islamabad High Court that some claimants were not eligible because their ancestors had already been paid. The court gave CDA two weeks to comply with its earlier directions. Get your award and payment record before you file.</p>

<h2>Sources</h2>

<ul>
  <li><a href="https://www.cda.gov.pk/Assets/pdf/cdaordinance1960.pdf" target="_blank" rel="noopener noreferrer">CDA Ordinance, 1960 (CDA website)</a></li>
  <li><a href="https://mis.ihc.gov.pk/attachments/judgements/84476/1/w.p._no._244-2018._final._637598862108727049.pdf" target="_blank" rel="noopener noreferrer">Islamabad High Court, W.P. 244 of 2018</a></li>
  <li><a href="https://www.dawn.com/news/2044100" target="_blank" rel="noopener noreferrer">Dawn, 13 November 2026: Federal Constitutional Court ruling</a></li>
  <li><a href="https://www.dawn.com/news/2051703" target="_blank" rel="noopener noreferrer">Dawn, 17 December 2026: High Court hearing on rehabilitation benefits</a></li>
  <li><a href="https://www.dawn.com/news/1992097" target="_blank" rel="noopener noreferrer">Dawn, 16 April 2026: Noorpur Shahan operation</a></li>
  <li><a href="https://www.dawn.com/news/2053110" target="_blank" rel="noopener noreferrer">Dawn, 23 December 2026: G-7 and F sector operations</a></li>
  <li><a href="https://www.zameen.com/news/fgeha-issue-fresh-award.html" target="_blank" rel="noopener noreferrer">Zameen News, January 2022: fresh award for F-12 and G-12</a></li>
  <li><a href="https://www.nation.com.pk/25-Mar-2024/fgeha-launches-operations-against-illegal-construction-in-g-12" target="_blank" rel="noopener noreferrer">The Nation, 25 March 2024: FGEHA operation in G-12</a></li>
</ul>

<p><em>This article is general information, not legal advice. Laws, policies and court orders change, and we relied on news reports for the Federal Constitutional Court ruling. Show your own notice and papers to a qualified advocate before you act.</em></p>
`,
  },
  {
    slug: "property-damage-rain-pakistan-who-to-contact-claim-cda-society-plaza",
    image: "/images/blog/documents.svg",
    imageAlt:
      "Property damage claim documents after rain and flooding in Pakistan",
    title:
      "Property Damaged by Rain or Flooding? Who to Contact and Where to Claim in Pakistan",
    seoTitle: "Rain or Flood Damage in Pakistan: Who to Contact and Claim",
    description:
      "Who to contact after rain or storm damage in Pakistan: CDA, housing societies, plaza shops, landlords and insurers, and the forums where you can claim.",
    publishedAt: "2026-09-02",
    keywords: [
      "property damage rain Pakistan",
      "CDA complaint flooding",
      "housing society damage claim",
      "plaza shop rain damage",
      "landlord tenant Pakistan rain damage",
      "property law Pakistan",
      "consumer protection Pakistan",
    ],
    badgeLabel: "Property Guide",
    content: `
<h1>Property Damaged by Rain or Flooding? Who to Contact and Where to Claim in Pakistan</h1>

<p>Heavy monsoon rain, urban flooding, roof leakage, blocked drains, and seepage can damage homes, shops, vehicles, and belongings within hours. After the water recedes, the same question comes up everywhere — from Islamabad's CDA sectors to private housing societies and commercial plazas:</p>

<blockquote>
  <p><strong>Who is responsible, whom do I complain to, and where can I legally claim compensation?</strong></p>
</blockquote>

<p>This guide explains what Pakistani law generally provides, who to contact first depending on where your property is located, and the forums where a formal claim can be pursued.</p>

<h2>What Does Pakistani Law Say?</h2>

<p>Pakistan does not have one single "rain damage act." Claims usually fall under a combination of:</p>

<ul>
  <li><strong>Contract law</strong> — lease agreements, sale agreements, builder warranties, and society bylaws determine who must maintain roofs, drains, and common areas.</li>
  <li><strong>Tort / negligence</strong> — if someone's failure to maintain drainage, construction, or infrastructure caused foreseeable damage, they may be liable in a civil suit for compensation.</li>
  <li><strong>Specific Relief Act, 1877</strong> — for injunctions or orders to stop ongoing leakage, illegal construction affecting drainage, or obstruction of natural water flow.</li>
  <li><strong>Transfer of Property Act, 1882</strong> — relevant where ownership, easements, or maintenance obligations between co-owners or neighbours are disputed.</li>
  <li><strong>Provincial building control and development authority regulations</strong> — CDA in Islamabad, LDA in Lahore, KDA in Karachi, and similar bodies regulate approved construction, drainage plans, and unauthorized building.</li>
  <li><strong>Cooperative Societies / housing society laws</strong> — societies registered under provincial cooperative or housing society legislation must maintain common infrastructure under their bylaws.</li>
  <li><strong>Consumer protection laws</strong> — where a builder, developer, or service provider sold defective construction or failed to deliver what was promised, provincial consumer protection commissions may offer a faster remedy.</li>
  <li><strong>Insurance contracts</strong> — if you hold fire, property, or comprehensive insurance covering flood or rain damage, the insurer's policy terms govern the first claim.</li>
</ul>

<p><strong>Important:</strong> rain itself is usually treated as a natural event. You generally cannot sue the government simply because it rained heavily. Liability arises when a specific person, builder, landlord, society, plaza management, or authority failed in a legal duty — poor drainage design, blocked nullah, defective roof, illegal construction, or neglected maintenance — and that failure caused or worsened your loss.</p>

<h2>First Steps (Do This Before Filing Any Case)</h2>

<p>These steps strengthen every type of claim — CDA complaint, society grievance, or court case:</p>

<ol>
  <li><strong>Document the damage immediately</strong> — photos, videos, date and time stamps, water level marks, damaged items list.</li>
  <li><strong>Preserve evidence</strong> — do not discard damaged goods until photographed and valued; keep receipts where possible.</li>
  <li><strong>Send a written notice</strong> — by WhatsApp (with read receipt), registered post, or email to the party you believe is responsible (landlord, builder, society office, plaza management, neighbour). State what happened, what was damaged, and what relief you want within a reasonable deadline (often 7–15 days).</li>
  <li><strong>Check your insurance policy</strong> — many home and shop policies exclude "flood" but cover "rainwater ingress" or "storm damage." Read exclusions carefully and notify the insurer within the time limit stated in the policy.</li>
  <li><strong>Get a surveyor's or engineer's report</strong> — for serious structural damage, a licensed engineer's report on cause (blocked drain, defective waterproofing, illegal basement, etc.) is valuable in court and before authorities.</li>
  <li><strong>Keep a complaint diary</strong> — note every call, visit, and response from CDA, society, or management.</li>
</ol>

<h2>If Your Property Is in a CDA Area (Islamabad)</h2>

<p>For properties in Islamabad Capital Territory under the <strong>Capital Development Authority (CDA)</strong>, the correct forum depends on <em>what</em> caused the damage:</p>

<h3>Damage from public roads, drains, or nullahs</h3>
<p>If flooding came from a blocked CDA drain, overflowing nullah, broken roadside drain, or failure to desilt infrastructure before monsoon, lodge a complaint with:</p>
<ul>
  <li><strong>CDA Environment / Engineering Directorate</strong> — drainage and infrastructure complaints</li>
  <li><strong>CDA Directorate of Municipal Administration (DMA)</strong> — sanitation and local municipal issues</li>
  <li><strong>CDA online complaint portal or helpline</strong> — keep the complaint reference number</li>
</ul>
<p>For serious recurring flooding affecting multiple residents, affected persons can also approach the <strong>Islamabad Ombudsman</strong> or file a <strong>public-interest petition</strong> before the Islamabad High Court if official inaction persists after repeated notices.</p>

<h3>Damage inside your house or plot (private property)</h3>
<p>CDA generally does <strong>not</strong> pay for damage inside a private house unless its own infrastructure failure directly caused it. Inside the boundary wall, responsibility usually lies with:</p>
<ul>
  <li><strong>The owner</strong> — for maintenance of the structure</li>
  <li><strong>The builder/developer</strong> — if latent construction defects or false promises are proven within warranty or agreement period</li>
  <li><strong>The landlord</strong> — if you are a tenant and the lease makes the landlord responsible for structural repairs</li>
  <li><strong>A neighbour</strong> — if illegal construction, raised plinth, or blocked natural flow caused water to enter your property (civil suit + CDA building control complaint for unauthorized construction)</li>
</ul>

<h3>CDA housing schemes (e.g. sector housing, approved sub-divisions)</h3>
<p>Check whether your scheme has a <strong>Residents Welfare Association (RWA)</strong> or management body. They often handle internal streets and local drainage. CDA handles master drainage and main infrastructure. Complaints may need to go to <strong>both</strong> if the cause is unclear.</p>

<h2>If Your Property Is in a Private Housing Society</h2>

<p>Housing societies — whether in Lahore, Karachi, Rawalpindi, or elsewhere — operate under their <strong>registered bylaws</strong> and provincial cooperative or housing society law. The society management committee is usually responsible for:</p>
<ul>
  <li>Main internal roads and drainage within the society</li>
  <li>Common parks, boundary walls, and shared utilities</li>
  <li>Maintenance of infrastructure promised at the time of plot/house sale</li>
</ul>

<h3>Whom to contact</h3>
<ol>
  <li><strong>Society management office / secretary</strong> — written complaint first</li>
  <li><strong>Housing society general body meeting</strong> — escalate if management ignores the complaint</li>
  <li><strong>Provincial Registrar of Cooperative Societies</strong> — if management is negligent or misusing funds meant for maintenance</li>
  <li><strong>Development authority</strong> (LDA, RDA, KDA, etc.) — for illegal construction or master-plan drainage issues affecting the society</li>
  <li><strong>Builder/developer</strong> — if the society is still under developer control or a defect liability period applies</li>
</ol>

<h3>Can you claim compensation from the society?</h3>
<p>Yes, if bylaws or negligence impose a duty and the society breached it — for example, failing to clean storm drains despite collecting maintenance charges. Remedies include:</p>
<ul>
  <li>Internal society arbitration or general body resolution (if bylaws allow)</li>
  <li><strong>Civil suit for damages</strong> against the society through its office-bearers</li>
  <li><strong>Consumer protection complaint</strong> against the developer if you purchased from a builder who guaranteed infrastructure that was never properly delivered</li>
</ul>

<h2>If You Run a Shop in a Plaza or Commercial Building</h2>

<p>Commercial tenants face a different set of rules. Your first document is the <strong>lease agreement</strong>.</p>

<h3>Read the lease — who maintains the roof and drains?</h3>
<p>Most plaza leases place:</p>
<ul>
  <li><strong>Structural repairs, roof, external walls, main drainage</strong> — on the <strong>building owner / plaza management</strong></li>
  <li><strong>Interior fit-out, shop front, internal wiring below the slab</strong> — on the <strong>tenant</strong></li>
</ul>
<p>If rainwater entered because the <strong>roof or common drain</strong> was neglected, the landlord or plaza management is typically responsible — not the shop tenant.</p>

<h3>Whom to contact in a plaza</h3>
<ol>
  <li><strong>Plaza management / owners' association</strong> — immediate written complaint</li>
  <li><strong>Building owner (if different from management)</strong> — copy of notice</li>
  <li><strong>Shop insurance provider</strong> — stock and equipment may be covered even if structure is the landlord's duty</li>
  <li><strong>Local building control authority</strong> — if illegal encroachments or blocked emergency exits and drains contributed to damage</li>
  <li><strong>Rent Controller / civil court</strong> — if landlord refuses repairs or deducts damage from security deposit unfairly</li>
</ol>

<h3>Stock and business loss</h3>
<p>Tenants can often claim:</p>
<ul>
  <li><strong>Repair of landlord's property</strong> — against landlord/management</li>
  <li><strong>Destroyed inventory and equipment</strong> — through business insurance; alternatively against the negligent party if uninsured</li>
  <li><strong>Loss of business income</strong> — harder to prove; requires evidence of direct causation and duration of closure</li>
</ul>

<h2>Landlord vs Tenant: Who Pays for Rain Damage?</h2>

<p>This is one of the most common disputes. General principles under Pakistani lease practice (subject to your written agreement):</p>

<table>
  <thead>
    <tr>
      <th>Issue</th>
      <th>Usually responsible</th>
      <th>Notes</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Roof leakage, structural cracks, main walls</td>
      <td>Landlord / owner</td>
      <td>Unless tenant caused damage</td>
    </tr>
    <tr>
      <td>Blocked society or plaza common drain</td>
      <td>Society / plaza management</td>
      <td>Not the individual tenant alone</td>
    </tr>
    <tr>
      <td>Tenant's furniture, stock, appliances</td>
      <td>Tenant (or tenant's insurer)</td>
      <td>Unless landlord's negligence caused loss</td>
    </tr>
    <tr>
      <td>Defective construction by builder</td>
      <td>Builder / developer</td>
      <td>During agreed defect liability period</td>
    </tr>
    <tr>
      <td>Neighbour's illegal construction diverting water</td>
      <td>Neighbour</td>
      <td>Civil suit + authority complaint</td>
    </tr>
  </tbody>
</table>

<p><strong>Always check your written lease first.</strong> A valid clause allocating responsibility will generally be enforced unless it is clearly unfair or contrary to mandatory law.</p>

<h2>Where to File a Legal Claim</h2>

<p>If complaints and notices fail, these are the usual forums:</p>

<h3>1. Civil court (suit for damages)</h3>
<p>File before the <strong>District Court</strong> (or Civil Judge court with pecuniary jurisdiction) against the person or entity whose negligence caused loss. You can claim:</p>
<ul>
  <li>Cost of repairs</li>
  <li>Value of destroyed goods</li>
  <li>Temporary alternative accommodation (in some cases)</li>
  <li>Injunction to stop ongoing seepage or illegal construction</li>
</ul>
<p>Limitation: generally <strong>three years</strong> from when the cause of action arose under the Limitation Act, 1908 — but act quickly while evidence is fresh.</p>

<h3>2. Consumer protection commission</h3>
<p>Against a <strong>builder, developer, or service provider</strong> who sold defective construction or failed to provide promised amenities (drainage, waterproofing, parking, etc.). Provincial commissions (e.g., Islamabad, Punjab, Sindh) offer a relatively faster process for qualifying complaints.</p>

<h3>3. Rent Controller</h3>
<p>For landlord–tenant disputes about repairs, withholding of deposit, or refusal to maintain the premises during tenancy.</p>

<h3>4. Development authority / CDA / building control</h3>
<p>Not a compensation court, but essential for:</p>
<ul>
  <li>Demolition or sealing of illegal construction affecting drainage</li>
  <li>Orders to desilt drains and nullahs</li>
  <li>Enforcement of approved building plans</li>
</ul>
<p>Use authority orders as evidence in a later civil claim.</p>

<h3>5. Insurance claim</h3>
<p>If covered, this is often the fastest route for stock, equipment, and household goods. Failure to notify the insurer within the policy deadline can bar the claim entirely.</p>

<h2>Evidence That Wins Cases</h2>

<ul>
  <li>Timestamped photos and videos of flooding and damage</li>
  <li>Written complaint and reply (or proof of no reply)</li>
  <li>Engineer's report linking damage to specific cause — not just "it rained"</li>
  <li>Maintenance receipts showing society/plaza collected charges for drainage upkeep</li>
  <li>Lease, allotment letter, or sale agreement showing who bore maintenance duty</li>
  <li>Witness statements from neighbours affected similarly — strengthens negligence claims against authorities or management</li>
  <li>Weather reports for the date (Met Office data) to confirm exceptional rainfall if disputed</li>
</ul>

<h2>Practical Summary: Where You Are Determines Whom You Call</h2>

<table>
  <thead>
    <tr>
      <th>Your situation</th>
      <th>Contact first</th>
      <th>Legal forum if ignored</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>CDA sector — blocked main drain / nullah</td>
      <td>CDA Engineering / DMA + written complaint</td>
      <td>Ombudsman, IHC public-interest litigation, civil suit if direct loss proven</td>
    </tr>
    <tr>
      <td>Housing society — internal flooding</td>
      <td>Society management + general body escalation</td>
      <td>Civil suit against society; Registrar Cooperative Societies; consumer forum vs developer</td>
    </tr>
    <tr>
      <td>Plaza shop — roof leak destroyed stock</td>
      <td>Plaza management + landlord + insurer</td>
      <td>Civil suit against owner/management; Rent Controller for lease disputes</td>
    </tr>
    <tr>
      <td>Rented house — structural leakage</td>
      <td>Landlord in writing</td>
      <td>Rent Controller; civil suit for damages if landlord refuses</td>
    </tr>
    <tr>
      <td>New house — construction defect</td>
      <td>Builder in writing</td>
      <td>Consumer protection commission; civil suit for defect and compensation</td>
    </tr>
  </tbody>
</table>

<h2>Final Advice</h2>

<p>Rain damage claims in Pakistan are rarely solved by a single phone call. The law looks at <strong>duties and causation</strong>: who was responsible for the roof, drain, or nullah; did they neglect that duty; and did that neglect cause your loss. Document everything, put complaints in writing, and match your forum to the responsible party — CDA for public infrastructure, society management for internal scheme drains, plaza owner for commercial roofs, landlord for structural repairs, and civil or consumer courts when negotiation fails.</p>

<p><em>Editorial note: This article is general legal information for awareness and does not constitute legal advice for any specific case. Laws, bylaws, lease terms, and forum procedures vary by province and property type. Consult a qualified advocate with your documents before filing a claim.</em></p>
`,
  },
  {
    slug: "when-uniform-becomes-authority-law-ordinary-pakistanis",
    image: "/images/blog/uniform-authority-rule-of-law-pakistan.webp",
    imageAlt:
      "Scales of justice between a uniformed authority figure and university students in Pakistan",
    title:
      "When the Uniform Becomes the Authority: What Does the Law Mean for Ordinary Pakistanis?",
    seoTitle: "When the Uniform Becomes the Authority: Law in Pakistan",
    description:
      "Omer Farooq examines the Sarhad University incident, police powers, constitutional rights, accountability, and what the rule of law means for ordinary Pakistanis.",
    publishedAt: "2026-08-25",
    keywords: [
      "rule of law Pakistan",
      "constitutional rights Pakistan",
      "police powers Pakistan",
      "student rights Pakistan",
      "authority and accountability",
    ],
    author: "Omer Farooq",
    badgeLabel: "Rule of Law",
    content: `
<h1>When the Uniform Becomes the Authority: What Does the Law Mean for Ordinary Pakistanis?</h1>

<p><strong>Written by Omer Farooq</strong></p>

<p>The recent incident at Sarhad University in Islamabad has raised a question that goes far beyond one university, one group of students, or one uniformed official:</p>

<blockquote>
  <p><strong>In Pakistan, who is actually accountable when the people enforcing authority appear to stand above the law?</strong></p>
</blockquote>

<p>Videos circulating from Sarhad University of Science and Information Technology's Chattha Bakhtawar campus show a uniformed man confronting students, striking a student with what appears to be a stick, becoming involved in a physical confrontation, drawing a pistol and subsequently discharging it into the air. Police officers can then be seen approaching and escorting him away. According to <a href="https://www.dawn.com/news/2024984" rel="noopener noreferrer" target="_blank">reporting by Dawn on August 24, 2026</a>, sources close to the investigation said the security official was taken into custody and could face disciplinary action under military law.</p>

<p>There are still unanswered questions about what happened before the video began, what triggered the confrontation, and exactly what legal authority the individual was exercising. Those questions must be established through an impartial investigation.</p>

<p>But the incident raises a much larger issue:</p>

<p><strong>What happens when ordinary citizens encounter the state—or someone perceived to represent the state?</strong></p>

<h2>The First Question: Who Has Authority?</h2>

<p>This is where the discussion should begin.</p>

<p>A person wearing a military uniform is not automatically transformed into a police officer.</p>

<p>A military officer may have powers under specific laws and circumstances, but wearing a uniform is not itself a source of unlimited authority over civilians.</p>

<p>The same principle applies to police officers.</p>

<p>A police officer has statutory powers. Those powers come from the Constitution, legislation and applicable rules. They are not simply personal powers belonging to the individual wearing the uniform.</p>

<p>This distinction matters enormously.</p>

<p>Because if the principle becomes:</p>

<blockquote>
  <p>“I am wearing a uniform, therefore you must obey whatever I say,”</p>
</blockquote>

<p>then the uniform itself becomes the law.</p>

<p>And that is fundamentally different from the rule of law.</p>

<h2>What Does Pakistani Law Actually Say?</h2>

<p>Pakistan's Constitution establishes important protections for individuals.</p>

<p><a href="https://na.gov.pk/uploads/documents/6926e060076ed_467.pdf" rel="noopener noreferrer" target="_blank">The Constitution of the Islamic Republic of Pakistan</a> provides the right to be treated in accordance with law under Article 4. Article 9 protects life and liberty except in accordance with law. Article 10 provides safeguards concerning arrest and detention, while Article 10A guarantees fair trial and due process.</p>

<p>These provisions are not theoretical decorations.</p>

<p>They exist precisely because the relationship between an individual and the state is unequal.</p>

<p>The state has police.</p>

<p>The state has prisons.</p>

<p>The state has weapons.</p>

<p>The state has investigative institutions.</p>

<p>The ordinary citizen generally has none of these things.</p>

<p>That is why the law places restrictions on the exercise of state power.</p>

<h2>“But Police Can Arrest Without a Warrant”</h2>

<p>This is where many discussions about police powers become confused.</p>

<p>Yes, Pakistani law does allow police to make certain arrests without obtaining a warrant first.</p>

<p><a href="https://pakistancode.gov.pk/pdffiles/administrator7db1e56f0f1d39a6e67573ec6b0944e2.pdf" rel="noopener noreferrer" target="_blank">Section 54 of the Code of Criminal Procedure, 1898</a> provides circumstances in which police may arrest without a warrant. But the existence of a warrantless-arrest power does not mean that police can arrest anybody, at any time, for any reason.</p>

<p>There are legal conditions attached to the power.</p>

<p>And once somebody is arrested, further safeguards apply.</p>

<p>Sections 60 and 61 of the CrPC deal with taking an arrested person before the appropriate authority and restricting detention without a Magistrate's special order beyond the prescribed period.</p>

<blockquote>
  <p><strong>No warrant does not mean no law.</strong></p>
</blockquote>

<p>It means the law itself provides certain circumstances in which a warrant is unnecessary.</p>

<p>That is a very different proposition.</p>

<h2>Stopping Someone Is Not the Same as Arresting Them</h2>

<p>This distinction is also important when discussing students.</p>

<p>There is a significant legal difference between:</p>

<blockquote>
  <p>“Stop for a moment and show me your identification.”</p>
</blockquote>

<p>and</p>

<blockquote>
  <p>“You are being detained and you cannot leave.”</p>
</blockquote>

<p>There is another difference between that and:</p>

<blockquote>
  <p>“You are under arrest.”</p>
</blockquote>

<p>And there is another question entirely when an officer searches someone's bag, vehicle or mobile phone.</p>

<p>Every escalation in state power requires a corresponding legal basis.</p>

<p>The fact that a person is a student does not remove their constitutional rights.</p>

<p>And the fact that the other person is a police officer does not remove the officer's legal obligations.</p>

<h2>The Sarhad University Question</h2>

<p>This brings us back to what happened at Sarhad University.</p>

<p>According to Dawn, students had been protesting over university-related issues when the confrontation occurred. The video shows the uniformed individual approaching the students, a physical confrontation developing, and the individual subsequently drawing and discharging a firearm into the air.</p>

<p>There are competing accounts about what happened before the footage.</p>

<p>Some reports say the official came to the university after a woman associated with the university was allegedly harassed by students. Other accounts primarily present the students' version of the confrontation. These claims require proper investigation rather than assumption.</p>

<p>But even if the students were behaving unlawfully, another question remains:</p>

<p><strong>What was the lawful response?</strong></p>

<p>If students assaulted someone, they can potentially be held accountable.</p>

<p>If students threatened someone, that can potentially have legal consequences.</p>

<p>If students committed an offence, the proper authorities can investigate and prosecute them.</p>

<p>But the existence of possible misconduct by students does not automatically give another person unlimited authority to use force.</p>

<h2>The Firearm Changes the Question Completely</h2>

<p>Once a firearm is introduced, this stops being merely a disagreement between students and university administration.</p>

<p>It becomes a question of use of force and public safety.</p>

<p>A firearm is not simply another means of settling an argument.</p>

<p>The central questions for investigators should therefore include:</p>

<ul>
  <li>Who initiated the physical confrontation?</li>
  <li>What threat was the official facing at the moment the firearm was drawn?</li>
  <li>Was there an immediate threat to life or serious bodily harm?</li>
  <li>Was firing the weapon necessary?</li>
  <li>Where was the weapon pointed?</li>
  <li>How many shots were discharged?</li>
  <li>Who was potentially placed in danger?</li>
  <li>Was the official acting under any official authority?</li>
  <li>Why was an armed security official involved in a civilian university dispute in the first place?</li>
</ul>

<p>The available video cannot answer all of these questions.</p>

<p>That is precisely why an investigation matters.</p>

<h2>And What About the Police?</h2>

<p>This may be the most uncomfortable part.</p>

<p>Videos appear to show police arriving during the incident and subsequently escorting the uniformed individual away. Dawn reported that a senior Islamabad police official later told students that the individual would face strict and swift action under military disciplinary procedures.</p>

<p>But citizens are entitled to ask:</p>

<p><strong>What exactly was the police response?</strong></p>

<p>If an ordinary civilian pulled out a firearm during a confrontation at a university, people would reasonably expect the police to investigate immediately.</p>

<p>So the question should not be:</p>

<blockquote>
  <p>“What institution did he belong to?”</p>
</blockquote>

<p>The question should be:</p>

<blockquote>
  <p><strong>“What does the law require when anyone—civilian, police officer or military officer—uses a firearm in a confrontation involving civilians?”</strong></p>
</blockquote>

<p>That is the standard a functioning rule-of-law system should aspire to.</p>

<h2>The Real Problem: Two Different Standards</h2>

<p>This is where the Sarhad University incident becomes bigger than Sarhad University.</p>

<p>Pakistan does not necessarily suffer from a complete absence of laws.</p>

<p>The Constitution contains fundamental rights.</p>

<p>The CrPC contains arrest and detention procedures.</p>

<p>Courts exist.</p>

<p>Police institutions exist.</p>

<p>Military disciplinary mechanisms exist.</p>

<p>The deeper problem can be unequal application of those rules.</p>

<p>An ordinary citizen may think twice before challenging an officer.</p>

<p>A student may be afraid to question a police officer.</p>

<p>A family may hesitate to file a complaint.</p>

<p>A witness may fear retaliation.</p>

<p>And once people begin believing that the person in uniform receives one standard while the civilian receives another, public confidence in the law begins to disappear.</p>

<h2>A Uniform Should Not Become a Shield</h2>

<p>There is an important principle that should apply to everyone:</p>

<blockquote>
  <p><strong>Authority comes from law—not merely from a uniform.</strong></p>
</blockquote>

<p>A police uniform represents legal authority.</p>

<p>A military uniform represents military service.</p>

<p>Neither should become a personal shield against accountability.</p>

<p>And this principle should apply equally in both directions.</p>

<p>If a student assaults an officer, investigate it.</p>

<p>If a student damages university property, investigate it.</p>

<p>If a student threatens someone, investigate it.</p>

<p>But if an officer assaults a student, that should also be investigated.</p>

<p>If an officer unlawfully threatens civilians, that should be investigated.</p>

<p>If an officer unlawfully uses a firearm, that should be investigated.</p>

<p>The identity of the person should not determine the standard of justice.</p>

<h2>Students Have Rights—But They Also Have Responsibilities</h2>

<p>This discussion should not become an argument that students are automatically innocent.</p>

<p>They are citizens, and citizens have responsibilities.</p>

<p>A protest does not give anyone the right to assault another person.</p>

<p>Freedom of expression does not mean freedom to commit violence.</p>

<p>A disagreement with university management does not justify attacking staff.</p>

<p>The rule of law must work both ways.</p>

<p>But that is exactly why it must work both ways.</p>

<p>If the principle is:</p>

<blockquote>
  <p>“You must obey the law because I have authority,”</p>
</blockquote>

<p>then the person exercising that authority must be held to the law as well.</p>

<h2>The Bigger Question for Pakistan</h2>

<p>The Sarhad University incident should therefore not simply become another viral video that disappears after a few days.</p>

<p>It should lead to a more fundamental discussion:</p>

<p><strong>What does the rule of law actually mean for an ordinary Pakistani?</strong></p>

<p>Does it mean that citizens have rights only when confronting other citizens?</p>

<p>Does it mean that constitutional protections become weaker when the person standing in front of you is wearing a uniform?</p>

<p>Or does it mean that every exercise of state power must ultimately be capable of being justified by law?</p>

<p>The answer should be obvious.</p>

<h2>Justice Cannot Have Two Doors</h2>

<p>Pakistan does not need a system where one set of rules applies to students and another to people with institutional power.</p>

<p>It needs a system where the same fundamental principle applies to everyone:</p>

<ul>
  <li>If you have done nothing wrong, the law should protect you.</li>
  <li>If you have committed an offence, the law should hold you accountable.</li>
  <li>If you are given extraordinary powers because of your position, then the responsibility to exercise those powers lawfully should be greater—not smaller.</li>
</ul>

<p>The Sarhad University incident is therefore not merely about a confrontation between a uniformed security official and students.</p>

<p>It is about something much bigger:</p>

<blockquote>
  <p><strong>Whether the uniform represents the law—or whether, in the eyes of ordinary citizens, the uniform has become bigger than the law.</strong></p>
</blockquote>

<p>And that is a question Pakistan cannot afford to ignore.</p>

<p><em>Editorial note: This article is commentary based on publicly available reporting as of August 25, 2026. Allegations concerning the incident remain subject to investigation. The article provides general legal information and does not constitute legal advice.</em></p>
`,
  },
  {
    slug: "vakeel-diary-free-legal-information-law-shariah-resources",
    image: "/images/blog/vakeel-diary-free-legal-resources.webp",
    imageAlt:
      "Open law book and scales of justice representing accessible legal knowledge in Pakistan",
    title:
      "Vakeel Diary: Free Legal Information, Law, Shariah & Legal Resources for Everyone",
    seoTitle: "Vakeel Diary: Free Legal Information and Resources",
    description:
      "Explore free, accessible information about Pakistani law, family law, Khula, Talaq, Shariah, property, inheritance, criminal law, civil law, and legal rights.",
    publishedAt: "2026-08-13",
    keywords: [
      "Vakeel Diary",
      "Vakil Diary",
      "Wakil Diary",
      "Lawyer Diary",
      "Lawer Diary",
      "free legal information Pakistan",
      "Pakistani law resources",
    ],
    author: "Vakeel Diary",
    badgeLabel: "Free Legal Resources",
    content: `
<h1>Vakeel Diary: Free Legal Information, Law, Shariah &amp; Legal Resources for Everyone</h1>

<p><strong>Vakeel Diary is a free online legal information platform created to make legal knowledge easier to find, understand, and access for everyone.</strong></p>

<p>Whether you are searching for information about <strong>Pakistani law, legal rights, family law, Khula, Talaq, divorce, Shariah, property law, criminal law, civil law, inheritance, child custody, maintenance, business law, employment law, or legal procedures</strong>, Vakeel Diary aims to provide clear and accessible legal information in one place.</p>

<h2>Is Vakeel Diary Free?</h2>
<p><strong>Yes. Vakeel Diary is free for everyone.</strong></p>
<p>You can access our legal articles, educational resources, explanations, and general legal information free of charge.</p>
<p>Our mission is to reduce the barriers people face when trying to understand the law. Legal knowledge should not be difficult to find simply because someone does not have a legal background.</p>

<h2>What Is Vakeel Diary?</h2>
<p>Vakeel Diary is an online platform focused on <strong>legal information, legal education, Pakistani law, family law, Shariah-related legal topics, and practical legal resources</strong>.</p>
<p>The platform is designed for anyone who wants to learn more about the law, understand legal terminology, explore legal procedures, or find general information before speaking with a lawyer.</p>
<p>Our content is intended to be useful for:</p>
<ul>
  <li>Individuals looking for legal information</li>
  <li>Families dealing with legal matters</li>
  <li>Students studying law</li>
  <li>Employees and employers</li>
  <li>Business owners</li>
  <li>Property owners and buyers</li>
  <li>People researching family-law matters</li>
  <li>People looking for information about Khula or divorce</li>
  <li>Anyone wanting to understand their basic legal rights</li>
</ul>

<h2>Legal Information About Pakistan</h2>
<p>For people searching for <strong>Pakistani law and legal information in Pakistan</strong>, Vakeel Diary aims to provide a growing library of accessible resources.</p>
<p>Our topics can include information relating to:</p>
<ul>
  <li>Pakistani laws and legislation</li>
  <li>Family Courts and legal procedures</li>
  <li>Civil law</li>
  <li>Criminal law</li>
  <li>Property law</li>
  <li>Contract law</li>
  <li>Business and corporate law</li>
  <li>Employment and labour law</li>
  <li>Consumer rights</li>
  <li>Inheritance and succession</li>
  <li>Family disputes</li>
  <li>Marriage and divorce</li>
  <li>Legal documents</li>
  <li>Court procedures</li>
  <li>Legal terminology</li>
  <li>Constitutional and fundamental rights</li>
</ul>
<p>The objective is to explain complicated legal subjects in language that ordinary readers can understand.</p>

<h2>Family Law in Pakistan</h2>
<p>Family law is one of the most important areas of legal information for individuals and families.</p>
<p>Vakeel Diary covers topics related to <strong>marriage, divorce, Khula, Talaq, maintenance, child custody, guardianship, Haq Mehr, inheritance, and other family-law issues</strong>.</p>

<h3>What Is Khula?</h3>
<p><strong>Khula is a form of dissolution of marriage initiated by a Muslim wife.</strong></p>
<p>People searching for <strong>Khula in Pakistan</strong>, <strong>Khula procedure</strong>, <strong>Khula law in Pakistan</strong>, or <strong>how to get Khula from a Family Court</strong> often want to understand the legal process and their rights.</p>
<p>Vakeel Diary provides educational information about Khula, including topics such as:</p>
<ul>
  <li>What Khula means</li>
  <li>Khula under Muslim family law</li>
  <li>Khula procedure in Pakistan</li>
  <li>Family Court proceedings for Khula</li>
  <li>Rights of a wife seeking Khula</li>
  <li>Rights and responsibilities of both spouses</li>
  <li>Dower or Haq Mehr in Khula</li>
  <li>Reconciliation proceedings</li>
  <li>Khula and child custody</li>
  <li>Khula and maintenance</li>
  <li>Frequently asked questions about Khula</li>
</ul>
<p>Because the outcome of a particular case depends on its facts and applicable law, information about Khula should not be treated as personalized legal advice.</p>

<h3>Khula and Shariah</h3>
<p>Questions about Khula frequently involve both <strong>Islamic/Shariah principles and Pakistani family law</strong>.</p>
<p>Vakeel Diary aims to explain these subjects separately and clearly so readers can better understand the difference between <strong>Islamic/Shariah principles</strong> and <strong>Pakistani statutory law and judicial practice</strong>.</p>
<p>This distinction is important because religious principles and the legal rules applied by courts may need to be considered from different perspectives.</p>
<p>For questions requiring a religious ruling or interpretation, readers may also wish to consult a qualified Islamic scholar. For questions concerning a specific legal case, a qualified lawyer should be consulted.</p>

<h2>Talaq and Divorce in Pakistan</h2>
<p>Vakeel Diary also provides information about <strong>Talaq, divorce, dissolution of marriage, and Muslim family law in Pakistan</strong>.</p>
<p>Readers may find information about:</p>
<ul>
  <li>What Talaq means</li>
  <li>Divorce under Pakistani law</li>
  <li>Different forms of dissolution of marriage</li>
  <li>Legal procedures relating to divorce</li>
  <li>Notice and documentation requirements</li>
  <li>Rights of spouses after divorce</li>
  <li>Maintenance after separation or divorce</li>
  <li>Child custody and guardianship</li>
  <li>Haq Mehr and marital rights</li>
  <li>Family Court procedures</li>
</ul>
<p>The purpose of these resources is to help readers understand the terminology and general legal framework before seeking professional advice.</p>

<h2>Child Custody and Guardianship</h2>
<p>Child custody can be one of the most difficult family-law matters for a family.</p>
<p>Vakeel Diary aims to provide general information about:</p>
<ul>
  <li>Child custody in Pakistan</li>
  <li>Guardianship</li>
  <li>Rights and responsibilities of parents</li>
  <li>Family Court proceedings</li>
  <li>Factors considered in custody matters</li>
  <li>Maintenance of children</li>
  <li>Questions commonly asked about custody and guardianship</li>
</ul>
<p>Each custody matter is fact-specific, so readers should seek professional legal advice regarding an individual case.</p>

<h2>Maintenance, Haq Mehr and Family Rights</h2>
<p>Family-law resources on Vakeel Diary may also cover <strong>maintenance, Nafaqah, Haq Mehr, marital rights, and financial responsibilities</strong>.</p>
<p>These subjects can involve both legal and religious considerations. Our aim is to explain the terminology and relevant legal concepts in an accessible way.</p>

<h2>Property Law and Inheritance</h2>
<p>Vakeel Diary also aims to provide information about <strong>property law, land disputes, inheritance, succession, wills, and property-related legal procedures</strong>.</p>
<p>Readers may search for information such as:</p>
<ul>
  <li>Property rights in Pakistan</li>
  <li>Property disputes</li>
  <li>Inheritance law</li>
  <li>Succession certificates</li>
  <li>Letters of administration</li>
  <li>Wills and inheritance</li>
  <li>Transfer of property</li>
  <li>Land ownership</li>
  <li>Property documentation</li>
  <li>Legal rights of heirs</li>
  <li>Islamic inheritance principles</li>
</ul>
<p>Where a topic involves both Pakistani law and Islamic inheritance principles, the distinction between the two will be explained where relevant.</p>

<h2>Criminal and Civil Law</h2>
<p>Understanding the difference between <strong>criminal law and civil law</strong> can be confusing for people who have never dealt with the legal system.</p>
<p>Vakeel Diary aims to explain legal concepts in straightforward language, including information about:</p>
<ul>
  <li>Criminal offences</li>
  <li>Criminal proceedings</li>
  <li>Civil disputes</li>
  <li>Legal notices</li>
  <li>Court procedures</li>
  <li>Evidence and documentation</li>
  <li>Legal terminology</li>
  <li>Rights and responsibilities</li>
</ul>

<h2>Business and Employment Law</h2>
<p>Legal questions are not limited to family and property matters.</p>
<p>Vakeel Diary also aims to provide useful information for <strong>business owners, entrepreneurs, employers, employees, freelancers, and professionals</strong>.</p>
<p>Topics may include:</p>
<ul>
  <li>Business law</li>
  <li>Contracts and agreements</li>
  <li>Employment law</li>
  <li>Labour rights</li>
  <li>Workplace issues</li>
  <li>Business disputes</li>
  <li>Company-related legal information</li>
  <li>Commercial agreements</li>
  <li>Legal notices</li>
  <li>General contractual rights and obligations</li>
</ul>

<h2>Frequently Asked Questions About Vakeel Diary</h2>

<h3>Is Vakeel Diary free?</h3>
<p>Yes. <strong>Vakeel Diary is free for everyone</strong> and provides free access to its general legal information and educational resources.</p>

<h3>Does Vakeel Diary provide legal advice?</h3>
<p>Vakeel Diary provides general legal information and educational content. It is not a substitute for personalized legal advice from a qualified lawyer.</p>

<h3>Can I use Vakeel Diary to learn about Pakistani law?</h3>
<p>Yes. Vakeel Diary is designed to provide accessible information about <strong>Pakistani law and legal topics relevant to people in Pakistan</strong>.</p>

<h3>Does Vakeel Diary cover family law?</h3>
<p>Yes. Family-law topics can include <strong>Khula, Talaq, divorce, marriage, maintenance, Haq Mehr, child custody, guardianship, and other family-law matters</strong>.</p>

<h3>Does Vakeel Diary cover Khula?</h3>
<p>Yes. Vakeel Diary provides educational information about <strong>Khula, Khula procedure in Pakistan, Family Court proceedings, and related family-law concepts</strong>.</p>

<h3>Does Vakeel Diary cover Shariah and Islamic law?</h3>
<p>Vakeel Diary can provide educational information discussing <strong>Islamic/Shariah principles in relation to legal topics</strong>, while distinguishing them from Pakistani statutory law and court decisions where appropriate.</p>

<h3>Can Vakeel Diary replace a lawyer?</h3>
<p>No. Online legal information cannot replace professional legal advice. If you have a specific legal problem, court case, dispute, or legal transaction, consult a qualified legal professional.</p>

<h2>Our Mission</h2>
<p>Our mission is simple:</p>
<blockquote>
  <p><strong>Make legal knowledge easier to find.<br />Make legal information easier to understand.<br />Make basic legal resources accessible to everyone.</strong></p>
</blockquote>
<p>Vakeel Diary is being built as a free online destination for people who want to <strong>learn about the law, understand their rights, explore legal procedures, and find reliable general legal information</strong>.</p>
<p>We believe that understanding the law should not be limited to lawyers.</p>
<p><strong>Vakeel Diary — Legal Knowledge, Free for Everyone.</strong></p>
<p><strong>Learn. Understand. Know Your Rights.</strong></p>

<p><em>Disclaimer: The information published on Vakeel Diary is provided for general educational and informational purposes and should not be considered legal advice. Laws, regulations, court decisions, and legal procedures may change, and the application of law depends on the facts and circumstances of each case. For advice regarding a specific legal matter, consult a qualified legal professional.</em></p>
`,
  },
  {
    slug: "how-to-file-divorce-pakistan-2026-guide",
    image: "/images/blog/documents.svg",
    imageAlt: "Divorce procedure and legal documents in Pakistan",
    title: "How to File Divorce in Pakistan – Complete Legal Procedure, Court Process & Draft Applications (2026 Guide)",
    seoTitle: "How to File Divorce in Pakistan: Procedure and Drafts",
    description:
      "A comprehensive 2026 guide on filing divorce in Pakistan, covering Talaq, Khula, court processes, required documents, and sample draft applications.",
    publishedAt: "2026-05-11",
    updatedAt: "2026-12-26",
    canonicalPath: "/guides/how-to-file-divorce-pakistan",
    author: "Lawyer Diary",
    badgeLabel: "Legal Guide 2026",
    content: `
<h1>How to File Divorce in Pakistan – Complete Legal Procedure, Court Process & Draft Applications (2026 Guide)</h1>

<p>Divorce in Pakistan is governed by Islamic principles and statutory family laws, including the <strong>Muslim Family Laws Ordinance 1961</strong> and the <strong>Family Courts Act 1964</strong>. Whether a divorce is initiated through Talaq by the husband or Khula by the wife, the legal process requires proper documentation, notices, reconciliation proceedings, and court compliance.</p>

<p>This comprehensive guide explains:</p>
<ul>
  <li>How to file divorce in Pakistan</li>
  <li>Talaq procedure in Pakistan</li>
  <li>Khula procedure in Pakistan</li>
  <li>Required legal documents</li>
  <li>Court process and timelines</li>
  <li>Sample divorce application drafts</li>
  <li>Important Pakistani divorce judgments</li>
  <li>Rights of wife and children after divorce</li>
</ul>

<p>For the current steps in short form, read our <a href="/guides/how-to-file-divorce-pakistan">divorce guide</a>. To find a family lawyer, search the <a href="/lawyers">lawyer directory</a>.</p>

<h2>Divorce Laws in Pakistan</h2>
<p>Family disputes and marriage dissolution in Pakistan are regulated under:</p>
<ul>
  <li>Muslim Family Laws Ordinance 1961</li>
  <li>Family Courts Act 1964</li>
  <li>West Pakistan Family Courts Rules</li>
</ul>

<p>Under Pakistani law, divorce may occur through:</p>
<ul>
  <li>Talaq by husband</li>
  <li>Khula by wife</li>
  <li>Mutual separation</li>
  <li>Dissolution through court decree</li>
</ul>

<p>Legal compliance is extremely important because an improper divorce procedure may create future legal complications regarding remarriage, maintenance, child custody, and inheritance rights.</p>

<h2>Types of Divorce in Pakistan</h2>

<h3>1. Talaq by Husband</h3>
<p>Under Islamic law and Pakistani family law, a Muslim husband has the right to pronounce Talaq. However, merely saying “Talaq” verbally is not sufficient for complete legal recognition in Pakistan.</p>
<p>The husband must:</p>
<ul>
  <li>Pronounce Talaq</li>
  <li>Send written notice to Union Council</li>
  <li>Notify the wife</li>
  <li>Complete mandatory reconciliation proceedings</li>
</ul>
<p>Failure to comply with Section 7 of the Muslim Family Laws Ordinance may result in penalties and legal disputes.</p>

<h3>2. Khula by Wife</h3>
<p>Khula is the legal right of a Muslim wife to seek dissolution of marriage through Family Court when she can no longer continue marital relations within Islamic limits.</p>
<p>Common grounds for Khula include domestic violence, cruelty, irreconcilable differences, and non-maintenance.</p>

<h2>Step-by-Step Talaq Procedure in Pakistan</h2>
<ol>
  <li><strong>Pronouncement of Talaq:</strong> The husband pronounces Talaq verbally or through written declaration.</li>
  <li><strong>Written Notice to Union Council:</strong> Under Section 7, the husband must send written notice to the Chairman Union Council and the Wife.</li>
  <li><strong>Arbitration and Reconciliation:</strong> The Union Council forms an Arbitration Council to attempt reconciliation. The period generally lasts 90 days.</li>
  <li><strong>Divorce Effectiveness Certificate:</strong> If reconciliation fails, the Union Council issues a Divorce Effectiveness Certificate.</li>
</ol>

<h2>Step-by-Step Khula Procedure in Pakistan</h2>
<ol>
  <li><strong>Filing Khula Suit in Family Court:</strong> The wife files a Khula suit through a family lawyer.</li>
  <li><strong>Court Notices to Husband:</strong> The Family Court issues legal notices to the husband.</li>
  <li><strong>Reconciliation Proceedings:</strong> The judge attempts settlement between spouses (mandatory).</li>
  <li><strong>Decree of Dissolution:</strong> If reconciliation fails, the court grants Khula decree, which is then sent to the Union Council.</li>
</ol>

<h2>Important Divorce Judgments in Pakistan</h2>
<ul>
  <li><strong>Khurshid Bibi v. Muhammad Amin (PLD 1967 SC 97):</strong> Recognized the independent right of Muslim women to obtain Khula through court.</li>
  <li><strong>Kaneez Fatima v. Wali Muhammad (PLD 1993 SC 901):</strong> About notice of Talaq under Section 7 and whether a court can strike that section down. It is not a Khula case.</li>
</ul>

<h2>Sample Talaq Notice Draft in Pakistan</h2>
<pre style="background: #f4f4f4; padding: 15px; border-radius: 8px; border: 1px solid #ddd; overflow-x: auto;">
To,
The Chairman,
Union Council [Area Name]

Subject: Notice of Talaq Under Section 7 of Muslim Family Laws Ordinance 1961

Sir,
I, [Husband Name], son of [Father Name], resident of [Address], hereby notify 
that I have pronounced Talaq upon my wife, [Wife Name], daughter of [Father Name], 
on [Date].

You are requested to initiate reconciliation proceedings according to law.
A copy of this notice has been sent to my wife.

Regards,
[Name]
[Signature]
</pre>

<h2>Sample Khula Petition Draft</h2>
<pre style="background: #f4f4f4; padding: 15px; border-radius: 8px; border: 1px solid #ddd; overflow-x: auto;">
IN THE COURT OF FAMILY JUDGE

Plaintiff: [Mst. Wife Name]
Versus
Defendant: [Husband Name]

SUIT FOR DISSOLUTION OF MARRIAGE ON BASIS OF KHULA

Respectfully Sheweth:
1. That the marriage between the parties was solemnized on [Date].
2. That serious disputes have arisen between the parties.
3. That reconciliation efforts have failed.
4. That the plaintiff cannot live with the defendant within the limits prescribed by Islam.

Prayer:
It is respectfully prayed that decree for dissolution of marriage 
through Khula may kindly be granted.

Plaintiff
Through Counsel
</pre>

<h2>Rights of Wife After Divorce in Pakistan</h2>
<p>After divorce, a wife may claim:</p>
<ul>
  <li>Haq Mehr (dower)</li>
  <li>Maintenance during iddat</li>
  <li>Recovery of dowry articles</li>
  <li>Child maintenance</li>
  <li>Custody rights</li>
</ul>

<h2>Frequently Asked Questions (FAQs)</h2>
<p><strong>Is verbal Talaq legally valid in Pakistan?</strong><br />Verbal Talaq alone is insufficient for complete legal recognition. Written notice to Union Council is mandatory.</p>
<p><strong>Can a wife obtain divorce without husband’s permission?</strong><br />Yes. A wife may seek Khula through Family Court even without the husband’s consent.</p>

<h2>Conclusion</h2>
<p>Divorce in Pakistan requires compliance with statutory legal procedures. Whether through Talaq or Khula, proper legal documentation and court compliance are essential for a valid dissolution.</p>
`,
  },
  {
    slug: "secp-kya-karta-hai-pakistan-mukammal-guide-qawaneen-sections-rules",
    image: "/images/blog/documents.svg",
    imageAlt: "SECP laws and regulations guide illustration",
    title: "SECP کیا کرتا ہے پاکستان میں مکمل گائیڈ قوانین سیکشنز اور رولز",
    seoTitle: "SECP کیا کرتا ہے؟ پاکستان میں مکمل گائیڈ",
    description:
      "پاکستان میں SECP کے کردار، اہم قوانین، سیکشنز، اور ریگولیشنز پر ایک جامع اردو گائیڈ۔",
    publishedAt: "2026-03-28",
    content: `
<div lang="ur" dir="rtl">
  <h1>SECP کیا کرتا ہے پاکستان میں مکمل گائیڈ</h1>

  <h2>تعارف</h2>
  <p>پاکستان میں کاروباری نظام کو قانونی اور منظم رکھنے کے لیے Securities and Exchange Commission of Pakistan یعنی SECP ایک مرکزی کردار ادا کرتا ہے۔ اگر آپ کمپنی رجسٹر کرنا چاہتے ہیں، <strong>case management system</strong> بہتر بنانا چاہتے ہیں، یا <strong>legal document management</strong> کو منظم کرنا چاہتے ہیں تو SECP کے قوانین کو سمجھنا بہت ضروری ہے۔</p>

  <h2>SECP کے اہم کام</h2>
  <p>SECP درج ذیل شعبوں کو ریگولیٹ کرتا ہے:</p>
  <ul>
    <li><strong>کمپنیاں اور کارپوریٹ سیکٹر:</strong> کمپنی رجسٹریشن، سالانہ فائلنگ، اور case management سے متعلق امور</li>
    <li><strong>اسٹاک مارکیٹ:</strong> سرمایہ کاری، بروکرز، اور investor protection</li>
    <li><strong>انشورنس سیکٹر:</strong> انشورنس کمپنیوں اور پالیسی ہولڈرز کے حقوق</li>
    <li><strong>نان بینک فنانشل ادارے:</strong> لیزنگ، mutual funds، اور pension systems</li>
    <li><strong>ریگولیٹری سروس پرووائیڈرز:</strong> آڈیٹرز، ریٹنگ ایجنسیاں، اور corporate compliance</li>
  </ul>

  <h2>اہم قوانین اور سیکشنز</h2>
  <p><strong>Companies Act 2017</strong> کے اہم سیکشنز:</p>
  <ul>
    <li><strong>کمپنی رجسٹریشن:</strong> Sections 10 تا 16 کمپنی کا نام، Sections 17 تا 29 رجسٹریشن، Sections 30 تا 33 رجسٹریشن کے اثرات</li>
    <li><strong>شیئر کیپیٹل:</strong> Sections 68 تا 87 شیئر کیپیٹل، Sections 88 تا 105 شیئر ٹرانسفر</li>
    <li><strong>ڈائریکٹرز اور مینجمنٹ:</strong> Sections 147 تا 181 بورڈ آف ڈائریکٹرز، Sections 182 تا 187 میٹنگز، Sections 197 تا 206 آڈیٹرز</li>
    <li><strong>اکاؤنٹس اور آڈٹ:</strong> Sections 223 تا 237 فنانشل اسٹیٹمنٹس</li>
  </ul>

  <p><strong>SECP Act 1997</strong> اہم پوائنٹس:</p>
  <ul>
    <li>Section 5 اختیارات</li>
    <li>Section 20 ڈیلیگیشن</li>
    <li>Section 29 سزائیں</li>
    <li>Section 30 اپیل</li>
  </ul>

  <h2>اہم ریگولیشنز</h2>
  <ul>
    <li>Companies Incorporation Regulations 2017</li>
    <li>Corporate Governance Regulations 2019</li>
    <li>Public Offering Regulations 2017</li>
    <li>NBFC Regulations 2008</li>
    <li>Insurance Ordinance 2000</li>
  </ul>

  <h2>قانونی کام کو آسان کیسے بنائیں</h2>
  <p>اگر آپ اپنی قانونی پریکٹس کو بہتر بنانا چاہتے ہیں تو آپ کو ایک اچھا <strong>case management system</strong> اور <strong>client management system</strong> استعمال کرنا چاہیے تاکہ آپ اپنے کیسز، کلائنٹس اور دستاویزات کو بہتر طریقے سے manage کر سکیں۔ اس کے ساتھ <strong>legal document management</strong> اپنانا آپ کے ریکارڈ کو زیادہ محفوظ اور قابل تلاش بناتا ہے۔</p>

  <h2>نتیجہ</h2>
  <p>SECP پاکستان میں کاروباری نظام کو محفوظ اور شفاف رکھنے میں اہم کردار ادا کرتا ہے۔ اگر آپ ایک وکیل یا بزنس اونر ہیں تو ان قوانین کو سمجھنا آپ کے لیے بہت ضروری ہے۔</p>
</div>
`,
  },
  {
    slug: "why-use-digital-online-diary-pakistan-lawyers",
    image: "/images/blog/online.svg",
    imageAlt: "Lawyer using a digital diary on laptop and phone",
    title: "Why Pakistani Lawyers Should Use a Digital Online Diary",
    description:
      "Omer Farooq کی رہنمائی: کیوں روایتی رجسٹر اور ڈائری کے بجائے ڈیجیٹل آن لائن لاء ڈائری، خاص طور پر Lawyer Diary، زیادہ محفوظ، تیز اور فائدہ مند ہے۔",
    publishedAt: "2026-03-12",
    author: "Omer Farooq",
    content: `
<div lang="ur" dir="rtl">
  <h1>کیوں پاکستانی وکلاء کو ڈیجیٹل آن لائن ڈائری استعمال کرنی چاہیئے؟</h1>
  <p><strong>تحریر: Omer Farooq</strong></p>

  <h2>1) کاغذی ڈائری گم، پھٹ، یا ضائع ہو سکتی ہے – ڈیجیٹل نہیں</h2>
  <p>روایتی رجسٹر یا ڈائری میں لکھا ہوا شیڈول بارش، سفر، دفتر کی شفٹنگ، یا محض لاپرواہی سے گم ہو سکتا ہے۔ ایک ہی کاپی پر پورا چیمبر، جونیئر، سٹاف، سب کا انحصار ہوتا ہے۔ اگر وہ ڈائری گم ہو جائے تو اگلے دن کی پروسیڈنگ تک یاد کرنا مشکل ہو جاتا ہے کہ کون سی عدالت میں کون سا مقدمہ لگا ہوا ہے۔</p>
  <p>ڈیٹا اگر Lawyer Diary جیسے پلیٹ فارم پر ہو تو کلاؤڈ پر محفوظ رہتا ہے، جہاں سے آپ موبائل، لیپ ٹاپ یا کسی بھی ڈیوائس سے لاگ اِن کر کے دوبارہ دیکھ سکتے ہیں – نہ بارش سے خراب، نہ الماری سے گم۔</p>

  <h2>2) خودکار یاد دہانی – “اوہ آج سماعت تھی” بعد میں خیال نہیں آتا</h2>
  <p>کاغذی ڈائری میں آپ کو خود ہر صفحہ دیکھ کر یاد رکھنا ہوتا ہے کہ اگلے ہفتے کون سی اہم سماعت ہے۔ اگر فون کال، میٹنگ یا سفر میں مصروف ہو جائیں تو تاریخ آنکھ سے نکل جاتی ہے۔</p>
  <p>ڈیجیٹل ڈائری عدالت کی تاریخوں کو کیلنڈر کے ساتھ جوڑ کر ای میل / ان ایپ / آئندہ واٹس ایپ نوٹیفکیشن کے ذریعے یاد دلوا سکتی ہے، تاکہ Cause List اور Personal Diary میں فرق نہ رہے، بلکہ سب ایک جگہ ہو۔</p>

  <h2>3) ایک ہی جگہ: موکل، کیس، فیس اور ہسٹری</h2>
  <p>رجسٹر میں اکثر ایک جگہ مقدمہ نمبر، دوسری جگہ کلائنٹ کا فون، تیسری جگہ فیس کا حساب، اور چوتھی جگہ “نوٹس بنانا ہے” جیسا نوٹ لکھا ہوتا ہے۔ وقت گزرنے پر خود وکیل کو بھی سمجھ نہیں آتی کہ پورا ریکارڈ کہاں ہے۔</p>
  <p>ڈیجیٹل آن لائن ڈائری میں:</p>
  <ul>
    <li>کلائنٹ، مقدمہ، عدالت اور تاریخیں آپس میں لنک ہوتی ہیں،</li>
    <li>فیس اور انوائس اسی جگہ سے نکالی جا سکتی ہے،</li>
    <li>نوٹس اور ڈاکومنٹس بھی اسی Matter سے منسلک رہتے ہیں۔</li>
  </ul>

  <h2>4) ٹیم ورک: جونیئرز اور سٹاف بھی آن بورڈ</h2>
  <p>کاغذی ڈائری عموماً ایک شخص کے پاس ہوتی ہے – اگر وہ دفتر میں نہیں تو باقی سب اندھیرے میں رہتے ہیں۔</p>
  <p>آن لائن ڈائری میں:</p>
  <ul>
    <li>چیمبر کے جونیئر، سٹاف، اور پارٹنرز کو رول بیسڈ ایکسس دی جا سکتی ہے،</li>
    <li>ہر کوئی اپنی ذمہ داری والے کیسز اور تاریخوں کو اپ ٹو ڈیٹ رکھ سکتا ہے،</li>
    <li>آخری وقت پر “ڈائری میرے پاس تھی، میں نہیں آ سکا” والا مسئلہ کم ہو جاتا ہے۔</li>
  </ul>

  <h2>5) انکم، اخراجات اور ٹیکس کے لیے آسان ریکارڈ</h2>
  <p>پاکستان میں اکثر وکلاء کے پاس فیس اور ادائیگیوں کا کوئی مرکزی ریکارڈ نہیں ہوتا۔ سال کے آخر میں “کتنا کمایا، کہاں سے آیا، کتنا بقایا ہے” کا حساب مشکل ہو جاتا ہے، اور ٹیکس فائلنگ میں بھی مشکل پیش آتی ہے۔</p>
  <p>ڈیجیٹل ڈائری + بلنگ سسٹم کی مدد سے:</p>
  <ul>
    <li>ہر انوائس، رسید اور ادائیگی کا ریکارڈ خود بخود محفوظ ہوتا رہتا ہے،</li>
    <li>سال کے آخر میں مجموعی انکم اور بقایاجات چند کلکس میں سامنے آ سکتے ہیں،</li>
    <li>اکاؤنٹنٹ یا ٹیکسیشن لائر کو صاف اور مکمل ڈیٹا دیا جا سکتا ہے۔</li>
  </ul>

  <h2>6) امیج اور پروفیشنلزم</h2>
  <p>آج کا کلائنٹ چاہے کارپوریٹ ہو یا عام شہری – وہ احساس چاہتا ہے کہ اس کا وکیل منظم، وقت کا پابند اور اپ ٹو ڈیٹ ہے۔ جب آپ:</p>
  <ul>
    <li>ٹائم پر یاد دہانی کے ساتھ کال یا میسج کرتے ہیں،</li>
    <li>فیصلوں اور اگلی تاریخوں کا ریکارڈ ترتیب سے سناتے ہیں،</li>
    <li>پروفیشنل انوائس بھیجتے ہیں،</li>
  </ul>
  <p>تو خود بخود آپ کی قدر اور فیس دونوں بڑھتے ہیں – اور یہ سب تبھی ممکن ہے جب آپ کا اپنا سسٹم مضبوط ہو، جو کاغذی رجسٹر سے مشکل اور ڈیجیٹل ڈائری سے آسان ہے۔</p>

  <h2>Lawyer Diary کیوں؟</h2>
  <p>پاکستانی وکلاء کے لیے خاص بات یہ ہے کہ بہت سی بین الاقوامی یا ہندوستانی ایپس ہمارے عدالتوں، کرنسی، یا عملی مسائل کے مطابق نہیں بنتیں۔ <a href="/">Lawyer Diary</a> جیسی لوکلائزڈ آن لائن ڈائری:</p>
  <ul>
    <li>PKR میں کام کرتی ہے،</li>
    <li>پاکستانی عدالتوں، کیس ٹائپس اور عادات کو سامنے رکھ کر ڈیزائن کی گئی ہے،</li>
    <li>چیمبر سے لے کر لا فرم تک سب کے لیے سکیل ایبل ہے۔</li>
  </ul>

  <h2>آج سے شروعات کیسے کریں؟</h2>
  <p>اگر آپ دہائیوں سے رجسٹر استعمال کر رہے ہیں تو مکمل شفٹ فوراً کرنا ضروری نہیں۔ آپ:</p>
  <ul>
    <li>صرف نئے مقدمات کو ڈیجیٹل ڈائری میں ڈال کر دیکھیں،</li>
    <li>آہستہ آہستہ اہم Active Matters شامل کریں،</li>
    <li>اور جب اعتماد بن جائے تو پیپر ڈائری کو صرف Backup یا History کے لیے رکھیں۔</li>
  </ul>

  <p>اگر آپ دیکھنا چاہتے ہیں کہ یہ سب آپ کے لیے کیسے کام کر سکتا ہے تو ابھی <a href="/sign-up">Lawyer Diary پر فری ٹرائل</a> شروع کریں۔</p>
</div>
`,
  },
  {
    slug: "digital-lawyer-diary-pakistan",
    image: "/images/blog/online.svg",
    imageAlt: "Digital lawyer diary for Pakistan advocates illustration",
    title: "Digital Lawyer Diary Pakistan: The Practical Guide for Advocates (2026)",
    seoTitle: "Digital Lawyer Diary in Pakistan: A Practical Guide",
    description:
      "Why advocates in Pakistan move to a digital lawyer diary, how to choose one, and what it does for cases, hearings, clients and PKR billing.",
    publishedAt: "2026-05-06",
    author: "Lawyer Diary",
    badgeLabel: "Guide 2026",
    content: `
<h1>Digital Lawyer Diary Pakistan: The Practical Guide for Advocates (2026)</h1>
<p>If you are searching for a <strong>digital lawyer diary in Pakistan</strong>, you’re usually trying to solve one problem: staying on top of matters, hearings, client follow-ups, and fees without relying on scattered registers, WhatsApp notes, and memory.</p>

<p>This guide explains what to look for, what to avoid, and how a modern system improves day-to-day practice for advocates and law firms in Pakistan.</p>

<h2>What is a digital lawyer diary?</h2>
<p>A digital lawyer diary is an online workspace where you can track:</p>
<ul>
  <li><strong>Matters and case history</strong> (serial numbers, court, district, progress)</li>
  <li><strong>Hearings and deadlines</strong> (next date, reason, reminders)</li>
  <li><strong>Clients and documents</strong> (KYC, engagement, notes)</li>
  <li><strong>Billing in PKR</strong> (invoices, payments, outstanding)</li>
</ul>

<h2>Why Pakistani advocates need it (not just “nice to have”)</h2>
<p>In Pakistan, delays and adjournments are normal. The real risk is losing the thread across months: what was last order, what documents are pending, what the client was told, and what the next step is.</p>
<ul>
  <li><strong>Fewer missed dates</strong>: a dedicated calendar reduces human error.</li>
  <li><strong>Cleaner client communication</strong>: updates are documented, not informal.</li>
  <li><strong>Faster preparation</strong>: history and documents sit with the matter.</li>
</ul>

<h2>What to look for in a digital lawyer diary (Pakistan checklist)</h2>
<ul>
  <li><strong>Case & hearing workflow</strong> that matches local practice</li>
  <li><strong>PKR billing</strong> and invoice exports</li>
  <li><strong>Client portal</strong> so clients can see relevant updates</li>
  <li><strong>Role-based access</strong> for firms (owner/partner, associates, staff)</li>
  <li><strong>Search</strong> across cases, clients, invoices and case numbers</li>
</ul>

<h2>How Lawyer Diary helps</h2>
<p>Lawyer Diary is built for advocates and law firms in Pakistan. Start here:</p>
<ul>
  <li><a href=\"/features\">Matters</a>: manage cases and history in one place</li>
  <li><a href=\"/features/court-hearing-diary\">Calendar</a>: schedule hearings and track next dates</li>
  <li><a href=\"/features/legal-billing-pkr\">Billing</a>: PKR invoices, payments, and outstanding</li>
  <li><a href=\"/features/client-portal\">Client portal</a>: give clients a clean view of their updates</li>
</ul>

<h2>FAQs — Digital Lawyer Diary Pakistan</h2>
<h3>Is a digital lawyer diary useful for solo advocates?</h3>
<p>Yes. It replaces scattered notes with a single system for matters, dates, and fees.</p>

<h3>Can my team collaborate on the same matters?</h3>
<p>Yes. Firms can assign matters and keep a shared history so work doesn’t depend on one person.</p>

<h3>Does it support PKR billing and invoices?</h3>
<p>Yes. Lawyer Diary supports PKR invoices, payments, and outstanding balances.</p>

<h3>How do I start?</h3>
<p>Create your account and begin with your active matters. You can add the rest gradually.</p>

<hr />
<h2>Start using a digital lawyer diary</h2>
<p><strong>Want to stop missing dates and chasing files?</strong> Start with a clean workspace today.</p>
<p><a href=\"/sign-up\">Create a free account</a></p>
`,
  },
  {
    slug: "when-belief-becomes-power",
    image: "/images/blog/team.svg",
    imageAlt: "Inspiring women and leadership illustration",
    title: "When Belief Becomes Power",
    description:
      "Two Pakistani women — a mountaineer and a lawyer-biker — and what happens when belief stops being a thought and becomes a force.",
    publishedAt: "2026-03-10",
    content: `
<h1>When Belief Becomes Power</h1>
<p>Some stories don’t just inspire you — they shake you awake.</p>
<p>This March, two Pakistani women reminded me what happens when belief stops being a thought… and becomes a force.</p>

<h2>Sultana Shamsal</h2>
<p>Summited K2, the world’s second-highest peak — in brutal storms, deadly cold, and while five months pregnant.</p>
<p>When the world said impossible, her belief said: <strong>watch me</strong>.</p>

<h2>Amara Sharif</h2>
<p>A lawyer. A professional biker. And a woman who rode her motorcycle across Pakistan when society could barely accept women behind the wheel.</p>
<p>She didn’t wait for permission — she created a path on two wheels.</p>

<h2>When belief turns into history</h2>
<p>These women didn’t start with certainty.</p>
<p>They started with belief — that quiet fire inside that says:</p>
<p><em>“If a human can do it, I can too.”</em></p>
<p>And that belief turned into action.</p>
<p>Action turned into momentum.</p>
<p>Momentum turned into history.</p>

<h2>Here’s the lesson</h2>
<p>You don't need the perfect moment.</p>
<p>You need the courage to begin — and the belief to continue.</p>
<p><strong>Believe loudly.</strong><br /><strong>Start bravely.</strong><br /><strong>Rise boldly.</strong></p>
<p>#WomenWhoInspire #AmmaraSharif #SultanaShamsal #Courage #Leadership #Inspiration #Pakistan</p>
`,
  },
  {
    slug: "judicial-stability-islamabad-high-court",
    image: "/images/blog/judge.svg",
    imageAlt: "Judicial stability and courts illustration",
    title: "A House Divided? The Struggle for Judicial Stability in Islamabad",
    seoTitle: "Judicial Stability at the Islamabad High Court",
    description:
      "Judicial transfers, access limits in the Red Zone and enforcement of court orders: what they mean for the independence of the Islamabad High Court.",
    publishedAt: "2026-04-21",
    author: "Muhammad Maaz Akram",
    badgeLabel: "Analysis 2026",
    content: `
<h1>A House Divided? The Struggle for Judicial Stability in Islamabad</h1>
<p><strong>By Muhammad Maaz Akram</strong></p>

<p>In the heart of Pakistan’s capital, the white marble building of the Islamabad High Court (IHC) is usually a symbol of legal finality. But this week, it has become a lightning rod for a deeper struggle: judicial independence and the very definition of a judge’s role in the federal system.</p>

<h2>The Transfer Controversy</h2>
<p>The headline of the day isn’t a specific verdict, but a letter. Chief Justice Yahya Afridi has taken a bold stand against the proposed transfer of five IHC judges to provincial courts. For the legal community, this isn’t just about geography; it’s about precedent.</p>
<p>When judges involved in high-stakes constitutional litigation are put on transfer lists, it raises an unsettling question: is the judiciary being administratively reshuffled to influence how justice is delivered?</p>
<p>CJP Afridi’s warning that such transfers could assume a “punitive character” is more than rhetoric. If judges are treated as interchangeable parts, the stability of the court — and public confidence in its impartiality — is at risk.</p>

<h2>Access to Justice (and the Red Zone)</h2>
<p>Beyond the politics, the physical reality of the IHC remains a practical barrier. With frequent sealing of the Red Zone, access to justice becomes literal. Litigants and lawyers often find themselves locked out of the system, leading to cancelled cause lists and delayed hearings.</p>
<p>This “work from home” era for the judiciary is an unintended reflection of the volatility of the capital’s security landscape — and a reminder that the rule of law depends on the courts being reachable, not just respectable.</p>

<h2>The Adiala Deadlock</h2>
<p>The court’s authority is also being tested in the continuing saga of jail visits. Despite clear IHC directions allowing meetings twice a week, implementation has turned into a game of cat and mouse.</p>
<p>Whether the cause is internal party rifts or administrative hurdles at Adiala Jail, the outcome is the same: orders that exist on paper, but stall in practice — a scenario that gradually weakens the deterrent force of judicial directions.</p>

<h2>Conclusion: Why This Matters</h2>
<p>The IHC is more than a local court; it has often been described as a symbol of the federation’s four units. As the Judicial Commission prepares to meet on April 28, the eyes of the nation remain on Islamabad.</p>
<p>Will the court remain a bastion of independent thought, or will it succumb to administrative pressures? The coming days will determine whether this administrative storm passes — or leaves a lasting scar on Pakistan’s legal history.</p>
`,
  },
  {
    slug: "high-court-benches-sargodha-mianwali",
    image: "/images/blog/judge.svg",
    imageAlt: "High Court benches and access to justice illustration",
    title: "The Long Road to Justice: Why Sargodha and Mianwali Need Their Own High Court Benches",
    seoTitle: "High Court Benches for Sargodha and Mianwali: The Case",
    description:
      "For people in Sargodha and Mianwali, the Lahore High Court means long travel, high costs and delay. The case for permanent regional benches.",
    publishedAt: "2026-04-21",
    author: "Adv Misbah Akram Rana",
    badgeLabel: "Analysis 2026",
    content: `
<h1>The Long Road to Justice: Why Sargodha and Mianwali Need Their Own High Court Benches</h1>
<p><strong>By Adv Misbah Akram Rana</strong></p>
<p><a href="https://www.linkedin.com/in/misbahakramadvocatehighcourt/" target="_blank" rel="noopener noreferrer">LinkedIn profile</a></p>

<p>In the legal landscape of Punjab, “justice at your doorstep” is a phrase often used but seldom felt by the people of the Sargodha and Mianwali divisions. For decades, litigants and legal professionals from these areas have been caught in a logistical nightmare, traveling hundreds of kilometers to seek relief from the Lahore High Court (LHC).</p>

<p>As these cities grow into major administrative and economic hubs, the demand for localized judicial complexes — specifically permanent High Court benches — has moved from a request to a necessity.</p>

<h2>The Burden of Distance</h2>
<p>Currently, Mianwali is tagged to the Rawalpindi Bench of the LHC, while Sargodha remains primarily linked to the Principal Seat in Lahore. Here’s why this is a problem:</p>
<ul>
  <li><strong>Travel time:</strong> A round trip from Mianwali to Rawalpindi can take over 5 to 6 hours. For those in Sargodha traveling to Lahore, traffic congestion at the city’s entry points often turns a 3-hour drive into a 5-hour ordeal.</li>
  <li><strong>The financial toll:</strong> It’s not just about fuel — it’s also transport, food, and sometimes overnight lodging. Most High Court matters aren’t resolved in a single day, so justice becomes a luxury many cannot afford.</li>
  <li><strong>Case delays:</strong> If a lawyer or petitioner is delayed by a road blockage or transport disruption, the matter is adjourned, pushing timelines back by months.</li>
</ul>

<h2>Why Do Lawyers Have to Travel So Far?</h2>
<p>A common question asked by the public is: “Why can’t my local lawyer just handle it here?”</p>
<p>The answer lies in <strong>jurisdiction</strong>. Under the Constitution of Pakistan, certain matters — such as writ petitions against government departments, appeals against lower-court decisions, and high-stakes civil or criminal matters — can only be heard by a High Court judge.</p>
<p>If there is no High Court bench in Sargodha, local courts simply do not have the legal authority to hear those categories of cases. Consequently:</p>
<ul>
  <li><strong>Constitutional authority:</strong> Lawyers must physically appear where the bench sits to present arguments before a High Court Justice.</li>
  <li><strong>Centralization:</strong> Until a formal Sargodha bench is established by the government and the judiciary, the legal venue remains fixed in Lahore or Rawalpindi.</li>
</ul>

<h2>The Solution: A Permanent Regional Complex</h2>
<p>Establishing permanent judicial complexes with High Court benches in these cities would be transformative:</p>
<ul>
  <li><strong>Decongesting Lahore:</strong> The Principal Seat in Lahore is overwhelmed with thousands of pending cases. Shifting Sargodha and Mianwali matters to regional benches would speed up the process for everyone.</li>
  <li><strong>Empowering local bars:</strong> Lawyers would no longer need liaison offices in other cities or to refer clients to big-city firms, keeping the legal economy local.</li>
  <li><strong>Public trust:</strong> When citizens can see the scales of justice within their own division, trust in the state increases.</li>
</ul>

<h2>Final Thought</h2>
<p>The people of Sargodha and Mianwali shouldn’t have to choose between their life savings and their legal rights. Infrastructure like CPEC routes has made travel faster, but it hasn’t made the distance shorter.</p>
<p>It is time for the judicial map of Punjab to reflect the reality of 2026: every major division deserves a High Court bench.</p>
<p><em>Justice delayed is justice denied — but justice too far away is often justice never sought at all.</em></p>
`,
  },
  {
    slug: "yaqeen-ka-khel",
    image: "/images/blog/celebration.svg",
    imageAlt: "Belief and growth celebration illustration",
    title: "یقین کا کھیل",
    description:
      "Adv Misbah Akram Rana کا مضمون: یقین، بہادری اور مقصد کے ساتھ جینے والوں کا سفر – سلطانہ شمشال اور عمارہ شریف کی مثالوں کے ساتھ۔",
    publishedAt: "2026-03-10",
    content: `
<div lang="ur" dir="rtl">
  <h1>یقین کا کھیل</h1>
  <p><strong>تحریر: Adv Misbah Akram Rana</strong></p>
  <p>مارچ میں میری ملاقات ایک سے بڑھ کر ایک خاتون سے ہو رہی ہے۔ آج میری ملاقات ایسی عورتوں سے ہوئی ہے جو انسان بن کر جیتی ہیں، جن کے لیے کچھ بھی ناممکن نہیں اور جنہیں کبھی ان کے عورت ہونے نے خواب پورے کرنے سے روکا نہیں۔ ہاں انسان اپنا رستہ، اپنی خواہش، اپنا مقصد سب سے پہلے اپنے آپ کی وجہ سے بدلتا ہے، توڑتا ہے چھوڑتا ہے۔ جو انسان خود کو مطمئن کر لے، وہ پھر اپنے رستے پہ بھی ثابت قدمی سے چلتا ہے، وہ اپنی خواہش بھی پوری کرتا ہے اور وہ اپنا مقصد بھی پالیتا ہے۔ اسے یقین کہتے ہیں۔ یعنی ایک خواہش ہوئی، من ہی من میں اپنی صلاحیتوں کو ٹٹولا، دل جگرے کا حساب لگایا، خود کو مطمئین کیا اور پھر چل پڑے اپنے رستے پہ اور منزل پا لی۔</p>
  <p>یہ کہنے میں جتنا آسان لگ رہا ہے، عملی زندگی میں کرنا اتنا ہی کٹھن ہے۔ مگر بہادروں اور یقین والوں کا وطیرہ ہے کہ وہ نہ تو گھبراتے، نہ ہمت ہارتے اور نہ ہی مشکلات کا سامنا کرنے سے ڈرتے۔ وہ بس کمر کستے ہیں اور اپنی منزل کی جانب رواں ہو جاتے ہیں کہ منزل مل جائے گی، انہیں منزل مل بھی جاتی ہے۔ رستے میں مشکلات بہت آتی ہیں، مگر یہ چلنا نہیں چھوڑتے، نہ ہی یہ خود کو دوسرے تیسرے کی نظر سے دیکھتے، یہ خود کو اپنے یقین کی نظر سے دیکھتے ہیں اور بڑھتے جاتے ہیں۔</p>
  <p>اسی یقین اور بہادری کے ساتھ سلطانہ شمشال نے سخت طوفانوں کو پچھاڑتے ہوئے دنیا کی دوسری بلند ترین چوٹی کے-2 سر کی اور اسی یقین اور حوصلے کے ساتھ عمارہ شریف نے موٹر بائیک پہ پاکستان کے کونے کونے پہ سفر کیا۔ حالانکہ یہ دونوں کام بہت مشکل ہیں، مگر ان دونوں کو یقین تھا اور ہے کہ یہ وہ سب کر سکتی ہیں جو ایک انسان کر سکتا ہے، لہذا یہ کر گئیں اور اب بھی اسی جوش و ولولے کے ساتھ اپنے سفر کو جاری و ساری کیے ہوئے ہیں۔</p>
  <p>سوچئیے ہم تو اسلام آباد کی سردی بھی برداشت نہیں کر پاتے تو سلطانہ نے ٹھنڈے یخ موسموں میں، شدید برفانی طوفانوں میں، دنیا کی دوسری بڑی چوٹی کیسے سر کی ہو گی، جبکہ وہ پانچ ماہ کی بچی سے حاملہ بھی تھی۔ اس نے پھر بھی کے ٹو سر کر لیا اور پاکستان کی تیسری خاتون جنہوں نے کے ٹو سر کیا، کے طور پہ اپنا نام تاریخ کے سنہرے حروف میں لکھوا لیا۔</p>
  <p>دوسری طرف موٹر سائیکل چلانا اور ملک گیر سفر کرنا بہت بڑے دل جگرے کا کام ہے۔ عمارہ ایک پروفیشنل بائیکر ہے، وکیل بھی ہے۔ یہ موٹر سائیکل پہ پاکستان کا چپہ چپہ چھان چکی ہیں۔ انشاء اللہ مستقبل میں انٹرنیشنل ٹورز بھی کریں گی۔ یہ تب سے موٹرسائیکل چلا رہی ہیں جبکہ پاکستان میں اس کا تصور ہی نہیں تھا۔ ہم تو اس معاشرے میں رہتے ہیں کہ جہاں چند سال قبل تک معاشرہ عورتوں کے گاڑی چلانے کو بھی معیوب سمجھتا تھا، یہ تب سے بائیک چلا رہی ہیں اور خوب دھڑلے سے چلا رہی ہیں۔</p>
  <p>یہ وہ عورتیں ہیں جو سب سے پہلے تو خود پہ یقین رکھتی ہیں، پھر اپنی خواہش کو پورا کرنے کے لیے خود کو مشکلات کا سامنا کرنے کے لیے تیار کرتی ہیں اس کے بعد تسلسل سے اپنے رستے پہ چلتی چلی جاتی ہیں، کہ ایک دن انہیں اپنی منزل مل جاتی ہے۔</p>
  <p>یہ جذبہ عام لوگوں میں نہیں پایا جاتا، تبھی وہ عام رہ جاتے ہیں۔ وہ خود کو ہی مطمئن نہیں کر پاتے کہ وہ ایک کام کرنا چاہتے ہیں تو کیوں کرے؟ پھر کون کون ساتھ دے گا اور کون ان سے اختلاف کرے گا۔ اور اگر کوئی بھی ساتھ نہ دے تو کیا یہ خود ہی اکیلے کرنا ہو گا؟ جو ان سوالوں کے جواب پا کر مطمئن ہو جاتے ہیں، عملی قدم اٹھا لیتے ہیں تو وہ کامیاب ہو جاتے ہیں۔ جیسا کہ سلطانہ شمشال نے کے ٹو سر کر لیا جبکہ عمارہ شریف نے بائیک پہ بیٹھ کر پاکستان کے بہت سے علاقوں کا سفر طے کر لیا۔</p>
  <p>سمجھنے کی بات ہے میاں کہ سارا کھیل ہی یقین کا ہے۔ تم جو چاہو گے کر لو گے۔ خوش رہو اور خود پہ یقین بحال کرو۔</p>
</div>
`,
  },
  {
    slug: "clients-brief-diary",
    image: "/images/blog/documents.svg",
    imageAlt: "Client brief diary and documents illustration",
    title: "کلائنٹس بریف ڈائری",
    description:
      "Adv Misbah Akram Rana کی مشورہ آموز تحریر: نوجوان وکلاء کے لیے کلائنٹ بریف ڈائری رکھنے کی اہمیت اور اپنی ساکھ بچانے کے عملی طریقے۔",
    publishedAt: "2026-03-09",
    content: `
<div lang="ur" dir="rtl">
  <h1>کلائنٹس بریف ڈائری</h1>
  <p><strong>تحریر: Adv Misbah Akram Rana</strong></p>
  <p>میرے ہم عمر اور نوجوان وکلاء متوجہ ہوں۔ ہمارے پاس کئی مرتبہ ایسے مؤکلین بھی آجاتے ہیں جو اکثر مقدمہ دائر کروانے کے بعد اپنے ہی مؤقف سے پھر جاتے ہیں۔ مؤکلین الزام تراشی کرتے ہیں، بد تمیزی کرتے ہیں، اکثر فیس بھی نہیں دیتے اور پھر کوئی نیا وکیل کر کے آپ کے بارے میں غلط بات پھیلاتے ہیں۔ ایسی صورتحال سے ہم سبھی کو کبھی نہ کبھی ضرور دوچار ہونا پڑتا ہے۔ میرے نزدیک یہ خواہ مخواہ کی پریشانی تھی، لہذا کلائنٹ بریف پہ دستخط کروانے کی ترکیب سوجھی۔ پھر میں نے ایک ڈائری بھی الگ سے رکھ لی، تاکہ باقاعدہ ریکارڈ رہے۔</p>
  <p>آج پھر ایک نئی ڈائری کلائنٹ بریفس کے لیے مختص کر دی ہے۔ ابھی تک اتنی شدید ضرورت محسوس تو نہیں ہوئی لیکن احتیاط ضروری ہے۔ بطور وکیل ہماری اچھی پہچان ہمارا اثاثہ ہے، اپنی ساکھ کو متاثر ہونے نہ دیں اس لیے ریکارڈ سنبھال کے رکھیں۔ ایک کلائنٹ بریف ڈائری رکھیں، جو بھی کلائنٹ آئے، کیس کے مندرجات و حقائق جس طور سے بیان کرے اور جس بھی طریقے سے معاملات کو آگے بڑھانا طے پا جائے، تحریر کر لیجئیے۔</p>
  <p>یقین مانیئے کلائنٹ آپ کو خواہ مخواہ پریشان بھی نہیں کرے گا اور کچھ بھی کہتے کرتے ہوئے اسے یہ یاد رہے گا کہ وکیل صاحب نے تمام باتیں نوٹ کر رکھی ہیں، میں اپنی زبان سے پھر نہیں سکتا۔ یہ ڈائری ایک اچھا خاصا ثبوت ہوتی ہے۔</p>
</div>
`,
  },
  {
    slug: "barhotri",
    image: "/images/blog/online.svg",
    imageAlt: "Growth and progress illustration",
    title: "بڑھوتری",
    description:
      "Adv Misbah Akram Rana کی مختصر مگر گہری تحریر: درد، گھٹن اور امتحان کے دن دراصل بڑھوتری کے مراحل کیسے ہوتے ہیں۔",
    publishedAt: "2026-03-09",
    content: `
<div lang="ur" dir="rtl">
  <h1>بڑھوتری</h1>
  <p><strong>تحریر: Adv Misbah Akram Rana</strong></p>
  <p>زندگی میں کچھ دن بھاری بھی آتے ہیں، سانس لو تو دم گھٹتا ہے، مرنے کو جی چاہتا ہے مگر موت آتی نہیں۔ اس دوران فرار صرف موت کی صورت ہی ممکن معلوم ہوتاہے۔ یوں لگتا ہے جیسے حالات کی مٹی سانس روکتی چلی جا رہی ہے، دم گھوٹے چلی جا رہی ہے لیکن دل ہے کہ دھڑکے جا رہا ہے، تکلیف ہے کہ بڑھتی ہی جا رہی ہےاور جان ہے کہ نکلتی نہیں روح ہے کہ جسم کے پنجرے میں پھڑپھڑائے جا رہی ہے۔</p>
  <p>سنو میاں جب تمہارا دم بہت گھٹنے لگے تو پریشان مت ہونا، بیج بھی مٹی تلے یہی محسوس کرتا ہے اور پھر پھٹ کر باہر نکلتا ہے۔ مٹی سے سر نکالتا ہے اور پھر بڑھتا ہی چلا جاتا ہے۔ یہی بڑھوتری کا عمل ہے جو قدرت نے ہمیں سکھایا ہے اس لیے شکر ادا کرتے رہنا۔ مٹی میں دب جاو، سانس گھٹنے دو، پھٹنے دو خود کو، اگنے دو،ننھے پودے سے سایہ دار پیڑ تک کی بڑھوتری یونہی ممکن نہیں ہوا کرتی۔</p>
</div>
`,
  },
  {
    slug: "rate-list-ghaib-mun-mani-qeematain",
    image: "/images/blog/documents.svg",
    imageAlt: "Market rates and documents illustration",
    title: "اسلام آباد اور پنجاب کے شہریوں کے لیے عملی گائیڈ: ریٹ لسٹ غائب، من مانی قیمتیں",
    seoTitle: "ریٹ لسٹ غائب، من مانی قیمتیں: شہری کیا کریں؟",
    description:
      "Omer Farooq کی رہنمائی: اگر دکاندار سرکاری ریٹ لسٹ نہ لگائے یا من مانی قیمتیں وصول کرے تو اسلام آباد اور پنجاب کے شہری کیا عملی اور قانونی اقدامات کر سکتے ہیں۔",
    publishedAt: "2026-03-11",
    author: "Omer Farooq",
    content: `
<div lang="ur" dir="rtl">
  <h1>اسلام آباد اور پنجاب کے شہریوں کے لیے عملی گائیڈ</h1>
  <p><strong>تحریر: Omer Farooq</strong></p>

  <h2>ریٹ لسٹ غائب، من مانی قیمتیں</h2>
  <p>اسلام آباد کے مختلف سیکٹرز اور پنجاب کے بڑے شہروں میں اکثر یہ ہوتا ہے کہ پھل اور سبزی فروش نہ سرکاری ریٹ لسٹ لگاتے ہیں، نہ ہی پوچھنے پر دکھاتے ہیں، اور اپنی من مرضی کے ریٹ پر چیزیں بیچتے ہیں، خاص طور پر رمضان میں۔ رپورٹس کے مطابق اسلام آباد میں رمضان کے دنوں میں بہت سے دکاندار روزانہ جاری ہونے والی سرکاری ریٹ لسٹوں کو نظر انداز کر کے تین تین گنا مہنگے داموں فروٹ اور سبزیاں بیچتے ہیں، جبکہ ضلعی انتظامیہ کو بار بار چھاپے مارنے پڑتے ہیں۔</p>
  <p>یہ صورتحال صرف اسلام آباد نہیں، دیگر بڑے شہروں، خصوصاً پنجاب اور سندھ کے شہری علاقوں میں بھی عام ہے، جہاں سرکاری ریٹ لسٹیں موجود ہونے کے باوجود بازاری نرخ آسمان کو چھو رہے ہوتے ہیں، خاص طور پر رمضان کے مہینے میں۔</p>

  <h2>قانون کیا کہتا ہے؟</h2>
  <h3>1) ریٹ لسٹ نہ لگانا اور زیادہ قیمت لینا “جرم” ہے</h3>
  <p>وفاقی سطح پر <strong>Price Control and Prevention of Profiteering and Hoarding Act 1977</strong> کے تحت ضروری اشیاء کو سرکاری نرخ سے اوپر بیچنا، ذخیرہ اندوزی اور ریٹ لسٹ نہ دکھانا قابلِ سزا جرم ہے۔ مختلف صوبوں نے اسی ایکٹ کے تحت اپنی ترمیمات اور قوانین بنائے ہیں، مثلاً سندھ نے 2023 میں ترمیم کر کے ریٹ لسٹ نہ لگانے اور زیادہ قیمت لینے پر جرمانے ہزاروں سے بڑھا کر لاکھوں تک کر دیے، اور افسروں کو بغیر وارنٹ چھاپہ مارنے اور سامان ضبط کرنے کے اختیارات دیے۔</p>
  <p>پنجاب کنزیومر پروٹیکشن ایکٹ میں بھی دکاندار کو پابند کیا گیا ہے کہ وہ اپنی دکان میں قیمتوں کی فہرست نمایاں جگہ پر آویزاں کرے، تاکہ صارف کو معلوم ہو کہ سرکاری اور دکان کی طے شدہ قیمت کیا ہے۔ اس اصول کا اطلاق پھل، سبزی اور روزمرہ اشیاء پر بھی ہوتا ہے، خاص طور پر جب سرکاری نرخ نامہ جاری ہو۔</p>

  <h3>2) انتظامیہ کے اختیارات</h3>
  <p>اسلام آباد کی ضلعی انتظامیہ اور اسسٹنٹ کمشنرز کو “پرائس کنٹرول مجسٹریٹ” کے اختیارات حاصل ہیں، جو اچانک چھاپے مار کر ریٹ لسٹ چیک کرتے، غیر قانونی نرخ پر بیچنے والوں پر جرمانہ، گرفتاری یا دکان سیل کرنے تک کے اقدامات کر سکتے ہیں۔ رپورٹس کے مطابق اسلام آباد میں رمضان کے دوران درجنوں دکانیں سیل، درجنوں گرفتاریاں اور لاکھوں روپے کے جرمانے صرف اس بنیاد پر کیے گئے کہ دکاندار سرکاری ریٹ لسٹ سے اوپر بیچ رہے تھے یا لسٹ لگا ہی نہیں رہے تھے۔</p>
  <p>اسی طرح کراچی اور سندھ میں بھی رمضان کے دوران درجنوں افسران کو مجسٹریل پاورز دے کر من مانی قیمتوں اور ریٹ لسٹ نہ لگانے پر کڑی کارروائی کا اختیار دیا گیا، اور ریٹ لسٹ نہ دکھانے پر بھی الگ جرمانہ رکھا گیا۔</p>

  <h2>عام شہری کیا کر سکتا ہے؟</h2>
  <h3>1) سب سے پہلے: ریٹ لسٹ مانگیں اور دیکھیں</h3>
  <p>جب بھی پھل یا سبزی لینے جائیں، دکاندار سے سرکاری ریٹ لسٹ کے بارے میں سوال کریں۔ اگر ریٹ لسٹ لگی ہوئی نہیں تو اس سے پوچھیں کہ “اسلام آباد/پنجاب کی آج کی سرکاری فہرست کہاں ہے؟” – اکثر جگہوں پر مارکیٹ کمیٹی یا ضلعی انتظامیہ روزانہ لسٹ جاری کرتی ہے۔</p>
  <p>اگر وہ کہے “کوئی ریٹ لسٹ نہیں آئی” تو یہ بہانہ قابلِ قبول نہیں، کیونکہ رپورٹس کے مطابق اسلام آباد میں سبزی منڈی اور مارکیٹ کمیٹی روزانہ سرکاری نرخ نامہ جاری کرتی ہے جسے دکانداروں تک پہنچایا جاتا ہے۔ یہ پہلا مرحلہ خود عوامی پریشر بنانے کا ہے – ریٹ لسٹ کے مطالبے سے ہی بہت سے دکاندار محتاط ہو جاتے ہیں، خاص طور پر جب وہ دیکھتے ہیں کہ لوگ باخبر ہیں۔</p>

  <h3>2) من مانی قیمت پر لینے کی بجائے شکایت کریں</h3>
  <p>اگر دکاندار ریٹ لسٹ دکھانے سے انکار کرے، یا واضح طور پر سرکاری نرخ سے اوپر بیچ رہا ہو، تو آپ کے پاس چند آپشنز ہیں:</p>
  <ul>
    <li>ہلکی سی نرم وارننگ – مؤدبانہ انداز میں بتائیں کہ آپ ضلعی انتظامیہ یا ہیلپ لائن پر شکایت کر سکتے ہیں، اور اگر وہ ریٹ کم کرے تو بہتر، ورنہ آپ دوسری دکان سے لیں گے۔</li>
    <li>دکان کا نام، سٹال نمبر، جگہ اور تاریخ لکھ لیں – مستقبل کی شکایت کے لیے کم از کم یہ معلومات ہوں۔</li>
    <li>بل / رسید اگر ممکن ہو تو لیں – ہر جگہ نہیں ملتی، لیکن اگر مل جائے تو بہترین ثبوت ہے۔</li>
  </ul>

  <h2>اسلام آباد میں کہاں شکایت کریں؟</h2>
  <p>اسلام آباد کی ضلعی انتظامیہ نے بار بار اعلان کیا ہے کہ شہریوں کی شکایات پر فوری کارروائی کے لیے ہیلپ لائن اور واٹس ایپ نمبرز رمضان بازاروں اور عام مارکیٹوں میں نمایاں جگہ پر آویزاں کیے جائیں، اور انہی پر اوورچارجنگ کی اطلاع دی جائے۔ ضلعی رپورٹوں میں یہ بھی بتایا گیا ہے کہ شہریوں کی فون شکایات کی بنیاد پر ہی درجنوں دکانوں پر چھاپے مارے گئے، 100 سے زائد دکاندار گرفتار ہوئے اور لاکھوں کے جرمانے کیے گئے۔</p>
  <p>ساتھ ہی، اسلام آباد کی ICT ایڈمنسٹریشن نے اپنی ویب سائٹ پر “File a Complaint” کے نام سے باقاعدہ آن لائن کمپلینٹ فارم بھی رکھا ہوا ہے، جس کے ذریعے آپ اوورچارجنگ، ریٹ لسٹ کی عدم نمائش اور ناجائز منافع خوری کے خلاف درخواست جمع کر سکتے ہیں۔</p>

  <h3>عملی طریقہ:</h3>
  <ul>
    <li>موبائل سے اسٹال/دکان کی فوٹو (اگر ممکن ہو تو ریٹ لسٹ نہ لگنے کی بھی) لیں۔</li>
    <li>دکاندار کے سٹال یا دکان کا نام، تاریخ اور تقریباً وقت نوٹ کریں۔</li>
    <li>ICT کی ہیلپ لائن/واٹس ایپ (جو رمضان بازاروں میں لگے بینر پر دی جاتی ہے) پر میسج/کال کر کے مختصر شکایت کریں۔</li>
    <li>ساتھ ہی ICT کی ویب سائٹ پر فارمز کے ذریعے تحریری شکایت درج کریں اور سکرین شاٹ سنبھال لیں۔</li>
  </ul>

  <h2>صوبوں اور بڑے شہروں میں کیا کیا جائے؟</h2>
  <p>سندھ، کراچی وغیرہ میں صوبائی قوانین کے تحت ریٹ لسٹ نہ لگانے اور سرکاری نرخ سے اوپر بیچنے پر الگ جرمانہ اور سزا رکھی گئی ہے، اور شہریوں کے لیے مختلف ہیلپ لائنز (جیسے کراچی میں “135” وغیرہ) قائم کی گئی تھیں تاکہ اوورچارجنگ پر فوری اطلاع دی جا سکے۔</p>
  <p>پنجاب اور دیگر صوبوں میں بھی ضلعی انتظامیہ، اسسٹنٹ کمشنرز اور پرائس کنٹرول مجسٹریٹس رمضان اور عام دنوں میں بازاروں کے چھاپوں کے ذریعے ریٹ لسٹ کی خلاف ورزی پر جرمانے اور گرفتاری کرتے ہیں، اگرچہ نفری کم ہونے اور سیاسی دباؤ کی وجہ سے عمل درآمد ہمیشہ یکساں نہیں رہتا۔</p>
  <p>بطور شہری آپ کا کام ہے کہ ریٹ لسٹ مانگیں، انفارمیشن لیں کہ آپ کے شہر میں کون سی ہیلپ لائن یا کنٹرول روم نمبر ہے، اور جہاں ممکن ہو تحریری یا آن لائن شکایت کریں، نہ کہ بس دل میں غصہ لے کر گھر آ جائیں۔</p>

  <h2>عوام میں آگاہی کیسے پیدا کی جائے؟</h2>
  <p>آپ نے درست کہا کہ “امیر تو سوال نہیں کرتا، غریب پس جاتا ہے” – اسی لیے Awareness اور Social Pressure بہت اہم ہے۔</p>
  <h3>کچھ عملی آئیڈیاز:</h3>
  <p><strong>مقامی سطح پر چھوٹی مہمات</strong></p>
  <ul>
    <li>اپنے محلے کے واٹس ایپ گروپ میں روزانہ کی سرکاری ریٹ لسٹ شیئر کریں تاکہ لوگوں کو اصل قیمت پتا ہو۔</li>
    <li>مسجد کے باہر یا یونین/کمیونٹی سینٹر میں ایک سادہ پرنٹ شدہ ریٹ لسٹ لگا دی جائے، خاص طور پر رمضان میں، تاکہ سب کو معلوم رہے کہ کون سا دکاندار حد سے زیادہ لے رہا ہے۔</li>
  </ul>
  <p><strong>سوشل میڈیا اور فوٹو ایویڈنس</strong></p>
  <ul>
    <li>اگر کہیں دکان ریٹ لسٹ لگا کر صحیح دام لے رہی ہے، اس کی تصویریں اور نام مثبت مثال کے طور پر شیئر کریں – اچھے کو Highlight کریں تو باقی پر بھی دباؤ آتا ہے۔</li>
    <li>جہاں اوورچارجنگ ہو، وہاں دکان کا نام اور جگہ لکھ کر فیکٹس کے ساتھ پوسٹ کریں (بغیر گالی کے) اور ساتھ ہی لکھیں کہ آپ نے کس ہیلپ لائن یا دفتر میں شکایت کی ہے – اس سے دوسروں کو بھی حوصلہ ملے گا۔</li>
  </ul>
  <p><strong>مدرسوں، مساجد اور مقامی علمائے کرام کا کردار</strong></p>
  <p>رمضان میں خاص طور پر امام حضرات اگر خطبوں میں اس بات پر زور دیں کہ ناجائز منافع خوری، ریٹ لسٹ چھپانا اور غریب سے دوگنی قیمت لینا دینی و اخلاقی لحاظ سے بھی غلط ہے، تو دکانداروں پر ایک مذہبی و سماجی دباؤ بھی بنتا ہے۔</p>

  <h2>نتیجہ: مہنگائی کے خلاف قانون اور شعور دونوں ضروری</h2>
  <p>گرانی خور دکانداروں کے خلاف صرف غصہ کافی نہیں، ایک طرف قانون موجود ہے جو ریٹ لسٹ نہ لگانے اور سرکاری نرخ سے اوپر بیچنے والوں پر جرمانہ، گرفتاری اور دکان سیل تک کی اجازت دیتا ہے؛ دوسری طرف عوامی شعور اور اجتماعی رویہ ہے جو یہ طے کرتا ہے کہ یہ قانون چلتا بھی ہے یا نہیں۔</p>
  <p>اگر ہم ہر خریداری پر ریٹ لسٹ مانگیں، من مانی قیمت قبول کرنے سے انکار کریں، اوورچارجنگ اور ریٹ لسٹ نہ لگانے پر باقاعدہ شکایت کریں، تو آہستہ آہستہ وہ ماحول بنے گا جس میں دکاندار کو لگے کہ “بس یہ غریب خاموش نہیں، باخبر شہری ہے” – اور یہی پہلا قدم ہے کہ غریب کم از کم شعور اور قانون کی طاقت سے اپنے لیے کچھ ریلیف نکال سکے۔</p>
</div>
`,
  },
  {
    slug: "niswaniyat-ka-alami-din",
    image: "/images/blog/celebration.svg",
    imageAlt: "Celebration illustration for Urdu blog post",
    title: "نسوانیت کا عالمی دن",
    description:
      "Adv Misbah Akram Rana کا ایک فکری مضمون: بدلتی نسلیں، اقدار، اور معاشرے میں نسوانیت و مردانگی کے تصور پر ایک نظر۔",
    publishedAt: "2026-03-08",
    content: `
<div lang="ur" dir="rtl">
  <h1>نسوانیت کا عالمی دن</h1>
  <p><strong>تحریر: Adv Misbah Akram Rana</strong></p>
  <p>اب تک دنیا والے خواتین کا عالمی دن مناتے آئے ہیں، وہ دن دور نہیں جب مردوں کا بھی عالمی دن منایا جائے گا۔ اب کوئی کہے گا کہ مردوں کا عالمی دن کیوں؟ ویسے میری دانست میں تو کب کا منایا جانا چاہئیے، کیونکہ مرد کو اللہ نے جو مقام و مرتبہ جس وجہ سے عطا کیا ہے، اور مرد کو جن اوصاف کی بناء پہ مرد کہا جاتا ہے، وہ بہت ہی کم دوسری جنس میں پائے جاتے ہیں۔ لہذا یہ دن اس وجہ سے منایا جانا چاہئیے تھا کہ انہیں باور کروایا جائے کہ مرد ہونا دراصل کیا ہے۔ اب تک زیادہ تر مائیں یہ بات سمجھانے اور سکھانے میں ناکام ہی رہی ہیں۔ خیر آئندہ کے لیے مردوں کا عالمی دن اس لیے منایا جانا ضروری ہو جائے گا کہ جنریشن زی اور ایلفا کے لڑکے بھی اب لڑکے نہیں رہے۔ صرف میلنئیل میں ہی لڑکے بچے ہیں۔ اب جو نسل آ رہی ہے ان میں اتنی نزاکت ہے کہ چند برسوں میں لڑکیاں انہیں ہراساں کرنے لگیں گی۔ کیونکہ سرخی پوڈر، سن بلاک، سن گلاسز، لپ بام اور پتہ نہیں کیا کیا لیپا پوتی کیے بنا یہ گھر سے قدم نہیں نکالتے۔</p>
  <p>میرا پہلا تجربہ ایسے لڑکوں سے نمل یونیورسٹی میں ہوا تھا، وہاں ایک ایونٹ میں گئی تھی، سال 2017 تھا، ہم آخری سمیسٹر میں تھے اور پہلی بار آوارہ گرد ہوئے تھے۔ خیر وہاں ایک عجیب سا ماحول تھا، ہر لڑکے نے سن بلاک لگا رکھا تھا، ہر لڑکے نے چشمہ لگا رکھا تھا، ہر لڑکے نے کچھ نہ کچھ زیورات پہن رکھے تھے۔ جنہیں دیکھ کر مجھے اور میری سہیلیوں کو کلچرل شاک لگا۔ ایک طرف ہماری اسلامی یونیورسٹی کے ملاں، جو سال دو سال میں اولڈ کیمپس کی کسی کانفرنس پہ دکھائی دیتے، یا ہم خود سٹوڈنٹ یونین والے تھے تو جامعہ سے باہر کسی ایونٹ پہ سلام دعا ہوتی۔ خیر تب سے میں سب کی بہن ہوں۔ خیر ہم نے اپنے اساتذہ کو دیکھا تھا کہ وہ شلوار قمیض اور واسکوٹ پہنا کرتے تھے، ایک بہت ہی شاندار سا لباس ہوا کرتا تھا، اور ہمیں بس مردوں کو اسی لباس میں دیکھنے کی عادت تھی۔</p>
  <p>بچپن میں جب ائیر بیسز پہ تھے، تو ٹین ایج بوائز کے جو فیشن اس وقت تھے، وہ سکول کالج تک سب کرتے تھے، ہم بھی کرتے تھے اور بس ٹھیک تھا۔ لیکن تب بھی لڑکے اتنی سکن کئیر فالو نہیں کرتے تھے۔ پھر ہم دیکھا کرتے تھے کہ فضائیہ انٹر کالج اور بحریہ کالج کے لڑکوں کے اکثر پھڈے ہوتے تھے۔ ہر جمعہ کالج کے گیٹ پہ لڑکوں کے دو گروپ آپس میں ڈبلیو ڈبلیو ای کھیلتے۔ آج کل کے لڑکے تو لڑائی بھی نہیں کرتے۔ پہلے مشہور ہونے کے لیے لڑکے بدمعاشی کرتے تھے، اب ٹک ٹاکر بنتے ہیں۔ پہلے لڑکے، لڑکیوں کو پرنسس ٹریٹمنٹ دیتے تھے، اب میں لڑکوں کو پرنسس ٹریٹمنٹ وصول کرتے دیکھتی ہوں۔ پھر جنہیں لڑکیوں سے پرنسس ٹریٹمنٹ نہیں ملتا تو وہ آپس میں ہی صنفی تقسیم کر لیتے ہیں۔ یہ رواج لاہور میں عروج پہ ہے۔ مرد زنخے بنتے چلے جا رہے ہیں، عورتوں میں نسوانیت کی جگہ مردانہ پن آتا چلا جا رہا ہے۔ میرے ایل ایل ایم کا مقالہ ٹرانس جینڈر ایکٹ پہ تھا، یعنی ٹرانس جینڈر ایکٹ کیسے شریعت و فطرت کے خلاف ہے، اس پہ کچھ لوگوں کو مجھ سے بھرپور اختلاف بھی ہے۔ بہرحال وہ اپنی ضد پہ قائم میں اپنے موقف پہ۔ اللہ نے جسے جیسا تخلیق کیا ہے وہ اپنی تخلیق پہ شکر گزار ہونے اور اسے اپنانے کی بجائے ناجانے کس نفسیاتی بیماری میں مبتلا ہوئے جا رہا ہے۔</p>
  <p>بہرحال بات یہ ہو رہی تھی کہ آئندہ سالوں میں مردوں کا عالمی دن بھی منایا جائے گا، اس کی بہت سی وجوہات میں سے دو تو یہ ہیں کہ کچھ تو ٹرانس جینڈر بنتے جا رہے ہیں، باقی ماندہ لڑکے ہوتے ہوئے بھی نازک مزاج ہوتے چلے جا رہے ہیں۔ تو پھر مردوں کی یاد میں مردوں کا عالمی دن منایا جائے گا کہ کبھی اس دنیا میں مرد بھی ہوا کرتے تھے، جو اب نایاب ہیں۔</p>
  <p>مجھے نہیں معلوم کہ آئندہ سالوں میں عورتوں کی خصوصیات کیا ہوں گی، مگر وہ تو بالکل نہیں ہوں گی جو ہماری ماؤں کی تھیں، حتی کہ جو عادات و خصائل میلینلز میں ہیں، وہ جنریشن زی اور ایلفا میں بھی نہیں۔ عورت مارچ اس سال نہیں ہوا، آئندہ بھی ناپید ہو جائے گا، اس کی وجہ یہ ہے کہ آئندہ نسلوں میں عورت میں نسوانیت و کمزوری بھی ناپید ہو جائے گی۔ جو کشش، جو رتبہ فطرت نے عورت میں رکھا تھا، اسے ہم نے کھرچ کھرچ کر مٹا دیا ہے۔ عورت کو مضبوط اور خود کفیل بناتے بناتے معاشرے و اقدار و حالات و زمانے نے عورت کو عورت کم مرد زیادہ بنا دیا ہے۔ کیونکہ مرد وقت کے ساتھ ساتھ نسوانیت اوڑھتا چلا جا رہا ہے۔ ایسے میں عورتوں کی نسوانیت کی یاد میں \"خواتین کا عالمی دن مبارک ہو\" ویسے میرے حساب سے تو نسوانیت کا عالمی دن منایا جانا زیادہ اہم ہو گا کہ اسے اس کی مقام و مرتبے پہ واپس لانے کے لیے مرد معاشرے اور خود عورتوں کو بھی سعی کرنا ہو گی۔ کیونکہ جو بار ذمہ داری آج ڈالا جا چکا ہے، وہ عورتوں کے لیے نہیں تھا۔ اس سب میں ہماری نسوانیت کہیں کھو گئی ہے۔</p>
</div>
`,
  },
  {
    slug: "mohabbat-aur-jung",
    image: "/images/blog/love.svg",
    imageAlt: "Love illustration for Urdu blog post",
    title: "محبت اور جنگ",
    description:
      "Adv Misbah Akram Rana کی تحریر: بار الیکشنز کے بعد بدتمیزی، لیگل ایتھکس، اور معاشرے میں احترام و روزگار کے مواقع کی ضرورت۔",
    publishedAt: "2026-03-04",
    content: `
<div lang="ur" dir="rtl">
  <h1>محبت اور جنگ</h1>
  <p><strong>تحریر: Adv Misbah Akram Rana</strong></p>
  <p><em>تاریخ: 4 مارچ 2026</em></p>
  <p>فروری جو محبت کا مہینہ تھا اب جنگ و جدل کا بن چکا ہے۔ اس سال فروری میں سردی ختم ہوئی، بہار آئی، ویلنٹائنز ڈے پہ ہی اسلام آباد ہائیکورٹ بار ایسوسی ایشن کے انتخابات ہوئے، انتخابات کے بعد گالم گلوچ، الزام تراشی اور ایک لا متناہی بدتمیزی کا دور شروع ہو گیا۔ ہم بہت سے افراد کو معمر گردانتے ہیں مگر انہیں بھی کیچڑ میں لت پت ہوتے دیکھا تو بے حد افسوس ہوا۔ کچھ عرصہ قبل کسی جونئیر وکیل نے کسی سینئر وکیل سے بدتمیزی کی، مجھ تک یہ خبر پہنچی، سن کر افسوس ہوا اور موجودہ کابینہ سے گزارش کی اس بار جو طلباء طالبات بار ووکیشنل ٹریننگ کر کے وکالت کا لائسنس لیں انہیں نا صرف ویلکم پارٹی دی جائے بلکہ انہیں ایک چھوٹا سا لیکچر بھی دیا جائے کہ سینییرز کا احترام کریں۔ یعنی حفظ مراتب کا خیال رکھیں، اگرچہ یہ سینئیر جونیئرز سبھی پہ لاگو ہوتی ہے۔ ہماری خواہش تھی کہ بار کے معزز وکلاء کو بلایا جائے گا، تاکہ نئے آنے والوں کو علم ہو کہ یہاں کس قد کاٹھ کے لوگ موجود ہیں، اور ہمیں سب سے احترام کا تعلق رکھنا ہے۔</p>
  <p>Aneeq Khatana صاحب چونکہ ان معاملات میں خصوصی دلچسپی رکھتے ہیں لہذا اس خواہش کا اظہار ان سے بھی کیا، وہ معترض ہوئے اور کہنے لگے کہ مضائقہ تو نہیں لیکن پہلے ہی بار ووکیشنل ٹریننگ سیشنز میں لیگل ایتھکس کا لیکچر ہوتا ہے وہاں یہ معلومات بہم پہنچا دی جاتی ہیں، بہر کیف وہ پھر بھی آمادہ تھے کہ نوجوانوں سے مکالمہ ضرور ہو۔ انیق کھٹانہ صاحب اپنے طور سے بہت سے نوجوانوں کی تربیت کا بیڑا اٹھائے ہوئے ہیں اور بہترین و عملی موضوعات پہ بات چیت کرتے رہتے ہیں. ان کے اور ان جیسے تمام وکلاء کے پیش نظر صرف وکیل اور وکالت کی بہتری ہی ہے۔</p>
  <p>خیر الیکشن کے بعد جو صورتحال ہوئی اسے دیکھ پڑھ کر ہمیں خاصی مایوسی ہوئی، کہ یہاں تو آوے کا آوا ہی بگڑا ہوا ہے۔ خیر سے فروری کچھ آگے بڑھا تو بین الاقوامی سطح پہ جنگیں شروع ہو گئیں، پاکستان و افغانستان آپس میں دست و گریباں ہے تو امریکہ و اسرائیل، ایران پہ چڑھ دوڑے۔ امت کے اتحاد کی واحد علامت امام خمینی کی شہادت نے امت مسلمہ کو ہلا کے رکھ دیا۔ اگر کسی کو یہ شک و زعم ہے کہ وہ محض شیعوں کے امام تھے، تو یہ بہت ہی زیادتی کی بات ہے، حکومتوں اور چند شیاطین کو پرے رکھ دیجئیے، باقی تمام عالم اسلام کو ان سے عقیدت تھی۔ کیا شیعہ کیا سنی، سبھی حضرت امام سے محبت کرتے تھے اسی لیے ان کی شہادت سے بہت سی آنکھیں بھیگ گئیں۔</p>
  <p>جن کی آنکھوں میں نمی نہیں آئی وہ یقیناً حضرت امام کے رتبے و مقام سے ناواقف تھے، ورنہ جو نظر جانتی ہے، بھیگ جاتی ہے، ہر دھڑکتا دل اس سانحہ عظیم پہ گرفتہ ہے، کیا نورانی صورت تھی، ہمارے پیارے نبی صلی اللہ علیہ وسلم کے وارثوں میں سے تھے، اسی خاندان سے تھے۔ میں اکثر ان کا چہرہ دیکھتی، ان کی آواز سنتی ان کی بات سنتی، ان کا طریق دیکھتی، تو سوچتی کہ اللہ کے نبی صلی اللہ علیہ وسلم کیا شخصیت ہوں گے۔ وہ کتنے جمیل ہوں گے۔ اگرچہ یہ بھی بے ادبی ہے کہ ان کے چہرے کا تصور کروں، اللہ مجھے اس جسارت پہ معاف کرے۔ بس یونہی بھٹکتا ہوا اک خیال آ جاتا۔ پھر کربلا کی یاد آئی، واللہ جس روز شہادت ہوئی ہے، دل یونہی مغموم تھا جیسے محرم میں ہوا کرتا ہے۔</p>
  <p>ابھی ہم اسی غم میں تھے کہ لاہور ہائیکورٹ بار ایسوسی ایشن کے الیکشن ہوئے، نتائج کے بعد وہاں بھی چیخم دھاڑم، گالی گلوچ، مکم مکا، تمام وکلاء ہوئے۔ پھر ایک ویڈیو منظر عام ہوئی جس میں دو وکیل آپس میں یوں لڑ رہے تھے کہ بس ابھی اک دوجے کو نیچے گرا دیں گے۔ میں واقعے میں جنس کی تفریق نہیں کروں گی، دونوں وکیل تھے دونوں بد تمیز تھے۔ مجھے حیرانی ہے کہ بار کونسل ایسے ایسوں کی لائسنس کینسل کیوں نہیں کرتی۔</p>
  <p>ابھی کچھ عرصہ پہلے ایک خاتون وکیل نے کسی مقدمہ کے سلسلے میں پبلک میسج دیا تھا، اس پہ بہت سوں نے \" لیگل ایتھکس\" اور پتہ نہیں کس کس بات کے ڈوب جانے کے بھاشن دئیے تھے میری وال اور انباکس میں، ایک صاحب تو مصر تھے کہ ان محترمہ کا لائسنس ہی کینسل کر دیا جانا چاہئیے۔ اسی طرح اور بھی بہت سے معاملات ہمارے سامنے سے گزرتے ہیں جن میں کہا جاتا ہے کہ آپ کی یہ حرکت لیگل پریکٹیشنرز ایکٹ اینڈ رولز کی خلاف ورزی ہے، کی مرتبہ مختلف انواع کے بار کونسل کے نوٹیفکیشنز بھی پڑھے ہیں۔ مثلا جو لوگ ٹک ٹاک بناتے ہیں یا سوشل میڈیا پہ کسی طرح سے ویڈیوز بنا کے شئیر کرتے ہیں ان کے خلاف فورا بار کونسل کی طرف سے نوٹیفکیشن آ جاتا ہے۔</p>
  <p>میں یہ نہیں کہہ رہی کہ بار ان سب معاملات پہ ایکشن لینا چھوڑ دے، میں صرف یہ کہتی ہوں کہ جب اس قسم کے تماشے لگتے ہیں تب بار کونسل کہاں چلی جاتی ہے؟ کیا انہیں نظر نہیں آتا کہ حالیہ الیکشنز کے بعد، چاہے وہ اسلام آباد کے تھے یا لاہور کے، یہ جو طوفان بدتمیزی سوشل میڈیا پہ چل رہا ہے، اس سے ہم وکلاء کی ساکھ کا قدر متاثر ہو رہی ہے۔</p>
  <p>دیکھئیے جن لوگوں کے تو خاندان کے خاندان کالے کوٹوں والے ہیں، انہیں شاید فرق نہیں پڑتا مگر فرسٹ جنریشن لائر، اور خاندان پہلے اور واحد وکلاء پہ بہت برا اثر پڑتا ہے۔ اس قسم کی ویڈیوز پورا خاندان ہمیں بھیجتا ہے، کہ دیکھئیے یہ حالت ہے آپ لوگوں کی، جنہیں دیکھ کے شرم آتی ہے۔ اب یہاں کوئی یہ نوٹیفکیشن تو چلا نہیں سکتا کہ کچھ نامعلوم افراد وکلاء کے بھیس میں کچہری داخل ہو گئے تھے اور انہوں نے یہ مار پیٹ کی، وکلاء تو بہت معزز ہیں، وہ یہ حرکتیں نہیں کرتے۔</p>
  <p>خدارا بار کونسل آن واقعات کا ایکشن لے یا نہ لے لیکن وکلاء کے لیے روزگار کے اچھے مواقع فراہم کرے تاکہ ان کے پاس کسی سے کسی کے لیے بھی یوں ہاتھا پائی کرنے کا وقت نہ ہو، ان کے پاس کرنے کو کام ہو، وہ اپنا وقت, انرجی اور دماغ اچھی اور مفید سرگرمیوں میں لگا سکیں۔ جب وکیل کے پاس کرنے کو کام ہو، فیس مل رہی ہو، روزانہ کی بنیاد پہ مصروفیت ہو گی تو وہ اس قسم کی دھینگا مشتی کا حصہ نہیں بنے گا۔ مزید یہ کہ اپنے رولز ریوائز کیجئیے، نوجوانوں کے ساتھ ساتھ معمر وکلاء کی بھی تربیت کریں، بہت بار دیکھا ہے کہ بہت سے سینئیر وکلاء نے (معذرت کے ساتھ) نوجوان وکلاء کی فوج صرف اس لیے رکھی ہوتی ہے کہ وقت آنے پہ وہ ان کے لیے ووٹ مانگیں، نعرے لگائیں اور ضرورت پڑنے پہ گالم گلوچ بھی کریں۔ کیونکہ جب وہ یہ سب کر رہے ہوتے ہیں تو وہ سینییرز اپنے جونیئرز کو بالکل منع نہیں کرتے، بلکہ انہیں بڑھاوا دیتے ہیں۔ بہت سے وکیل اپنے لیڈر کی محبت میں یہ سب کرتے ہیں تو بہت سے دوسرے کی نفرت میں یہ کرتے ہیں۔ پھر یہ بڑھاوا ، محبت و نفرت کا یوں بے لگام اظہار، ان کی شخصیت میں رچ بس جاتا ہے، یہی وجہ ہے کہ انتخابی مہمات اور بعد از نتائج میں بد تمیزی اپنے عروج پہ ہوتی ہے۔</p>
  <p>مختصراً یہ کہ معاشرے کا یہ پڑھا لکھا طبقہ ہر گزرتے سال کے ساتھ اپنی ساکھ کھو رہا ہے۔ براہ کرم اس کی بہتری کے لیے تمام بزرگ سنجیدگی سے عملی اقدامات کریں، جس کا بہترین حل یہ ہے کہ انہیں کام کرنے اور معاشی حالت بہتر کرنے کا مواقع فراہم کریں۔ کیونکہ خالی دماغ شیطان کا گھر ہوا کرتا ہے۔ مانا کہ زمانہ کہتا ہے محبت اور جنگ میں سبھی جائز ہے لیکن جب سبھی کچھ جائز کر لیا جائے تو نتیجہ بربادی و تنزلی ہی نکلتا ہے۔</p>
</div>
`,
  },
  {
    slug: "vakalatnama-pakistan-format-stamp-paper-common-mistakes",
    image: "/images/blog/contract.svg",
    imageAlt: "Vakalatnama and legal contract illustration",
    title: "Vakalatnama in Pakistan: Format, Stamp Paper, and Common Mistakes (2026)",
    seoTitle: "Vakalatnama in Pakistan: Format and Common Mistakes",
    description:
      "A practical advocate’s guide to preparing a Vakalatnama in Pakistan—what to include, stamp paper considerations, attachments, and mistakes that cause objections.",
    publishedAt: "2026-03-11",
    content: `
<h1>Vakalatnama in Pakistan: Format, Stamp Paper, and Common Mistakes (2026)</h1>
<p>A properly prepared <strong>Vakalatnama</strong> prevents delays, objections, and wasted court visits. This guide is written for Pakistani advocates and their staff: clear checklist, what to attach, and what usually goes wrong.</p>

<h2>What is a Vakalatnama?</h2>
<p>A Vakalatnama is the authorization by a client (party) appointing an advocate to appear, plead, and act on their behalf in a matter. Courts and registries often raise objections when signatures, details, or annexures are missing.</p>

<h2>Vakalatnama checklist (quick)</h2>
<ul>
  <li><strong>Party names</strong> exactly as per pleadings (CNIC spelling consistency)</li>
  <li><strong>Case/matter title</strong> (if known) and court/forum</li>
  <li><strong>Advocate details</strong>: name, enrollment, chamber address, phone/email</li>
  <li><strong>Client signatures/thumb impression</strong> (where required)</li>
  <li><strong>Witness/attestation</strong> if required by forum practice</li>
  <li><strong>Date</strong> and place</li>
  <li><strong>Proper stamping</strong> as per applicable rules/practice</li>
</ul>

<h2>Common mistakes that cause objections</h2>
<table>
  <thead>
    <tr>
      <th>Mistake</th>
      <th>What happens</th>
      <th>How to fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Name mismatch vs plaint/petition</td>
      <td>Registry objection / refiling</td>
      <td>Match party names exactly; verify CNIC spelling</td>
    </tr>
    <tr>
      <td>Missing advocate enrollment / stamp</td>
      <td>File not processed</td>
      <td>Add enrollment details and required bar/court stamps</td>
    </tr>
    <tr>
      <td>Undated or incomplete</td>
      <td>Return for completion</td>
      <td>Add date, forum, and full addresses before signing</td>
    </tr>
    <tr>
      <td>Signature placement errors</td>
      <td>Doubt on authorization</td>
      <td>Use consistent signature boxes and get fresh signatures if needed</td>
    </tr>
    <tr>
      <td>Attachments missing (CNIC/authority)</td>
      <td>Scrutiny delay</td>
      <td>Attach CNIC copy and any authority letter (company/POA) where applicable</td>
    </tr>
  </tbody>
</table>

<h2>Stamp paper: what advocates should check</h2>
<p>Stamping practices can vary by forum and matter type. Before filing, confirm the current requirement (court rules/circulars and local practice). When in doubt, verify with the filing counter/registry or a senior in your chamber.</p>
<ul>
  <li>Use the correct stamp value/type for the forum.</li>
  <li>Ensure stamp paper details (purchaser/date) align with the client where required.</li>
  <li>Avoid using outdated formats when a new proforma is in use.</li>
</ul>

<h2>Recommended attachments (by scenario)</h2>
<ul>
  <li><strong>Individual client:</strong> CNIC copy, contact number</li>
  <li><strong>Company client:</strong> authorization letter/board resolution (as applicable) + signatory CNIC</li>
  <li><strong>Overseas client:</strong> POA/authority documents as required and properly attested</li>
</ul>

<h2>How Lawyer Diary helps you avoid objections</h2>
<p>Most Vakalatnama issues are preventable if you keep a standard checklist and never miss attachments.</p>
<ol>
  <li>Create a <strong>document checklist template</strong> per case type</li>
  <li>Store <strong>CNIC + authority documents</strong> inside the case</li>
  <li>Track <strong>filing/scrutiny</strong> and the next date in one place</li>
  <li>Assign tasks to juniors/staff so nothing is missed</li>
</ol>

<p><a href=\"/sign-up\">Create a free account</a> and keep every filing ready before you reach the court.</p>
<hr />
<p><em>Note: Requirements vary by forum and can change via circulars. Always verify current rules for your court before filing.</em></p>
`,
  },
  {
    slug: "e-filing-in-pakistan",
    image: "/images/blog/documents.svg",
    imageAlt:
      "Advocate using e-filing portal on laptop at law office in Pakistan",
    title: "E-Filing in Pakistan: Step-by-Step Guide for Advocates (2026 Update)",
    seoTitle: "E-Filing in Pakistan: Step-by-Step Guide for Advocates",
    description:
      "Step-by-step e-filing process for Pakistani courts including Supreme Court 2025 rules, required documents, biometric verification, and common mistakes to avoid.",
    publishedAt: "2026-03-06",
    content: `
<h1>E‑Filing in Pakistan: Step‑by‑Step Guide for Advocates (2026 Update)</h1>
<p>E‑filing is quickly becoming <strong>mandatory</strong> across Pakistan's superior courts, especially after the Supreme Court rolled out its nationwide electronic filing system and new 2025 Rules. For advocates, this means submitting petitions, paper books, and documents digitally instead of physical filing.</p>
<p>This guide covers <strong>exactly what you need to know</strong> - from registration to avoiding rejections - to make e‑filing work smoothly in your practice.</p>

<h2>What is e‑filing in Pakistani courts?</h2>
<p>E‑filing lets you submit case documents through online portals instead of court counters. Documents go directly into the court's Case Management System (CMS) and get automatically emailed to relevant parties.</p>
<p>Key courts now live with e‑filing:</p>
<ul>
  <li><strong>Supreme Court</strong>: All registries accept electronic petitions and paper books</li>
  <li><strong>Islamabad High Court</strong>: Full e‑court system operational</li>
  <li><strong>District Courts</strong>: Swat, Punjab districts with biometric integration</li>
</ul>

<h2>Supreme Court 2025 Rules: What advocates must know</h2>
<p>The new rules make e‑filing <strong>mandatory</strong> at the apex court:</p>
<ul>
  <li>Scanned copies required with every petition</li>
  <li>Digital notices/orders replace paper dispatch</li>
  <li>Advocates must register mobile/email in CMS</li>
  <li>Video-link hearings officially permitted</li>
  <li>Cases filed electronically get priority listing</li>
</ul>

<h2>Step-by-step e‑filing process (Supreme Court &amp; High Courts)</h2>

<h3>1. Register on the court portal</h3>
<p><strong>Supreme Court:</strong> supremecourt.gov.pk/efiling<br />
<strong>Islamabad HC:</strong> mis.ihc.gov.pk/frmEcourt</p>
<p>Upload CNIC, bar council number, and contact details.</p>

<h3>2. Complete biometric verification (Punjab mandatory)</h3>
<ul>
  <li>Visit NADRA center or judicial biometric desk</li>
  <li>Get tracking number for case filing</li>
  <li><strong>No biometric = no filing</strong> in Punjab courts after Jan 2026</li>
</ul>

<h3>3. Prepare documents (PDF format)</h3>
<p>Required for every filing:</p>
<ul>
  <li>Petition/plaint (scanned clearly)</li>
  <li>Vakalatnama/power of attorney</li>
  <li>Annexures (index + pages)</li>
  <li>Court fee challan</li>
  <li>Party CNIC copies</li>
  <li>Contact details (mobile/email)</li>
</ul>

<h3>4. Fill online filing form</h3>
<p>Case details → Party information → Document upload → Fee verification → Submit → Get e‑filing ID</p>

<h3>5. Track scrutiny status</h3>
<p>Day 1–3: Acknowledgment email<br />
Day 4–7: Scrutiny complete<br />
Accepted → Hearing date assigned<br />
Objections → Fix by deadline</p>

<h2>Common e‑filing mistakes (and fixes)</h2>
<table>
  <thead>
    <tr>
      <th>Mistake</th>
      <th>Why it fails</th>
      <th>Fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Blurry scans</td>
      <td>Scrutiny rejection</td>
      <td>Use flatbed scanner, 300 DPI</td>
    </tr>
    <tr>
      <td>Missing biometric</td>
      <td>Punjab courts reject</td>
      <td>NADRA verification first</td>
    </tr>
    <tr>
      <td>Wrong case category</td>
      <td>Administrative delay</td>
      <td>Check court circulars</td>
    </tr>
    <tr>
      <td>No party contacts</td>
      <td>Notices bounce</td>
      <td>Verify emails before filing</td>
    </tr>
    <tr>
      <td>Large file sizes</td>
      <td>Upload failure</td>
      <td>Compress PDFs under 10MB</td>
    </tr>
  </tbody>
</table>

<h2>How Lawyer Diary simplifies e‑filing workflow</h2>
<p><strong>Organize everything in one place:</strong></p>
<ol>
  <li><strong>Document checklist templates</strong> per case type</li>
  <li><strong>Store biometric tracking numbers</strong> with each case</li>
  <li><strong>Track scrutiny deadlines</strong> automatically</li>
  <li><strong>Client portals</strong> for sharing filing status</li>
  <li><strong>Email integration</strong> for court notices</li>
</ol>
<p>Example workflow in Lawyer Diary:<br />
Case → E‑Filing Checklist → Upload Docs → Biometric # → Portal Submission → Track Status</p>

<h2>Quick checklist before every e‑filing</h2>
<ul>
  <li>CNIC + biometric verification complete</li>
  <li>All documents scanned clearly (PDF)</li>
  <li>File sizes under portal limits</li>
  <li>Party/counsel emails verified</li>
  <li>Court fee challan attached</li>
  <li>Case category confirmed</li>
</ul>

<h2>Start using Lawyer Diary for free</h2>
<p>Streamline e‑filing, cause lists, billing, and client communication in one platform built for Pakistani advocates.</p>
<p><a href="/sign-up">Create a free account</a></p>
<p><em>Last updated March 6, 2026. E-filing rules evolve quickly - always check latest court circulars.</em></p>
`,
  },
  {
    slug: "imran-khan-cases-pending-judicial-bias-or-lawyer-incompetence",
    image: "/images/blog/judge.svg",
    imageAlt: "Judge and courtroom illustration",
    title:
      "Why Imran Khan's Legal Cases Remain Pending: Judicial Bias or Lawyer Incompetence?",
    seoTitle: "Why Imran Khan's Legal Cases Remain Pending",
    description:
      "Why high-profile criminal cases can stay pending in Pakistan: backlog, procedure, adjournments, and the limits of what lawyers can control.",
    publishedAt: "2026-03-10",
    content: `
<h1>Why Imran Khan's Legal Cases Remain Pending: Judicial Bias or Lawyer Incompetence?</h1>
<p>Since 2022, former Prime Minister Imran Khan has faced multiple criminal and inquiry proceedings. Many people ask the same question: why do some matters move quickly at one stage but take months (or longer) at another?</p>
<p>This article takes a <strong>process-based</strong> view. It explains the most common, <strong>verifiable</strong> reasons high-profile cases remain pending in Pakistan—without assuming outcomes or motives.</p>
<hr />

<h2>Background: Why the timeline feels "stuck"</h2>
<p>In Pakistan, a single public figure can face parallel proceedings across forums (trial courts, accountability courts, anti-terrorism courts, and appellate benches). Even when a party gets relief in one matter (for example, a bail order), other pending FIRs or fresh proceedings can keep litigation active.</p>

<h2>Reason 1: Appellate backlogs are real</h2>
<p>High Courts and the Supreme Court carry heavy cause lists. Appeals, sentence suspension applications, and miscellaneous petitions are often listed according to roster, seniority, and administrative scheduling. Even a well-prepared appeal can sit in the queue.</p>
<ul>
  <li>More pending matters → fewer effective hearing dates.</li>
  <li>Benches change → matters can be re-listed or delayed.</li>
  <li>Interim applications (bail/suspension) may be heard separately.</li>
</ul>

<h2>Reason 2: Procedure can slow down even strong cases</h2>
<p>Delays often come from procedural steps rather than the merits:</p>
<ul>
  <li>Service of notices and submissions of paper books</li>
  <li>Calling for records from the trial court</li>
  <li>Objections by registry (format, annexures, attestation)</li>
  <li>Time needed for replies and rejoinders</li>
  <li>Availability of counsel, investigating officers, or witnesses</li>
  <li>Video-link or custody production logistics</li>
</ul>

<h2>Reason 3: Adjournments (from both sides) add up</h2>
<p>Adjournments can happen for ordinary reasons (judge on leave, counsel engaged elsewhere, missing record) and are common in high-volume courts. In politically sensitive cases, the number of connected applications and parties can multiply hearing time.</p>

<h2>Reason 4: Multiple cases create "litigation lock-in"</h2>
<p>When there are many FIRs or proceedings, the overall situation can look unchanged even if progress is happening behind the scenes. A person may secure relief in one forum while another forum schedules the next date weeks later.</p>
<p><strong>Practical impact:</strong> the public measures progress by release/outcome, while the courts measure progress by orders, listings, and compliance steps.</p>

<h2>So is it judicial bias or lawyer incompetence?</h2>
<p>It can be either in specific instances, but in practice many delays are explained by structural and procedural factors:</p>
<table>
  <thead>
    <tr>
      <th>What people assume</th>
      <th>What often explains it</th>
      <th>What lawyers can do</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>"The court is refusing to hear it"</td>
      <td>Roster/backlog/bench availability</td>
      <td>Move for early hearing with supporting grounds</td>
    </tr>
    <tr>
      <td>"The appeal is weak"</td>
      <td>Records, paper book, and service delays</td>
      <td>Complete filings fast; track objections daily</td>
    </tr>
    <tr>
      <td>"Lawyers are incompetent"</td>
      <td>Parallel proceedings and administrative steps</td>
      <td>Centralize strategy; coordinate across forums</td>
    </tr>
  </tbody>
</table>

<h2>How Pakistani advocates can avoid avoidable delays (for any case)</h2>
<ol>
  <li>Maintain a <strong>document checklist</strong> for every filing (annexures, pagination, attestation).</li>
  <li>Track <strong>registry objections</strong> and clear them immediately.</li>
  <li>Keep <strong>hearing dates</strong> and limitation deadlines in one calendar.</li>
  <li>Use a single matter file for all connected FIRs and applications.</li>
</ol>

<h2>Use Lawyer Diary to manage complex litigation</h2>
<p>When matters spread across multiple courts and dates, organization becomes the difference between progress and delay.</p>
<ul>
  <li>Store petitions, annexures, and orders in one place</li>
  <li>Track hearing dates and reminders per case</li>
  <li>Maintain checklists for filings and compliance steps</li>
</ul>
<p><a href="/sign-up">Create a free account</a></p>

<hr />
<p><em>Note: This is general legal-process information, not legal advice. For case-specific guidance, consult counsel and review the latest orders/cause lists.</em></p>
`,
  },
  {
    slug: "how-to-file-cases-online-pakistan-2026",
    image: "/images/blog/online.svg",
    imageAlt: "Laptop with legal documents for e-filing",
    title: "How to File Cases Online in Pakistan 2026 – Guide for Advocates",
    seoTitle: "How to File Cases Online in Pakistan (2026 Guide)",
    description:
      "A practical guide for Pakistani advocates on e-filing, online case tracking, and digital court systems in 2026.",
    publishedAt: "2026-02-16",
    content: `
<p>With courts across Pakistan increasingly moving online, advocates need to adapt to e-filing and digital case management. This guide walks you through the current landscape and how to stay organized.</p>

<h2>E-Filing in Pakistani Courts</h2>
<p>Several high courts—including the Lahore High Court, Islamabad High Court, and Sindh High Court—offer online case search, cause lists, and in some districts, e-filing. The Supreme Court of Pakistan also provides digital access to judgments and case status.</p>

<h2>Challenges for Advocates</h2>
<p>Manual diaries and scattered spreadsheets make it hard to track which cases are filed online, their status, and deadlines. Advocates often lose track of hearing dates or miss follow-ups when using paper-only systems.</p>

<h2>Using Lawyer Diary for Online Case Management</h2>
<p><a href="/">Lawyer Diary</a> helps you centralize case details, court information, and hearing schedules in one place. Whether you file online or in person, you can log case numbers, track status, and never miss a date. <a href="/sign-up">Create a free account</a> to see how it works.</p>

<h2>Best Practices</h2>
<ul>
  <li>Register for court portals (e.g., LHC, IHC) and save login credentials securely.</li>
  <li>Sync your physical filings with your digital records.</li>
  <li>Use a practice management tool like <a href="/">Lawyer Diary</a> to maintain a single source of truth.</li>
</ul>

<p>Ready to streamline your practice? <a href="/sign-up">Try Lawyer Diary free</a>—no credit card required.</p>
`,
  },
  {
    slug: "top-7-challenges-pakistani-lawyers-manual-diaries",
    image: "/images/blog/documents.svg",
    imageAlt: "Traditional paper diary and pen",
    title: "Top 7 Challenges Pakistani Lawyers Face with Manual Diaries (and Solutions)",
    seoTitle: "7 Problems with Manual Lawyer Diaries, and How to Fix Them",
    description:
      "From lost entries to missed hearings, discover the biggest pain points of manual law practice and how to fix them.",
    publishedAt: "2026-02-16",
    content: `
<p>Manual registers and paper diaries have served Pakistani advocates for decades. But in 2026, they create real bottlenecks. Here are the top seven challenges—and what to do about them.</p>

<h2>1. Lost or Illegible Entries</h2>
<p>Handwritten notes get smudged, lost, or become unreadable over time. There's no backup, no search, and no way to recover critical client or case details.</p>
<p><strong>Solution:</strong> Move to a cloud-based system like <a href="/">Lawyer Diary</a>. Your data is stored securely and searchable. <a href="/sign-up">Get started for free</a>.</p>

<h2>2. Missed Court Dates</h2>
<p>Without a centralized calendar, hearing dates scribbled in different registers easily get overlooked. Missing a date can damage client relationships and case outcomes.</p>
<p><strong>Solution:</strong> <a href="/">Lawyer Diary</a> includes a built-in calendar and hearing scheduler. Never miss a date again.</p>

<h2>3. Billing Delays and Errors</h2>
<p>Manual time tracking leads to underbilling, disputes, and delayed payments. Calculating fees from handwritten notes is error-prone.</p>
<p><strong>Solution:</strong> Use <a href="/">Lawyer Diary</a>'s PKR invoicing with GST support. Generate professional invoices in minutes.</p>

<h2>4. No Team Visibility</h2>
<p>In multi-partner firms, no one knows who's handling what. Case handovers are chaotic, and client communication suffers.</p>
<p><strong>Solution:</strong> Role-based access and shared case management in <a href="/">Lawyer Diary</a> keep everyone aligned. <a href="/#for-firms">Learn more for firms</a>.</p>

<h2>5. Client Data Scattered Everywhere</h2>
<p>Contact details, case history, and documents live in different notebooks, files, and phones. Finding information wastes valuable time.</p>
<p><strong>Solution:</strong> One workspace for clients, matters, and documents. <a href="/sign-up">Start free</a>.</p>

<h2>6. Compliance and Audit Risks</h2>
<p>Paper records make audits and compliance checks difficult. Proving what was communicated, when, and to whom becomes nearly impossible.</p>
<p><strong>Solution:</strong> Digital records with timestamps and proper data retention. <a href="/privacy">Our privacy policy</a> outlines how we handle data.</p>

<h2>7. Scaling Limitations</h2>
<p>As your practice grows, manual systems break down. Adding associates or opening another chamber multiplies the chaos.</p>
<p><strong>Solution:</strong> <a href="/">Lawyer Diary</a> scales from solo practitioners to larger firms. <a href="/sign-up">Try it free</a>.</p>

<p>Ready to leave manual diaries behind? <a href="/sign-up">Create a free account</a> today.</p>
`,
  },
  {
    slug: "pkr-invoicing-tax-compliance-law-firms-pakistan",
    image: "/images/blog/printing-invoices.svg",
    imageAlt: "Invoice and billing illustration",
    title: "PKR Invoicing & Tax Compliance for Law Firms in Pakistan",
    description:
      "How to generate compliant invoices in Pakistani Rupees, handle GST, and stay on top of tax reporting.",
    publishedAt: "2026-02-16",
    content: `
<p>Law firms in Pakistan must issue proper invoices in PKR and comply with GST and tax regulations. This guide covers the essentials and how software can help.</p>

<h2>Requirements for Legal Invoices in Pakistan</h2>
<p>Invoices should include: client name and details, description of services, amount in PKR, GST where applicable, and payment terms. Manual invoice creation is time-consuming and prone to errors.</p>

<h2>GST for Legal Services</h2>
<p>Legal services in Pakistan may be subject to GST. Accurate recording of taxable and non-taxable amounts, along with proper documentation, is essential for compliance.</p>

<h2>Time Tracking and Billing</h2>
<p>Many advocates bill by the hour or per matter. Without proper time tracking, you may underbill or lose track of billable work. A system that logs time and converts it to invoice lines saves hours each month.</p>

<h2>How Lawyer Diary Helps</h2>
<p><a href="/">Lawyer Diary</a> offers native PKR invoicing with GST support. Create invoices quickly, record payments, and maintain a clear audit trail. <a href="/sign-up">Create a free account</a> to see billing features in action.</p>

<h2>Best Practices</h2>
<ul>
  <li>Issue invoices promptly after completing work.</li>
  <li>Keep digital copies of all invoices and payment receipts.</li>
  <li>Use software that supports PKR and local tax rules.</li>
</ul>

<p>Simplify your billing with <a href="/">Lawyer Diary</a>. <a href="/sign-up">Get started free</a>.</p>
`,
  },
  {
    slug: "lawyer-diary-vs-manual-register-vs-indian-apps",
    image: "/images/blog/documents.svg",
    imageAlt: "Comparison and choice of options",
    title: "Comparison: Lawyer Diary vs Manual Register vs Indian Apps",
    description:
      "An honest comparison of practice management options for Pakistani advocates—manual, Indian SaaS, and Lawyer Diary.",
    publishedAt: "2026-02-16",
    content: `
<p>Choosing the right practice management approach matters. Here's how Lawyer Diary stacks up against manual registers and Indian legal tech apps.</p>

<h2>Manual Register / Paper Diary</h2>
<p><strong>Pros:</strong> Familiar, no internet required, low cost.</p>
<p><strong>Cons:</strong> No backup, no search, no calendar sync, no invoicing, hard to scale. Easy to lose or damage. No team collaboration.</p>
<p><strong>Verdict:</strong> Fine for very small, low-volume practices. Not suitable for growth or compliance.</p>

<h2>Indian Legal Tech Apps</h2>
<p>Several apps from India offer case management and billing. They're feature-rich but often built for Indian courts, INR, and local regulations.</p>
<p><strong>Pros:</strong> Digital, cloud-based, some good features.</p>
<p><strong>Cons:</strong> INR-centric, Indian court structures, GST rules that don't match Pakistan. Support and updates may not prioritize Pakistani users. Currency and compliance mismatches.</p>
<p><strong>Verdict:</strong> Useful concepts, but not built for Pakistani advocates.</p>

<h2>Lawyer Diary – Built for Pakistan</h2>
<p><a href="/">Lawyer Diary</a> is designed specifically for Pakistani law firms and solo practitioners.</p>
<ul>
  <li><strong>PKR native:</strong> Invoicing, GST, and financials in Pakistani Rupees.</li>
  <li><strong>Local courts:</strong> Works with how you actually practice—Lahore, Karachi, Islamabad, and beyond.</li>
  <li><strong>No lock-in:</strong> Lawyer Diary is free to use.</li>
  <li><strong>Support:</strong> Built by a team that understands Pakistani legal practice.</li>
</ul>
<p><a href="/sign-up">Create a free account</a> and see the difference.</p>

<h2>Summary</h2>
<p>Manual = cheap but risky. Indian apps = powerful but not localized. Lawyer Diary = purpose-built for Pakistan. <a href="/">Learn more</a> or <a href="/sign-up">try free</a>.</p>
`,
  },
  {
    slug: "manage-court-hearings-calendar-pakistan",
    image: "/images/blog/calendar.svg",
    imageAlt: "Calendar and schedule illustration",
    title: "How to Manage Court Hearings and Calendar in Pakistan",
    description:
      "Practical tips for advocates to never miss a hearing, manage multiple courts, and stay organized.",
    publishedAt: "2026-02-16",
    content: `
<p>Juggling hearings across district courts, high courts, and tribunals is one of the toughest parts of legal practice in Pakistan. Here's how to stay on top of it.</p>

<h2>The Calendar Chaos</h2>
<p>Hearings get logged in diaries, sticky notes, phone reminders, and court websites. Without one central place, something gets missed. Clients lose trust when you miss a date.</p>

<h2>Best Practices</h2>
<ul>
  <li>Maintain a single master calendar for all matters.</li>
  <li>Sync with court cause lists where available (LHC, IHC, etc.).</li>
  <li>Set reminders a day or a week before critical hearings.</li>
  <li>Note which court, judge, and case so you're prepared.</li>
</ul>

<h2>Using Lawyer Diary</h2>
<p><a href="/">Lawyer Diary</a> includes a built-in calendar and hearing scheduler. Log hearings by matter, court, and date. Get reminders and keep your team informed. <a href="/sign-up">Try it free</a>.</p>

<p>Stop scrambling. <a href="/">See Lawyer Diary's calendar features</a> and <a href="/sign-up">create a free account</a>.</p>
`,
  },
  {
    slug: "client-management-pakistani-law-firms",
    image: "/images/blog/team.svg",
    imageAlt: "Team and collaboration illustration",
    title: "Client Management for Pakistani Law Firms – Best Practices",
    description:
      "How to organize client data, communication, and case history for better service and retention.",
    publishedAt: "2026-02-16",
    content: `
<p>Good client management builds trust, reduces confusion, and helps you retain clients. Here are best practices for Pakistani law firms.</p>

<h2>Centralize Client Information</h2>
<p>Keep client names, contacts, and case summaries in one place. Avoid spreadsheets and scattered notebooks—they lead to duplicate entries and outdated info.</p>

<h2>Track Communication</h2>
<p>Note important calls, emails, and meetings. When a client calls after six months, you'll know the context immediately.</p>

<h2>Link Clients to Matters</h2>
<p>One client may have multiple matters. Ensure your system links clients to cases clearly so billing and status updates are accurate.</p>

<h2>Lawyer Diary for Client Management</h2>
<p><a href="/">Lawyer Diary</a> offers dedicated client and case management. Add clients, attach matters, and keep everything searchable. <a href="/sign-up">Start free</a>.</p>

<p>Improve your client relationships. <a href="/">Explore Lawyer Diary</a> and <a href="/sign-up">sign up free</a>.</p>
`,
  },
  {
    slug: "digital-transformation-law-firms-pakistan",
    image: "/images/blog/online.svg",
    imageAlt: "Online and digital workspace illustration",
    title: "Digital Transformation for Law Firms in Lahore, Karachi & Islamabad",
    seoTitle: "Digital Tools for Law Firms in Lahore, Karachi, Islamabad",
    description:
      "Why Pakistani law firms are going digital and how to make the transition smoothly.",
    publishedAt: "2026-02-16",
    content: `
<p>Law firms across Lahore, Karachi, and Islamabad are digitizing—and for good reason. Courts are moving online, clients expect faster responses, and competition is increasing.</p>

<h2>Why Go Digital?</h2>
<p>E-filing, online cause lists, and digital judgments are becoming the norm. Firms that rely only on paper are at a disadvantage. Clients also expect prompt updates and professional invoicing.</p>

<h2>Where to Start</h2>
<p>Begin with one core area: case management, billing, or calendar. Choose a tool built for Pakistan—<a href="/">Lawyer Diary</a> covers all three with PKR invoicing and local court workflows.</p>

<h2>Making the Switch</h2>
<p>Migrate gradually. Start with new matters, then backfill key existing cases. Train your team and keep a transition period where paper and digital coexist.</p>

<p>Ready to transform your practice? <a href="/sign-up">Create your free Lawyer Diary account</a>.</p>
`,
  },
  {
    slug: "solo-practitioners-pakistan-legal-software",
    image: "/images/blog/documents.svg",
    imageAlt: "Documents and organization illustration",
    title: "Why Solo Practitioners in Pakistan Need Legal Practice Software",
    seoTitle: "Legal Software for Solo Lawyers in Pakistan",
    description:
      "Solo advocates often skip software—but the right tool can save hours and win more clients.",
    publishedAt: "2026-02-16",
    content: `
<p>Solo practitioners wear many hats. Adding "software" to the list can feel overwhelming. But the right practice management tool pays for itself in time saved and fewer missed deadlines.</p>

<h2>Time You Get Back</h2>
<p>Automated invoicing, a searchable client list, and a central calendar mean less admin and more billable work. Solo advocates using <a href="/">Lawyer Diary</a> report saving 10+ hours per month.</p>

<h2>Professional Image</h2>
<p>Clean invoices, on-time follow-ups, and organized case files impress clients. A professional setup helps you compete with larger firms.</p>

<h2>Peace of Mind</h2>
<p>Never wonder if you missed a hearing or forgot to bill. Cloud backup means your data is safe even if your laptop fails.</p>

<p><a href="/#for-solo">Lawyer Diary is built for solo practitioners</a>. <a href="/sign-up">Create a free account</a>.</p>
`,
  },
  {
    slug: "gst-tax-reporting-advocates-pakistan",
    image: "/images/blog/receipt.svg",
    imageAlt: "Receipt and accounting illustration",
    title: "GST and Tax Reporting for Advocates in Pakistan",
    description:
      "A primer on GST applicability, record-keeping, and how software can simplify compliance.",
    publishedAt: "2026-02-16",
    content: `
<p>Advocates in Pakistan must keep accurate records for tax and GST purposes. This guide covers the basics and how technology helps.</p>

<h2>GST on Legal Services</h2>
<p>Legal services may be subject to GST depending on the nature of work and client. Proper invoicing and documentation are critical.</p>

<h2>Record-Keeping Requirements</h2>
<p>Maintain invoices, payment receipts, and expense records. Digital records are acceptable and often easier to manage and audit.</p>

<h2>How Lawyer Diary Helps</h2>
<p><a href="/">Lawyer Diary</a> generates PKR invoices with GST fields and keeps a clear audit trail. Export data when needed for tax filing. <a href="/sign-up">Try free</a>.</p>

<p>Simplify your tax compliance. <a href="/">Learn more about Lawyer Diary</a> and <a href="/sign-up">start free</a>.</p>
`,
  },
  {
    slug: "signs-law-firm-needs-practice-management",
    image: "/images/blog/documents.svg",
    imageAlt: "Organized documents illustration",
    title: "5 Signs Your Law Firm Needs Practice Management Software",
    description:
      "Are you outgrowing paper and spreadsheets? Here are the warning signs.",
    publishedAt: "2026-02-16",
    content: `
<p>You might not need software on day one. But as your practice grows, these five signs suggest it's time to switch.</p>

<h2>1. You've Missed a Court Date</h2>
<p>One missed hearing can damage a case and a client relationship. If dates are scattered across notebooks and phones, the risk is real.</p>

<h2>2. Invoicing Takes Too Long</h2>
<p>Spending hours each month on manual invoices means lost billable time. Automated <a href="/">PKR invoicing</a> in Lawyer Diary cuts that down dramatically.</p>

<h2>3. Clients Ask "What's the Status?"</h2>
<p>If you're digging through papers to answer, you need a searchable system. <a href="/">Lawyer Diary</a> puts case status at your fingertips.</p>

<h2>4. You're Adding Team Members</h2>
<p>With associates or staff, shared access to clients and cases becomes essential. Role-based access in <a href="/">Lawyer Diary</a> keeps everyone aligned.</p>

<h2>5. You Worry About Data Loss</h2>
<p>Paper burns. Laptops fail. Cloud backup in <a href="/">Lawyer Diary</a> protects your practice data.</p>

<p>Recognize these signs? <a href="/sign-up">Create a free account</a>.</p>
`,
  },
  {
    slug: "switching-paper-diaries-lawyer-diary",
    image: "/images/blog/documents.svg",
    imageAlt: "Switching from paper to digital illustration",
    title: "Switching from Paper Diaries to Lawyer Diary – A Step-by-Step Guide",
    seoTitle: "How to Move from a Paper Diary to Lawyer Diary",
    description:
      "How to migrate from manual registers to digital practice management without chaos.",
    publishedAt: "2026-02-16",
    content: `
<p>Moving from paper to software doesn't have to be disruptive. Follow these steps for a smooth transition.</p>

<h2>Step 1: Sign Up and Explore</h2>
<p><a href="/sign-up">Create your free Lawyer Diary account</a>. Take a few days to add a couple of test clients and matters. Get comfortable with the interface.</p>

<h2>Step 2: Add Active Matters First</h2>
<p>Start with your most important, active cases. Enter client details, case type, court, and next hearing date. This quickly becomes your working system.</p>

<h2>Step 3: Migrate Billing</h2>
<p>Set up your fee structure and add recent unbilled work. Generate a few invoices to see how PKR and GST work in <a href="/">Lawyer Diary</a>.</p>

<h2>Step 4: Keep Paper as Backup (Temporarily)</h2>
<p>Run paper and digital in parallel for a month. Once you trust the system, phase out the manual register.</p>

<h2>Step 5: Train Your Team</h2>
<p>If you have staff or associates, walk them through <a href="/">Lawyer Diary</a>. Role-based access means everyone sees what they need.</p>

<p>Ready to switch? <a href="/sign-up">Start free</a>.</p>
`,
  },
  {
    slug: "time-tracking-billing-pakistani-advocates",
    image: "/images/blog/calendar.svg",
    imageAlt: "Time tracking and scheduling illustration",
    title: "Time Tracking and Billing for Pakistani Advocates",
    description:
      "How to accurately track billable hours and convert them into professional PKR invoices.",
    publishedAt: "2026-02-16",
    content: `
<p>Many advocates bill by the hour but struggle to track time accurately. The result: underbilling and lost revenue. Here's how to fix it.</p>

<h2>The Underbilling Problem</h2>
<p>Without a system, you estimate. Estimates are usually low. Clients don't complain, but your revenue suffers.</p>

<h2>Best Practices</h2>
<ul>
  <li>Log time as you work, not at month-end.</li>
  <li>Use categories: research, drafting, court appearance, client meeting.</li>
  <li>Convert time entries into invoice lines automatically where possible.</li>
</ul>

<h2>Lawyer Diary Time & Billing</h2>
<p><a href="/">Lawyer Diary</a> helps you record time by matter, then generate PKR invoices with GST. Less admin, more accuracy. <a href="/sign-up">Try free</a>.</p>

<p>Stop leaving money on the table. <a href="/">See Lawyer Diary</a> and <a href="/sign-up">create a free account</a>.</p>
`,
  },
  {
    slug: "team-collaboration-multi-partner-law-firms",
    image: "/images/blog/team.svg",
    imageAlt: "Law firm team collaboration illustration",
    title: "Team Collaboration for Multi-Partner Law Firms in Pakistan",
    description:
      "How to keep partners and associates aligned on clients, cases, and billing.",
    publishedAt: "2026-02-16",
    content: `
<p>Multi-partner firms and firms with associates need shared visibility. Without it, case handovers are messy and client service suffers.</p>

<h2>Shared Case Access</h2>
<p>Partners and associates should see matters they're working on without digging through personal files. A central system with role-based access solves this.</p>

<h2>Clear Ownership</h2>
<p>Assign matters to specific lawyers. Everyone knows who's responsible. Handovers are documented, not verbal.</p>

<h2>Unified Billing</h2>
<p>Firm-wide invoicing in PKR with GST, with the ability to filter by matter owner or client. <a href="/">Lawyer Diary</a> supports team billing out of the box.</p>

<p><a href="/#for-firms">Lawyer Diary is built for law firms</a>. <a href="/sign-up">Create a free account</a>.</p>
`,
  },
  {
    slug: "data-security-backup-legal-practices",
    image: "/images/blog/security-on.svg",
    imageAlt: "Data security and lock illustration",
    title: "Data Security and Backup for Legal Practices in Pakistan",
    description:
      "How to protect client data and ensure business continuity with the right tools.",
    publishedAt: "2026-02-16",
    content: `
<p>Client data is sensitive. Losing it—to theft, hardware failure, or disaster—can destroy a practice. Here's how to protect it.</p>

<h2>Why Backup Matters</h2>
<p>Laptops fail. Phones get lost. Offices face fires or floods. Without backup, years of case files and client records can vanish.</p>

<h2>Cloud vs. Local</h2>
<p>Cloud-based systems like <a href="/">Lawyer Diary</a> store data on secure servers with automatic backups. Access from any device; data survives local disasters.</p>

<h2>Security Best Practices</h2>
<ul>
  <li>Use strong passwords and enable 2FA where available.</li>
  <li>Choose vendors that comply with data protection norms (see our <a href="/privacy">Privacy Policy</a>).</li>
  <li>Limit access to sensitive data by role.</li>
</ul>

<p><a href="/">Lawyer Diary</a> uses encryption and secure hosting. <a href="/sign-up">Start free</a> and rest easy.</p>
`,
  },
  {
    slug: "first-month-with-lawyer-diary",
    image: "/images/blog/online.svg",
    imageAlt: "Getting started and growth illustration",
    title: "Your First Month with Lawyer Diary",
    description:
      "A practical four-week setup plan for getting value from your free Lawyer Diary workspace.",
    publishedAt: "2026-02-16",
    content: `
<p>You've created a free <a href="/">Lawyer Diary</a> account. Here is how to build a useful practice workspace during your first month.</p>

<h2>Week 1: Add Core Data</h2>
<p>Add your top 10–20 clients and active matters. Set up your calendar with upcoming hearings. Generate at least one invoice to test billing.</p>

<h2>Week 2: Use It Daily</h2>
<p>Check <a href="/">Lawyer Diary</a> every day. Log new matters, update case status, and use the calendar. The more you use it, the more you'll see the benefit.</p>

<h2>Week 3: Involve Your Team</h2>
<p>If you have staff, add them. Test collaboration, role assignments, and shared case visibility.</p>

<h2>Week 4: Evaluate</h2>
<p>Review what is saving time, where records are still incomplete, and which daily habits your team should keep. <a href="/sign-up">Create a free account</a> if you have not started yet.</p>

<p>Your workspace remains available free of charge. <a href="/">Learn more</a> or <a href="/sign-up">get started for free</a>.</p>
`,
  },
  {
    slug: "pakistan-lawyers-courts-fuel-crisis-global-tensions",
    image: "/images/blog/judge.svg",
    imageAlt: "Court and justice illustration representing Pakistan legal system under operational stress",
    title:
      "How Recent Conflicts and the Fuel Crisis Are Affecting Lawyers and Courts in Pakistan",
    seoTitle: "How the Fuel Crisis Affects Lawyers and Courts in Pakistan",
    description:
      "Adv Misbah Akram Rana on higher fuel costs, power instability, growing dockets, and how global tensions ripple into daily court life and what might help.",
    publishedAt: "2026-04-05",
    content: `
<h1>How Recent Conflicts and the Fuel Crisis Are Affecting Lawyers and Courts in Pakistan</h1>
<p><strong>By Adv Misbah Akram Rana</strong></p>
<p>Hey everyone I have been keeping an eye on the news, and it is striking how quickly things can shift. Tensions involving the United States, Israel, and Iran have flared again, and that has sent ripples all the way to Pakistan, where we are already grappling with serious fuel shortages. What really caught my attention is how this double pressure is hitting <strong>lawyers</strong> and the <strong>judgment process</strong> in our legal system. It is not distant headline stuff; it is affecting day to day operations in courts across the country. Here is a plain language breakdown.</p>

<h2>Fuel prices and the daily commute to court</h2>
<p>Conflict in the Middle East pushed global oil prices higher almost overnight. Pakistan relies heavily on imported fuel, so costs for petrol and diesel jumped fast. Lawyers who commute to high courts or district courts every day feel it in their wallets. Many drive their own cars or use taxis and public transport for client meetings and hearings. When filling the tank eats a bigger share of the budget, some hearings get rescheduled because travel becomes too costly. Clients in smaller towns or rural areas face the same strain they miss appointments, and files sit longer than usual.</p>

<h2>Power supply, generators, and courtroom conditions</h2>
<p>Fuel problems also hit <strong>electricity</strong>. Courts depend on generators during load shedding, but with fuel expensive and sometimes scarce, backups do not run as reliably. Judges and court staff work in difficult conditions heat, poor lighting, weak fans. Case record systems slow down or fail during outages; arguments get cut short and judgments take longer to prepare. Friends in practice tell me whole sessions are postponed simply because power dropped at the worst moment.</p>

<h2>Judgments, backlog, and new kinds of disputes</h2>
<p>The backlog was already a challenge; these issues make it worse. Judges face more delays from lawyers who cannot reach court on time and from technical failures tied to unstable power. Timelines that once ran in weeks can stretch into months. Higher transport costs also feed the courts: businesses under stress produce more <strong>contract breaches</strong>, payment defaults, and labour complaints. Lawyers take on heavier dockets while their own office costs rise.</p>

<h2>International angles and practice on the ground</h2>
<p>Sanctions and trade friction from the wider situation affect Pakistani importers and exporters. Lawyers in trade and compliance see more work navigating restrictions on goods and payments even as fuel shortages make it harder to collect documents quickly or travel for consultations. Firms in Lahore, Karachi, and Islamabad lean on calls and video links, but internet quality varies, and not every client is comfortable online.</p>

<h2>Where we are—and what could help</h2>
<p>It is a tough moment for the legal community. Global tension plus local fuel stress raises costs, lowers efficiency, and slows justice in ways that hurt ordinary people most. I hope policymakers consider targeted support—ideas like relief for court-related travel or stronger backup power—so the system does not stall. Meanwhile, practitioners are adapting where they can; keeping <a href="/features/court-hearing-diary">hearings and deadlines organised</a> in one place helps when travel and power are unpredictable. If you are not on a digital diary yet, <a href="/sign-up">try a structured calendar and matter record</a> so rescheduling and backlog do not slip through the cracks.</p>

<h2>Over to you</h2>
<p>What are your thoughts? Have you noticed delays in court lately, or lawyers in your circle struggling with fuel and travel costs? Share your experiences below—I would love to hear them. Let us keep the conversation going and hope for smoother times ahead.</p>
<hr />
<p><em>Views are the author’s own. Court practice varies by district and forum; always verify local notices and rules.</em></p>
`,
  },
  {
    slug: "why-every-lawyer-pakistan-needs-lawyer-management-system-2026",
    image: "/images/blog/online.svg",
    imageAlt: "Advocate using lawyer management and case software on a laptop in Pakistan",
    title: "Why Every Lawyer in Pakistan Needs a Lawyer Management System in 2026",
    seoTitle: "Why Pakistani Lawyers Need a Case Management System",
    description:
      "Rao Ali Mushtaq on digitizing your practice: why legal case management matters in Pakistan, common pain points, and how Vakeel Diary helps advocates and firms.",
    publishedAt: "2026-04-06",
    content: `
<h1>Why Every Lawyer in Pakistan Needs a Lawyer Management System in 2026</h1>
<p><strong>By Rao Ali Mushtaq</strong></p>

<p>The legal profession in Pakistan is evolving rapidly. Advocates and law firms are managing increasing caseloads, strict court schedules, and complex client demands. Traditional methods—physical diaries, loose files, and manual tracking—often lead to missed hearings, disorganized records, and lost productivity. This is where a modern <a href="https://vakeeldiary.com/">lawyer management system</a> becomes essential.</p>

<p>Also known as <strong>legal case management software</strong> or a <strong>lawyer practice management system</strong>, these tools help Pakistani lawyers centralize their entire practice in one secure platform. From solo advocates in Lahore, Karachi, or Islamabad to growing multi-lawyer firms, adopting the right system can transform how you handle cases, clients, and daily operations. If you are comparing options, start with a purpose-built platform such as <a href="https://vakeeldiary.com/">Vakeel Diary</a>—designed for how courts and chambers actually work in Pakistan.</p>

<h2>Why lawyers in Pakistan need a dedicated lawyer management system</h2>
<p>Running a law practice without proper digital tools creates several common challenges:</p>

<ul>
  <li><strong>Risk of missed court dates and deadlines.</strong> Overlooking a hearing or limitation period can harm your client’s case and your professional reputation. A <a href="https://vakeeldiary.com/calendar">central hearing calendar with reminders</a> reduces that risk.</li>
  <li><strong>Scattered client and case information.</strong> Details spread across notebooks, emails, WhatsApp chats, and physical files make quick retrieval difficult. <a href="https://vakeeldiary.com/">Case and client records in one place</a> fix that.</li>
  <li><strong>Inefficient billing and financial tracking.</strong> Manual invoicing and expense recording consume valuable time and often lead to delayed payments.</li>
  <li><strong>Poor team coordination.</strong> Juniors, clerks, and senior advocates struggle to stay aligned without a shared system—something <a href="https://vakeeldiary.com/#for-firms">firm-wide practice software</a> is built to solve.</li>
  <li><strong>Difficulty scaling the practice.</strong> As your caseload grows, manual processes become unsustainable and increase the chance of errors.</li>
</ul>

<p>A robust <strong>case management software for lawyers in Pakistan</strong> addresses these issues by providing a single workspace for cases, calendars, documents, billing, and tasks. Lawyers who switch to such systems often report saving 10–15 hours per week, reducing administrative stress, and improving client satisfaction.</p>

<p>In today’s competitive legal landscape, having organized, accessible records is no longer optional—it’s a practical necessity for compliance, efficiency, and growth. You can <a href="/sign-up">create a free Lawyer Diary account</a> to see how a structured diary feels in real practice.</p>

<h2>Why Vakeel Diary is one of the best lawyer management systems for Pakistani advocates</h2>
<p>When searching for a solution tailored to local needs, <strong>Vakeel Diary</strong> (available at <a href="https://vakeeldiary.com/">vakeeldiary.com</a>) stands out as a strong choice for Pakistani lawyers and law firms.</p>

<p>Unlike generic international tools, Vakeel Diary is designed with the realities of legal practice in Pakistan in mind—including court procedures, cause lists, and day-to-day workflows of advocates.</p>

<p><strong>Key strengths that make it particularly suitable include:</strong></p>

<ul>
  <li><strong>Comprehensive case &amp; matter management.</strong> Maintain complete digital records of clients, cases, court details, orders, and history in one organized place—see <a href="https://vakeeldiary.com/">features on the homepage</a>.</li>
  <li><strong>Smart hearing calendar and reminders.</strong> Schedule court dates, chamber work, and deadlines with notifications to help prevent missed appearances—explore <a href="https://vakeeldiary.com/calendar">calendar and hearings</a>.</li>
  <li><strong>Simplified billing and payment tracking.</strong> Record time, generate professional invoices, monitor expenses, and maintain clear financial records.</li>
  <li><strong>Secure cloud document storage.</strong> Store case files safely with controlled access for team members, enabling better collaboration.</li>
  <li><strong>Flexibility for solo practitioners and firms.</strong> Works for individual advocates as well as small to medium-sized law firms—read <a href="https://vakeeldiary.com/#for-solo">solo</a> and <a href="https://vakeeldiary.com/#for-firms">firm</a> sections on the site.</li>
</ul>

<p>Vakeel Diary focuses on simplicity and practicality. It delivers the core functions lawyers actually use daily without overwhelming complexity, making it easier to adopt and integrate into existing workflows. For more perspectives, browse the <a href="https://vakeeldiary.com/blog">Lawyer Diary blog</a>.</p>

<h2>How a good lawyer diary system improves daily practice</h2>
<p>Many advocates using modern <strong>lawyer diary software</strong> like Vakeel Diary experience noticeable improvements:</p>

<ul>
  <li>Fewer missed hearings and better preparation for court dates</li>
  <li>Faster access to case history and client updates</li>
  <li>More consistent billing cycles and improved cash flow</li>
  <li>Reduced paperwork and lower risk of lost documents</li>
  <li>Greater peace of mind knowing everything is backed up and searchable</li>
</ul>

<p>Whether you specialize in civil law, criminal matters, family disputes, or corporate cases, a well-suited lawyer management system adapts to your practice style rather than forcing major changes. Ready to try it? <a href="https://vakeeldiary.com/sign-up">Create your account on Vakeel Diary</a>.</p>

<h2>Final thoughts on choosing the right lawyer management system in Pakistan</h2>
<p>As the legal sector in Pakistan continues to digitize, tools like case management software are helping advocates work smarter, serve clients better, and build more sustainable practices. The right system reduces chaos, saves time, and lets you focus on what matters most—effective legal representation.</p>

<p>Vakeel Diary has positioned itself as a practical, locally relevant option for lawyers looking to modernize their practice efficiently. If you’re still managing your cases with traditional diaries and spreadsheets, exploring a dedicated lawyer management system could be one of the most valuable steps you take this year.</p>

<p><a href="https://vakeeldiary.com/contact">Contact the team</a> if you have questions, or go straight to <a href="https://vakeeldiary.com/sign-up">vakeeldiary.com/sign-up</a> to get started.</p>
<hr />
<p><em>Views are the author’s own. Software features may change; confirm current offerings on <a href="https://vakeeldiary.com/">vakeeldiary.com</a>.</em></p>
`,
  },
  {
    slug: "business-registration-pakistan",
    image: "/images/blog/documents.svg",
    imageAlt: "Business and company registration documents in Pakistan",
    title: "Business Registration Pakistan: Types and First Steps",
    description:
      "Overview of business structures in Pakistan, how they connect to SECP, and what to prepare before you incorporate.",
    publishedAt: "2026-04-05",
    content: `
<h2>Choosing a structure before SECP filing</h2>
<p>Most founders choose a private company when they want limited liability and a clear shareholding map. Sole proprietorships and partnerships follow different rules; confirm your path with a qualified advisor.</p>
<ul>
  <li><strong>Private limited company:</strong> common for SMEs and startups.</li>
  <li><strong>Single-member company:</strong> when one owner wants corporate form.</li>
  <li><strong>Other structures:</strong> compare tax and compliance with your accountant.</li>
</ul>
<h2>What to prepare early</h2>
<p>Gather director CNICs, registered office details, and a short business description. Name availability checks reduce back-and-forth on the portal.</p>
<p>For a full walkthrough of <strong>SECP company registration Pakistan</strong> steps, see our dedicated guide linked from the blog index.</p>
`,
  },
  {
    slug: "task-scams-pakistan-2026-submit-300-earn-500-fraud",
    image: "/images/blog/online.svg",
    imageAlt: "Phone chat illustration representing online scams in Pakistan",
    title:
      "Task Scams in Pakistan 2026: How “Submit 300 PKR & Earn 500 PKR” Frauds Are Stealing Money",
    seoTitle: "Task Scams in Pakistan: How “Submit 300, Earn 500” Works",
    description:
      "A practical 2026 guide to Pakistan’s WhatsApp/Telegram “task scam” pattern—how it works, why people fall for it, and what to do if you’re already a victim.",
    publishedAt: "2026-04-20",
    content: `
<h1>Task Scams in Pakistan 2026: How “Submit 300 PKR &amp; Earn 500 PKR” Frauds Are Stealing Money from People</h1>
<p><strong>By Rao Muhammad Ali Mushtaq</strong></p>

<p>In 2026, a new wave of online “task scams” is targeting Pakistanis through WhatsApp, Telegram, and Facebook.</p>
<p>They promise easy money for clicks, likes, or reviews, but the story usually ends the same way: the victim loses money.</p>

<h2>How the task scam works (step-by-step)</h2>
<h3>1) You get an invitation</h3>
<p>A message says: “Earn 500–2000 PKR daily by doing simple online tasks. No investment needed!”</p>

<h3>2) Small tasks and small payments (to build trust)</h3>
<p>They ask you to like a YouTube video, rate a product, or click a link.</p>
<p>After 1–2 tasks, they sometimes send a small amount (e.g., 300–600 PKR) via EasyPaisa, JazzCash, or bank transfer.</p>

<h3>3) “Submit money to unlock bigger rewards”</h3>
<p>Next they say: “To get bigger tasks and withdraw your earnings, submit just 300 PKR as a ‘task fee’ or ‘level up’ amount.”</p>
<ul>
  <li>You send 300 PKR.</li>
  <li>They show a fake dashboard with a growing balance (e.g., 500 PKR, 1500 PKR).</li>
</ul>

<h3>4) The trap gets bigger</h3>
<p>They keep demanding higher deposits: 1000 PKR, 5000 PKR, 20,000 PKR—claiming it’s for “higher-level tasks” or to “release your total earnings.”</p>
<p>Each payment is framed as the last step before withdrawal.</p>

<h3>5) You lose everything</h3>
<p>The scammer blocks you, the dashboard stops working, and the money is gone.</p>

<h2>Where it’s happening in Pakistan (2026)</h2>
<p>This “submit 300 PKR” scam pattern is being reported across major cities like Islamabad, Lahore, and Karachi, and also in smaller cities.</p>
<p>Some banks have publicly warned customers about “task scams” and similar social-engineering frauds.</p>

<h2>Why people fall for it</h2>
<ul>
  <li><strong>The first small payments look real</strong> and create trust.</li>
  <li><strong>Fake screenshots and dashboards</strong> make it feel official.</li>
  <li><strong>Pressure tactics</strong> like “limited time offer” or “only 5 spots left.”</li>
  <li><strong>Vulnerable audiences</strong> such as students, housewives, and people seeking extra income.</li>
</ul>
<p><strong>Important:</strong> Real online jobs do not ask you to pay money first in order to earn money.</p>

<h2>How to protect yourself (simple rules)</h2>
<ul>
  <li><strong>Never send money</strong> for any “task”, “level up”, “unlock”, or “withdrawal fee”.</li>
  <li>If it sounds too easy (clicks = 500 PKR daily), assume it’s a scam.</li>
  <li>Ignore unsolicited messages from unknown numbers or groups.</li>
  <li>Never share banking details, OTPs, or screen access with strangers.</li>
  <li>Do not join unknown WhatsApp/Telegram earning groups.</li>
</ul>

<h2>What to do if you have already been scammed</h2>
<p>Act fast—every hour matters.</p>
<ul>
  <li><strong>Stop all contact:</strong> block the number immediately. Do not send more money.</li>
  <li><strong>Report the scam number:</strong> ask your mobile network to block it (Jazz, Zong, Telenor, Ufone).</li>
  <li><strong>Report to PTA:</strong> dial 0800-55055 or submit a complaint at <a href="https://complaint.pta.gov.pk/" rel="noopener noreferrer" target="_blank">complaint.pta.gov.pk</a>.</li>
</ul>

<h3>File a complaint with FIA Cyber Crime (most important)</h3>
<p>FIA is the official agency for online financial fraud in Pakistan.</p>
<ul>
  <li>Submit online: <a href="https://complaint.fia.gov.pk/" rel="noopener noreferrer" target="_blank">complaint.fia.gov.pk</a> (24/7)</li>
  <li>Helpline: 051-111-345-786 or 1991</li>
  <li>Keep ready: screenshots, transaction proof, phone numbers, and amounts sent</li>
</ul>

<h3>Contact your bank or wallet provider</h3>
<p>If you sent money via EasyPaisa, JazzCash, NayaPay, or bank transfer, call immediately and request a stop/reversal if possible.</p>

<h3>Report the accounts so others don’t get trapped</h3>
<p>Report the WhatsApp/Telegram group or account, and warn friends and family with the exact pattern (deposit first = scam).</p>

<h2>Final advice</h2>
<p>If anyone asks you to “submit 300 PKR” to earn rewards or unlock tasks, treat it as a scam.</p>
<p>If you received a message like this recently, share the number or screenshot in the comments (without personal details) so others can stay alert.</p>
`,
  },
  {
    slug: "allama-iqbal-khudi-barelvi-afkar-tazad-falsafiyana-jaiza",
    image: "/images/blog/team.svg",
    imageAlt: "Philosophical reflection and selfhood concept illustration",
    title: "علامہ اقبال کی خُودی کا تصور اور بریلوی افکار میں تضاد: ایک فلسفیانہ جائزہ",
    seoTitle: "اقبال کا تصورِ خودی اور بریلوی افکار: ایک جائزہ",
    author: "Adarsh Shams",
    badgeLabel: "Analysis 2026",
    description:
      "علامہ اقبال کے فلسفۂ خُودی اور بریلوی افکار کے درمیان فکری تضادات کا معروضی جائزہ، اور وکالت کی پیشہ ورانہ زندگی سے خُودی کے تعلق پر گفتگو۔",
    publishedAt: "2026-04-20",
    content: `
<div lang="ur" dir="rtl">
  <h1>علامہ اقبال کی خُودی کا تصور اور بریلوی افکار میں تضاد: ایک فلسفیانہ جائزہ</h1>
  <p><strong>تحریر: Adarsh Shams</strong></p>

  <p>آج کے دور میں جب مسلمان نوجوان اپنی شناخت، خود اعتمادی اور دین کی نئی تفہیم کی تلاش میں ہیں، علامہ اقبال کا فلسفہِ خُودی ایک طاقتور رہنما بن کر ابھرتا ہے۔</p>
  <p>لیکن یہ فلسفہ کچھ روایتی مذہبی حلقوں، خاص طور پر بریلوی مکتبِ فکر کے ساتھ تضاد بھی پیدا کرتا ہے۔ یہ بلاگ ان تضادات کا معروضی جائزہ پیش کرتا ہے۔</p>

  <h2>خُودی کا تصور کیا ہے؟</h2>
  <p>علامہ اقبال نے اپنی کتاب <strong>اسرارِ خُودی (1915)</strong> میں خُودی کو انسان کی سب سے بڑی حقیقت قرار دیا۔ خُودی صرف “انا” یا خود غرضی نہیں بلکہ خود شناسی، خود اعتمادی اور خود کو مضبوط کرنے کا عمل ہے۔</p>
  <p>اقبال کے نزدیک مسلمانوں کے زوال کی ایک بڑی وجہ وہ تصوف ہے جو دنیا سے کٹ کر سلبیت اور تقلید کی طرف لے جائے۔</p>

  <blockquote>
    <p>“خودی کو کر بلند اتنا کہ ہر تقدیر سے پہلے<br />خدا بندے سے خود پوچھے کہ بتا تیری رضا کیا ہے؟”</p>
  </blockquote>

  <h3>خُودی کے تین مراحل</h3>
  <ul>
    <li><strong>اندرونی خود شناسی (I am-ness)</strong></li>
    <li><strong>دوسروں سے تعلق (Interpersonal)</strong></li>
    <li><strong>خدا سے تعلق (Transpersonal)</strong></li>
  </ul>
  <p>یہ خُودی فعال، متحرک اور دنیاوی ذمہ داری پر زور دیتی ہے۔</p>

  <h2>بریلوی افکار کے بنیادی تصورات</h2>
  <p>بریلوی مکتبِ فکر حضرت احمد رضا خان بریلوی کے نام سے مشہور ہے۔ اس کے اہم عناصر درج ذیل ہیں:</p>
  <ul>
    <li><strong>محبتِ رسول ﷺ</strong> اور حاضر و ناظر ہونے کا عقیدہ</li>
    <li><strong>وسیلہ، توسل</strong>، میلاد، عرس اور مزارات کی تعظیم</li>
    <li><strong>تصوف</strong> اور پیر-مریدی کا نظام</li>
    <li><strong>تقلید</strong> (روایتی علماء کی پیروی) پر زور</li>
    <li>نبی ﷺ کی شان میں تنقید یا “اجتہاد” کے بارے میں حساسیت</li>
  </ul>

  <h2>خُودی اور بریلوی افکار میں اہم تضادات</h2>

  <h3>1) خود کو مضبوط کرنا بمقابلہ فنا اور سلبیت</h3>
  <p>اقبال خُودی کو مضبوط کرنے پر زور دیتے ہیں، جبکہ کچھ روایتی تصوف (جسے بریلوی حلقے قبول کرتے ہیں) فنا فی الشیخ یا فنا فی اللہ کو اعلیٰ مقام دیتا ہے۔ اقبال اسے مسلمانوں کی کمزوری کا سبب قرار دیتے ہیں۔</p>

  <h3>2) اجتہاد بمقابلہ تقلید</h3>
  <p>اقبال <strong>Reconstruction of Religious Thought in Islam</strong> میں نئی فکری تشکیل کی ضرورت پر زور دیتے ہیں، جبکہ بریلوی مکتب تقلیدِ علماء کو زیادہ مرکزی سمجھتا ہے اور اجتہاد کو محدود رکھتا ہے۔</p>

  <h3>3) فعالیت بمقابلہ devotional mysticism</h3>
  <p>اقبال نے بعض غیر فعال، دنیا سے فرار پر مبنی رویّوں پر تنقید کی۔ بریلوی فکر میں میلاد، عرس اور مزار کی زیارت جیسے devotional اعمال نمایاں ہیں جنہیں اقبال کے نزدیک بعض صورتوں میں سلبیت کا باعث سمجھا جا سکتا ہے۔</p>

  <h3>4) فرد کی آزادی بمقابلہ پیر-مریدی کا نظام</h3>
  <p>خُودی فرد کو خدا کے سامنے براہ راست کھڑا کرتی ہے۔ بریلوی روایت میں پیر کا واسطہ اور روحانی نسبت اہم ہے۔</p>

  <p><strong>نوٹ:</strong> اقبال تصوف کے مخالف نہیں تھے بلکہ حقیقی تصوف (تزکیۂ نفس) کے حامی تھے۔ انہوں نے رومیؒ کو اپنا مرشد مانا، مگر passive mysticism کی تنقید کی۔</p>

  <h2>علامہ اقبال وکیل بھی تھے — خُودی وکلاء کی پیشہ ورانہ زندگی سے کیسے جڑتی ہے؟</h2>
  <p>جی ہاں، علامہ اقبال ایک کامیاب وکیل تھے۔ انہوں نے کیمبرج سے BA اور لنکنز اِن سے Barrister کا امتحان پاس کیا۔ 1908 سے 1934 تک لاہور ہائی کورٹ میں وکالت کی اور سینکڑوں سول و کریمنل کیسز لڑے۔</p>

  <h3>وکلاء کے لیے خُودی کے عملی پہلو</h3>
  <ul>
    <li><strong>خود اعتمادی اور آزاد سوچ</strong> — وکیل کو دلیل پر خود فیصلہ کرنا پڑتا ہے، محض تقلید نہیں۔</li>
    <li><strong>حق کی جدوجہد</strong> — عدالت میں کمزور کا ساتھ دینا اور انصاف کے لیے کھڑا ہونا۔</li>
    <li><strong>تنقیدی سوچ</strong> — نئے زمانے کے تقاضوں کے مطابق طریقۂ کار بہتر بنانا، اور جدید ٹیکنالوجی اپنانا۔</li>
    <li><strong>خود کو مضبوط کرنا</strong> — وکالت میں استقامت، کردار اور مسلسل محنت۔</li>
  </ul>

  <h2>نتیجہ</h2>
  <p>علامہ اقبال کی خُودی اور بریلوی افکار کے درمیان تضاد بنیادی طور پر فکری اور فلسفیانہ ہے۔ اقبال کا مقصد مسلمانوں کو فعال، خوددار اور ذمہ دار بنانا تھا جبکہ بریلوی فکر محبتِ رسول ﷺ اور روحانی تربیت پر زور دیتی ہے۔</p>
  <p>آج کے دور میں دونوں سے سیکھنے کی ضرورت ہے: خُودی ہمیں خود اعتمادی دے اور بریلوی روایت ہمیں رسول ﷺ کی محبت سکھائے۔</p>

  <p><strong>اگر آپ وکیل ہیں تو اقبال کی خُودی آپ کا سب سے بڑا پیشہ ورانہ اثاثہ ہے۔</strong></p>
  <p>اپنی خُودی کو مضبوط کریں، آزاد سوچیں، اور حق کی طرف قدم بڑھائیں۔</p>
</div>
`,
  },
  {
    slug: "data-security-privacy-laws-pakistan",
    image: "/images/blog/data-security-pakistan.png",
    imageAlt: "Data security and cyber laws illustration for Pakistan",
    title: "Data Security and Privacy Laws in Pakistan: What You Need to Know",
    seoTitle: "Data Protection and Privacy Laws in Pakistan",
    description: "A comprehensive guide to data protection, privacy laws, and cyber security regulations in Pakistan, including PECA and compliance requirements.",
    publishedAt: "2026-09-19",
    keywords: [
      "data security Pakistan",
      "privacy laws Pakistan",
      "data protection bill Pakistan",
      "PECA 2016",
      "cyber security law",
    ],
    author: "Lawyer Diary Legal Team",
    badgeLabel: "Cyber Law",
    content: `
<h1>Data Security and Privacy Laws in Pakistan: What You Need to Know</h1>

<p>In an increasingly digital world, the protection of personal data and digital privacy has become a critical issue. Whether you are an individual wanting to protect your online identity, or a business handling customer data, understanding the data security and privacy laws in Pakistan is essential.</p>

<p>While Pakistan does not yet have a single, unified equivalent to Europe's GDPR, there are several laws, constitutional provisions, and sector-specific regulations that govern data privacy and cybersecurity.</p>

<h2>1. The Constitutional Right to Privacy</h2>

<p>The foundation of privacy in Pakistan is found in the Constitution. <strong>Article 14(1) of the Constitution of Pakistan</strong> guarantees the right to privacy, stating:</p>

<blockquote>
  <p>"The dignity of man and, subject to law, the privacy of home, shall be inviolable."</p>
</blockquote>

<p>Courts in Pakistan have repeatedly interpreted this article to include digital privacy, communications, and personal data. This means that unauthorized surveillance, data breaches, and illegal access to personal information are inherently constitutional violations.</p>

<h2>2. Prevention of Electronic Crimes Act (PECA), 2016</h2>

<p>The most significant piece of legislation regarding digital security in Pakistan is the <strong>Prevention of Electronic Crimes Act (PECA), 2016</strong>. While primarily a cybercrime law, it contains crucial provisions relating to data protection.</p>

<p>Under PECA, the following acts are criminalized:</p>

<ul>
  <li><strong>Unauthorized Access (Section 3):</strong> Illegally accessing an information system or data.</li>
  <li><strong>Unauthorized Copying or Transmission (Section 4):</strong> Stealing or transmitting data without permission.</li>
  <li><strong>Interference with Information Systems (Section 5):</strong> Damaging, altering, or deleting data.</li>
  <li><strong>Identity Theft (Section 16):</strong> Obtaining, selling, or using another person's identity information without authorization.</li>
</ul>

<p>If your personal data is stolen or misused, or if a company suffers a data breach due to a cyberattack, PECA provides the legal framework for the FIA (Federal Investigation Agency) Cyber Crime Wing to investigate and prosecute the offenders.</p>

<h2>3. Sector-Specific Data Regulations</h2>

<p>Because a general data protection law is still pending, various regulatory bodies enforce their own data security standards on the organizations they oversee.</p>

<h3>Banking and Finance (State Bank of Pakistan)</h3>
<p>The State Bank of Pakistan (SBP) mandates strict cybersecurity and data protection guidelines for all banks and financial institutions. Banks are required to implement robust IT security frameworks, report data breaches immediately, and maintain strict confidentiality of customer financial data under the <em>Banking Companies Ordinance, 1962</em>.</p>

<h3>Telecommunications (PTA)</h3>
<p>The Pakistan Telecommunication Authority (PTA) regulates telecom operators and ISPs. Under the <em>Telecom Reorganization Act, 1996</em> and various PTA regulations, operators are strictly forbidden from sharing customer call data records (CDRs) or personal information without a lawful warrant or court order.</p>

<h3>Healthcare</h3>
<p>While specific digital health data laws are still evolving, the ethical guidelines by the Pakistan Medical and Dental Council (PMDC) require doctors and hospitals to maintain strict patient confidentiality, which extends to electronic medical records (EMRs).</p>

<h2>4. The Proposed Personal Data Protection Bill</h2>

<p>Pakistan has been working on a dedicated <strong>Personal Data Protection Bill</strong> for several years. The draft bills (the most recent being discussed in 2023/2024) take heavy inspiration from the GDPR and aim to establish a comprehensive framework.</p>

<p>Key features of the proposed legislation include:</p>
<ul>
  <li><strong>Consent:</strong> Businesses must obtain explicit consent before collecting personal data.</li>
  <li><strong>Purpose Limitation:</strong> Data can only be used for the specific purpose it was collected for.</li>
  <li><strong>Data Subject Rights:</strong> Individuals will have the right to access, correct, or erase their data (the "Right to be Forgotten").</li>
  <li><strong>Data Protection Authority:</strong> The establishment of a National Commission for Personal Data Protection (NCPDP) to enforce the law and issue fines.</li>
  <li><strong>Data Localization:</strong> Requirements for "critical personal data" to be stored on servers located within Pakistan.</li>
</ul>
<p><em>Note: As of this writing, this bill is still in the legislative process and has not yet become an active Act of Parliament. However, businesses are advised to start adopting its principles now to be compliant when it passes.</em></p>

<h2>5. Best Practices for Businesses in Pakistan</h2>

<p>If you run a business, an e-commerce store, or an app in Pakistan, you should not wait for the Data Protection Bill to pass. Failing to protect customer data can lead to massive reputational damage and action under PECA or consumer protection laws.</p>

<ol>
  <li><strong>Publish a Clear Privacy Policy:</strong> Clearly explain to your users what data you collect, why you collect it, and who you share it with.</li>
  <li><strong>Secure Your Systems:</strong> Implement basic cybersecurity measures like SSL certificates, encrypted databases, and secure payment gateways.</li>
  <li><strong>Collect Only What You Need:</strong> Do not hoard customer data. If you only need a phone number for delivery, don't ask for their CNIC.</li>
  <li><strong>Train Your Staff:</strong> Most data breaches are caused by human error (e.g., falling for phishing emails). Train your employees on data security.</li>
</ol>

<h2>Conclusion</h2>

<p>Data security in Pakistan is transitioning from a patchwork of telecom, banking, and cybercrime laws (PECA) toward a unified data protection regime. For individuals, knowing your rights under the Constitution and PECA is your first line of defense. For businesses, adopting international data privacy standards now is not just a legal precaution, but a competitive advantage in building trust with your customers.</p>
`
  }
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function getAllBlogSlugs(): string[] {
  return BLOG_POSTS.map((p) => p.slug);
}

export function inferBlogLanguage(
  post: Pick<BlogPost, "title" | "content" | "lang">,
): BlogLanguage {
  if (post.lang) return post.lang;

  if (/\blang\s*=\s*["']ur["']/i.test(post.content)) {
    return "ur";
  }

  return /[\u0600-\u06FF]/.test(post.title) ? "ur" : "en";
}

export const topicOf = (post: BlogPost): BlogTopic => post.topic ?? getBlogTopic(post.slug);

/** The title for search results and page lists. */
export const shortTitle = (post: BlogPost) => post.seoTitle ?? post.title;

/** Articles that are the main page on their subject. */
export const LISTED_POSTS = BLOG_POSTS.filter((post) => !post.canonicalPath);

/**
 * The next articles in the same language, same topic first. Each article links to the
 * ones after it in a ring, so every article also receives links.
 */
export function getRelatedPosts(current: BlogPost, posts: BlogPost[], count = 4): BlogPost[] {
  const language = inferBlogLanguage(current);
  const topic = topicOf(current);
  const start = posts.findIndex((post) => post.slug === current.slug);
  const ring = [...posts.slice(start + 1), ...posts.slice(0, Math.max(start, 0))].filter(
    (post) => !post.canonicalPath && inferBlogLanguage(post) === language,
  );
  const sameTopic = ring.filter((post) => topicOf(post) === topic);
  return [...sameTopic, ...ring.filter((post) => !sameTopic.includes(post))].slice(0, count);
}
