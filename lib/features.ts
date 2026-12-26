import type { Faq } from "@/lib/seo";

/*
 * Pages that explain one part of the product each. State only what the app does today,
 * and update the page in the same change that alters the behaviour.
 */
export type Feature = {
  slug: string;
  /** Name in menus and lists. */
  label: string;
  title: string;
  seoTitle: string;
  description: string;
  intro: string;
  /** One line for the features page. */
  summary: string;
  /** File name in public/screenshots/app. */
  screen: string;
  screenAlt: string;
  points: { title: string; text: string }[];
  stepsTitle: string;
  steps: { title: string; text: string }[];
  limitsTitle: string;
  limits: string[];
  faqs: Faq[];
  reading: { href: string; label: string }[];
};

export const FEATURES: Feature[] = [
  {
    slug: "court-hearing-diary",
    label: "Court hearing diary",
    title: "A court diary that keeps every next date",
    seoTitle: "Court Hearing Diary App for Lawyers in Pakistan",
    description: "Save each hearing with its court, time and case. See today’s dates first, write the order after court, and set the next date. Free, in Urdu and English.",
    intro: "Save a hearing once. See today’s dates first, write what the court ordered, and set the next date before you leave the building.",
    summary: "Today’s hearings first, the order after court, and the next date.",
    screen: "calendar",
    screenAlt: "Calendar in Lawyer Diary with court hearings",
    points: [
      { title: "Today comes first", text: "Your dashboard opens with today’s hearings in order, each with its court, time and case number." },
      { title: "The order stays with the date", text: "Press Mark done, then Add order. The history of the case builds itself, hearing by hearing." },
      { title: "Adjourned? Move it", text: "Press Reschedule and give the new date. The old date stays in the history." },
      { title: "In your phone’s own calendar", text: "Press Add to phone and the hearing goes to the calendar you already use." },
      { title: "Shared with the right people", text: "Partners see every hearing in the firm. Associates and staff see the ones for cases they work on." },
      { title: "The client can look it up", text: "Turn on the client portal and the client sees the next date without calling you." },
    ],
    stepsTitle: "From court to diary in a minute",
    steps: [
      { title: "Schedule the hearing", text: "Open Calendar, press Schedule hearing, and choose the case, date, time and court." },
      { title: "Go to court", text: "Open the dashboard in the morning. Everything for the day is on one screen." },
      { title: "Mark it done", text: "Write what the court ordered while you still remember the words." },
      { title: "Set the next date", text: "Save it there and then. It appears on the calendar for everyone who works on the case." },
    ],
    limitsTitle: "What it does not do",
    limits: [
      "It does not copy dates from court websites. You type the date the court gives you.",
      "It does not replace the cause list. Check the court’s own list the evening before.",
    ],
    faqs: [
      { question: "Is the court diary free?", answer: "Yes. It is free for solo advocates and firms, with no charge per user and no card needed." },
      { question: "Can I use it on my phone in court?", answer: "Yes. It opens in the phone’s browser, and you can add it to your home screen like an app. You need an internet connection to save a date." },
      { question: "Does it read the cause list for me?", answer: "No. You enter your hearing dates yourself. Our guide lists the official cause list page of each High Court." },
      { question: "Can my munshi enter the dates?", answer: "Yes. Invite them from Settings and assign the cases to them. They see those cases only." },
    ],
    reading: [
      { href: "/blog/check-cause-list-online-pakistan-high-courts", label: "Check the cause list online" },
      { href: "/blog/limitation-periods-pakistan-appeals-suits-table", label: "Limitation periods" },
      { href: "/blog/manage-court-hearings-calendar-pakistan", label: "How to manage court hearings" },
    ],
  },
  {
    slug: "legal-billing-pkr",
    label: "Billing in PKR",
    title: "Send the invoice, get paid, see who owes you",
    seoTitle: "Legal Billing Software in PKR for Pakistani Lawyers",
    description: "Make PKR invoices as PDF, record part payments, time your work, and send a payment link for Raast, bank, Easypaisa or JazzCash. Free, with no commission.",
    intro: "Write down the fee you agreed, send a PKR invoice from your phone, and know what is still unpaid.",
    summary: "PKR invoices, part payments, a timer and payment links.",
    screen: "billing",
    screenAlt: "Billing in Lawyer Diary with PKR invoices",
    points: [
      { title: "Invoices in rupees", text: "Numbered PKR invoices that you download as PDF or send as a link." },
      { title: "Part payments", text: "Record each instalment as it comes. The balance and the overdue list update themselves." },
      { title: "A payment link", text: "The client sees your Raast ID, bank account, Easypaisa or JazzCash number and sends you the transaction number." },
      { title: "No commission", text: "The money goes straight from the client to you. We never hold it and we charge nothing on it." },
      { title: "A timer for hourly work", text: "Start it on a case, stop it when you finish, and add the time to an invoice." },
      { title: "Accounts that fill themselves", text: "Invoices and payments post to your accounts. See profit and loss and keep client money separate." },
    ],
    stepsTitle: "From fee to payment",
    steps: [
      { title: "Set the total fee", text: "Write the agreed fee on the case page." },
      { title: "Make the invoice", text: "Open Billing, press New invoice, choose the client, and add a fixed fee or your time." },
      { title: "Send it", text: "Download the PDF, or press Payment link and send it on WhatsApp." },
      { title: "Confirm the money", text: "Check your bank first, then press Money received. The invoice is updated." },
    ],
    limitsTitle: "What it does not do",
    limits: [
      "It does not take card payments. Clients pay from their own bank or wallet.",
      "It does not file your tax return. Ask your accountant to check the tax.",
    ],
    faqs: [
      { question: "Do you take a percentage of my fee?", answer: "No. Clients pay you directly by Raast, bank, Easypaisa or JazzCash. Lawyer Diary takes no commission and never holds the money." },
      { question: "Can a client pay in instalments?", answer: "Yes. Record each payment when it arrives. The invoice shows what is paid and what is left." },
      { question: "Can I bill by the hour?", answer: "Yes. Start the timer on the case page, stop it when you finish, and add that time to an invoice." },
      { question: "Are invoices in Urdu?", answer: "The app works in Urdu, but invoice PDFs are in English." },
    ],
    reading: [
      { href: "/blog/lawyer-fee-agreement-format-pakistan", label: "Fee agreement sample" },
      { href: "/blog/pkr-invoicing-tax-compliance-law-firms-pakistan", label: "PKR invoicing and tax for law firms" },
      { href: "/blog/time-tracking-billing-pakistani-advocates", label: "Time tracking for advocates" },
    ],
  },
  {
    slug: "client-portal",
    label: "Client portal",
    title: "Clients see their own case, and call less",
    seoTitle: "Client Portal for Law Firms in Pakistan",
    description: "Give a client a private login to see their case, next hearing date and payments, and to message you. Works in Urdu and English, on any phone. Free.",
    intro: "Most calls ask one thing: what is the next date? Give the client a private page that answers it.",
    summary: "Clients check their own dates and payments, and write to you.",
    screen: "clients",
    screenAlt: "Clients in Lawyer Diary",
    points: [
      { title: "The next date, any time", text: "The client signs in and sees the hearing dates of their own case." },
      { title: "Payments in one place", text: "They see what is paid and what is due, so there is less to argue about." },
      { title: "Messages you can find again", text: "They write to you inside the portal, and the conversation stays with the firm." },
      { title: "Urdu or English", text: "The client chooses the language on their own screen." },
      { title: "Sign on the phone", text: "Send a fee agreement or consent letter as a private link. They read it and sign." },
      { title: "You decide who gets it", text: "The portal is off until you turn it on for a client, one by one." },
    ],
    stepsTitle: "Turn it on for a client",
    steps: [
      { title: "Save their email", text: "Open the client and make sure an email address is there." },
      { title: "Press Portal access", text: "Set a password and press Enable portal." },
      { title: "Tell the client", text: "They sign in from the client login page on any phone or computer." },
    ],
    limitsTitle: "What clients cannot see",
    limits: [
      "Another client’s cases, dates or payments.",
      "Your firm’s accounts, payroll or tasks.",
      "Some papers must still be signed by hand: powers of attorney, wills, trusts, property sale contracts, cheques and promissory notes.",
    ],
    faqs: [
      { question: "Can one client see another client’s case?", answer: "No. A client who signs in sees only their own cases, hearing dates, payments and messages." },
      { question: "Does the client have to install an app?", answer: "No. The portal opens in the phone’s browser." },
      { question: "Do clients pay for the portal?", answer: "No. It is free for the lawyer and the client." },
    ],
    reading: [
      { href: "/blog/client-management-pakistani-law-firms", label: "Client management for law firms" },
      { href: "/security", label: "How we protect your files" },
      { href: "/blog/lawyer-fee-agreement-format-pakistan", label: "Fee agreement sample" },
    ],
  },
  {
    slug: "ai-legal-assistant",
    label: "AI assistant",
    title: "AI that writes the first draft. You check it.",
    seoTitle: "AI Legal Assistant for Pakistani Lawyers | Free",
    description: "Turn rough notes into case details and a first draft of a plaint, writ, bail application or appeal. Built for Pakistani practice. You check every word.",
    intro: "Type rough notes about a new matter. The assistant fills in the case details and prepares a first draft for you to correct.",
    summary: "Rough notes become case details and a first draft you correct.",
    screen: "matters",
    screenAlt: "Cases in Lawyer Diary",
    points: [
      { title: "Notes become case details", text: "Press Suggest fields. It proposes the client brief, opposing party, court and district from your notes." },
      { title: "A first draft in the right form", text: "Choose civil plaint, writ petition, bail application, criminal complaint, appeal or revision, or a general case note." },
      { title: "It lists what is missing", text: "Next to the draft you get a checklist, questions to ask the client, and risks to think about." },
      { title: "Ask about your own work", text: "Ask which hearings are today or what is unpaid. It answers from your diary." },
      { title: "Search your own documents", text: "Paste the text of a document into AI search, then ask questions about it." },
      { title: "Off until you use it", text: "Nothing goes to an AI provider until someone in your firm uses an AI feature." },
    ],
    stepsTitle: "How to use it",
    steps: [
      { title: "Open a new matter", text: "Find AI draft assist at the top of the form." },
      { title: "Describe the matter", text: "Write who the parties are, what happened and what your client wants. Rough words are fine." },
      { title: "Press Suggest fields", text: "Check each field before you save." },
      { title: "Press Generate draft", text: "Choose the type first. Then correct the draft, add the law yourself, and answer its questions." },
    ],
    limitsTitle: "Read this before you rely on it",
    limits: [
      "AI makes mistakes. Check every fact, section and date before you file anything.",
      "The assistant is told not to make up citations or case numbers, but you must still check any it gives. Find case law yourself in a source you trust.",
      "What you type goes to an outside AI company: Google Gemini, OpenAI or Groq. Leave out names and secrets that should not leave your chamber.",
    ],
    faqs: [
      { question: "Can AI replace a lawyer in Pakistan?", answer: "No. It prepares a first draft and points out gaps. The lawyer checks the facts and the law, and is responsible for what is filed." },
      { question: "Which documents can it draft?", answer: "A civil plaint, writ petition, bail application, criminal complaint, appeal or revision, and a general case note with a prayer." },
      { question: "Is my client’s information sent to an AI company?", answer: "Only when you use an AI feature. Then what you type goes to Google Gemini, OpenAI or Groq. The Security page lists exactly what is sent." },
      { question: "Does it find case law?", answer: "No. It is not a case law database. Search for judgments in a source you trust and add them yourself." },
      { question: "Do I have to use AI?", answer: "No. The whole diary works without it." },
    ],
    reading: [
      { href: "/security", label: "What the AI features send out" },
      { href: "/guides/criminal-bail-application-pakistan", label: "Bail guide" },
      { href: "/blog/legal-notice-pakistan-format-sample", label: "Legal notice: format and sample" },
    ],
  },
  {
    slug: "law-firm-management",
    label: "Law firm management",
    title: "Run the whole chamber from one place",
    seoTitle: "Law Firm Management Software in Pakistan | Free",
    description: "Partners, associates, staff, tasks, accounts and payroll in one system for law firms in Pakistan. Roles decide who sees which case. Free for every user.",
    intro: "Give work to juniors, see what is due, keep the accounts and pay salaries, without sharing every file with everyone.",
    summary: "Roles, tasks, accounts and payroll for a team.",
    screen: "dashboard",
    screenAlt: "Dashboard in Lawyer Diary for a law firm",
    points: [
      { title: "Each person sees the right cases", text: "Partners see every case. Associates and staff see the cases they work on." },
      { title: "Tasks with a due date", text: "Give work to a person, set the date, and see what is late." },
      { title: "Automatic steps", text: "Add a checklist to every new case, or email the client before a hearing." },
      { title: "Messages that stay with the firm", text: "Instructions to juniors do not get lost in private chats." },
      { title: "Accounts and payroll", text: "Double-entry accounts in PKR, profit and loss, balance sheet, salaries and payslips." },
      { title: "A record of changes", text: "The activity page shows who changed what, and when." },
    ],
    stepsTitle: "Set up a firm",
    steps: [
      { title: "Create the firm", text: "Sign up and choose Law firm / chambers." },
      { title: "Invite people", text: "Open Settings, enter their email, choose the role and press Send invite." },
      { title: "Share out the cases", text: "Assign each case to the people who work on it." },
      { title: "Turn on accounts", text: "Press Set up accounts once. Invoices and payments then post themselves." },
    ],
    limitsTitle: "What we do not offer yet",
    limits: [
      "Our own two-factor sign-in.",
      "One button that exports everything.",
      "Tax filing. Your accountant should check the tax.",
    ],
    faqs: [
      { question: "How much does it cost for a firm of ten?", answer: "Nothing. It is free, with no charge per user." },
      { question: "Can staff see the firm’s accounts?", answer: "No. Only the firm owner and principal partners can open accounts and payroll." },
      { question: "We have offices in two cities. Does it work?", answer: "Yes. The accounts can be kept by office, and everyone signs in to the same firm from anywhere." },
      { question: "Can we start small?", answer: "Yes. Start with the cases that have a hearing this week, and add the others when their next date comes." },
    ],
    reading: [
      { href: "/blog/best-law-firm-software-pakistan-odoo-mycase-netsuite", label: "Compare with Odoo, MyCase and NetSuite" },
      { href: "/blog/team-collaboration-multi-partner-law-firms", label: "Teamwork in a firm with several partners" },
      { href: "/security", label: "Who can see what" },
    ],
  },
];

export const featurePath = (slug: string) => `/features/${slug}`;
export const getFeature = (slug: string) => FEATURES.find((feature) => feature.slug === slug);
