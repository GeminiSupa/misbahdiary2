import { CITY_SLUGS, type CitySlug } from "@/lib/constants/city-slugs";
import type { Faq } from "@/lib/seo";

/**
 * Text for the pages that tell advocates in one city about the case diary.
 *
 * Court facts were read on the linked court websites, and the January 2024
 * bench changes in Dawn, on CITY_PAGES_CHECKED_ON. Each city needs its own
 * courts, its own working day and its own questions. Do not add a city by
 * copying another one and changing the name: search engines drop such pages.
 */
export const CITY_PAGES_CHECKED_ON = "2026-12-25";

type CourtLink = { label: string; href: string; text: string };

export type CityPage = {
  slug: CitySlug;
  city: string;
  description: string;
  intro: string;
  courts: { name: string; text: string }[];
  day: string;
  links: CourtLink[];
  faqs: Faq[];
  nearby: CitySlug[];
};

const LHC: CourtLink = {
  label: "Lahore High Court cause list",
  href: "https://data.lhc.gov.pk/case_management/regular_cause_list",
  text: "Choose the principal seat or a bench, then search by case number, party or lawyer.",
};
const PUNJAB: CourtLink = {
  label: "Punjab district courts",
  href: "https://dsj.punjab.gov.pk/",
  text: "Choose your district to see its cause list or search for a case.",
};
const IHC: CourtLink = {
  label: "Islamabad High Court cause list",
  href: "https://mis.ihc.gov.pk/frmCausLst",
  text: "Has regular, supplementary, urgent and lawyer-wise lists, and covers the East and West district courts too.",
};
const SHC: CourtLink = {
  label: "Sindh High Court cause lists",
  href: "https://sindhhighcourt.gov.pk/causelist.php",
  text: "Lists for Karachi, Sukkur, Hyderabad, Larkana and Mirpurkhas, with advocate-wise lists for the first four.",
};
const PHC: CourtLink = {
  label: "Peshawar High Court",
  href: "https://peshawarhighcourt.gov.pk/",
  text: "The website of the principal seat.",
};
const PHC_ABBOTTABAD: CourtLink = {
  label: "Peshawar High Court, Abbottabad Bench",
  href: "https://peshawarhcatd.gov.pk/",
  text: "Daily and tentative cause lists, case search and search by FIR.",
};
const BHC: CourtLink = {
  label: "High Court of Balochistan portal",
  href: "https://portal.bhc.gov.pk/case-status",
  text: "Case status for the High Court, its benches and the district courts, with the last and next hearing dates.",
};

const PAGES: Record<CitySlug, Omit<CityPage, "slug">> = {
  lahore: {
    city: "Lahore",
    description: "Free case management software for advocates in Lahore. Keep Lahore High Court and district court dates, clients and PKR invoices in one diary.",
    intro: "The High Court, the district courts and a tribunal can all want you on the same morning. Keep every date, client and fee in one diary on your phone.",
    courts: [
      { name: "Lahore High Court", text: "The principal seat. Its website has separate regular, urgent and supplementary cause lists, so you can have matters in more than one list on the same day." },
      { name: "District and sessions courts", text: "Civil, criminal and family matters move by short dates. Save the next date before you leave the courtroom." },
      { name: "Special courts and tribunals", text: "Banking, consumer, labour and service matters run on their own dates. Write the court and room with each hearing." },
    ],
    day: "If you work in both the High Court and the district courts, you plan around two lists. Put both in one calendar and you see a clash days earlier, while there is still time to send a colleague.",
    links: [LHC, PUNJAB],
    faqs: [
      { question: "Can I keep Lahore High Court and district court cases together?", answer: "Yes. Each case has its own court, and the calendar shows all your hearings in date order whichever court they are in." },
      { question: "Can my juniors and munshi use it too?", answer: "Yes. Invite each person to your firm with their own sign-in. Partners see every case. Associates and staff see the ones they work on." },
    ],
    nearby: ["gujranwala", "faisalabad", "sialkot", "sargodha"],
  },
  karachi: {
    city: "Karachi",
    description: "Free case management software for advocates in Karachi. Keep Sindh High Court, district court and tribunal dates, clients and PKR invoices together.",
    intro: "Karachi’s courts are spread over a very large city. Know where you have to be tomorrow before you leave home.",
    courts: [
      { name: "Sindh High Court", text: "The principal seat. The court publishes an advocate-wise cause list for Karachi, so you can look up your own matters." },
      { name: "District and sessions courts", text: "Write the district with each hearing, such as South, East, Central, West or Malir, so nobody in your office goes to the wrong court." },
      { name: "Banking and company matters", text: "The High Court lists these apart from its appellate work. Keep their dates next to your other cases so none is missed." },
    ],
    day: "Travel decides a court day in Karachi. When the whole office sees one calendar, a partner can send the junior who is already near that court, and the outcome is on the case the same afternoon.",
    links: [SHC],
    faqs: [
      { question: "Can my team share hearings across Karachi’s district courts?", answer: "Yes. Invite partners, associates and staff to your firm. You can assign cases, share dates and write down what happened after each hearing." },
      { question: "Can I note the court room or bench?", answer: "Yes. Each hearing has a place for the court and for your notes, where you can write the bench or room number." },
    ],
    nearby: ["hyderabad", "sukkur"],
  },
  islamabad: {
    city: "Islamabad",
    description: "Free case management software for advocates in Islamabad. Keep Supreme Court, Islamabad High Court and district court dates, clients and fees together.",
    intro: "The Supreme Court, the Islamabad High Court and two district courts are in one city, so a single day can hold all of them. Keep the dates in one list.",
    courts: [
      { name: "Islamabad High Court", text: "Its website has regular, supplementary, urgent and lawyer-wise cause lists. Check it, then save your own date and notes." },
      { name: "District courts, East and West", text: "The High Court’s website covers both. Note East or West with each hearing so your office goes to the right one." },
      { name: "Supreme Court and tribunals", text: "Months can pass between dates. The case page keeps the whole history for the day the file comes back." },
    ],
    day: "Islamabad advocates often act for clients in other cities and abroad. With portal access, a client can see the next date and write to you without a phone call.",
    links: [IHC],
    faqs: [
      { question: "Does it work for Supreme Court and High Court practice?", answer: "Yes. Choose the court for each case, or type its name if it is not in the list. The diary works the same way for every court." },
      { question: "Can clients outside Islamabad follow their case?", answer: "Yes. Give the client portal access and they can sign in from anywhere to see their own case, hearing dates and payments, and write to you." },
    ],
    nearby: ["rawalpindi", "abbottabad", "peshawar"],
  },
  rawalpindi: {
    city: "Rawalpindi",
    description: "Free case diary for advocates in Rawalpindi. Keep Rawalpindi Bench, district court and Islamabad dates in one calendar, with clients and PKR invoices.",
    intro: "Many Rawalpindi advocates also appear in Islamabad. Keep both cities’ courts in one calendar.",
    courts: [
      { name: "Lahore High Court, Rawalpindi Bench", text: "A permanent bench since 1981. Since January 2024 it also takes matters from Mianwali district and from Sarai Alamgir in Gujrat district." },
      { name: "Rawalpindi district courts", text: "The district’s cause list is online. Check it in the evening and compare it with your diary." },
      { name: "Courts in Islamabad", text: "The Islamabad High Court and the East and West district courts are separate from Rawalpindi’s. Set the right court on each case so the two never mix." },
    ],
    day: "Two cities in one morning needs planning. With all your hearings on one screen, you can see which ones you can attend and which need a colleague.",
    links: [LHC, PUNJAB, IHC],
    faqs: [
      { question: "Can I keep Rawalpindi Bench and Islamabad High Court cases in one account?", answer: "Yes. One account holds cases from any court. You do not need a second account for Islamabad." },
      { question: "I travel from Mianwali for High Court dates. Does it work on a phone?", answer: "Yes. Open it in your phone’s browser and add it to your home screen. Your cases and next dates travel with you. You need an internet connection." },
    ],
    nearby: ["islamabad", "abbottabad", "sargodha"],
  },
  faisalabad: {
    city: "Faisalabad",
    description: "Free case diary for advocates in Faisalabad. Keep district court dates, Lahore High Court trips, business clients and PKR invoices in one place.",
    intro: "A High Court date in Lahore and a civil court date at home should never surprise you on the same day. See both in one diary.",
    courts: [
      { name: "Faisalabad district courts", text: "Civil, criminal and family dates from your own city, in date order, with what happened last time." },
      { name: "Lahore High Court", text: "Faisalabad has no High Court bench of its own, so these matters mean a trip to Lahore. Mark them early and keep the day clear." },
      { name: "Labour, banking and tax matters", text: "An industrial city brings recovery suits, labour claims and tax cases. Keep each one under the business it belongs to." },
    ],
    day: "A textile business may have a cheque case, a recovery suit and a labour claim at the same time. Keep all three under one client, with the fees you have billed and received.",
    links: [PUNJAB, LHC],
    faqs: [
      { question: "Can one business client have many cases?", answer: "Yes. Add the client once, then open as many cases as you need under that name. The invoices are kept under the same client." },
      { question: "Can a colleague attend my date in Lahore?", answer: "Yes. Add the colleague to your firm and to the case. They can read the history before the hearing and record the order after it." },
    ],
    nearby: ["lahore", "sargodha", "gujranwala"],
  },
  multan: {
    city: "Multan",
    description: "Free case diary for advocates in Multan. Keep Lahore High Court Multan Bench and district court dates, clients, documents and PKR fees in one place.",
    intro: "Advocates come to the Multan Bench from other districts of south Punjab. Keep your High Court dates and your home court’s dates together.",
    courts: [
      { name: "Lahore High Court, Multan Bench", text: "A permanent bench since 1981. In January 2024 Bhakkar district was added to it, and Lodhran moved to the Bahawalpur Bench." },
      { name: "Multan district courts", text: "Save the next date while you are still in the courtroom, and write one line about what the court asked for." },
      { name: "Land and revenue matters", text: "Land files can run for years. Keep every order on the case, so a new junior can read the history before the next date." },
    ],
    day: "When a client lives far from the city, every call about the next date costs you both time. Give them portal access and they can check it themselves, in Urdu if they prefer.",
    links: [LHC, PUNJAB],
    faqs: [
      { question: "Can I keep cases from outside Multan too?", answer: "Yes. Each case has its own court, so Multan Bench matters and cases from other districts stay in the same account." },
      { question: "Can my clients read their case in Urdu?", answer: "Yes. The client portal works in Urdu and English, and the client changes the language with one button." },
    ],
    nearby: ["bahawalpur", "sargodha", "faisalabad"],
  },
  gujranwala: {
    city: "Gujranwala",
    description: "Free case diary for advocates in Gujranwala. Save the next date on your phone, keep clients and case papers together, and send invoices in PKR.",
    intro: "A long list leaves little time for paperwork. Save the next date on your phone before the next case is called.",
    courts: [
      { name: "Gujranwala district courts", text: "The district’s cause list is on the Punjab district judiciary website. Look at it the evening before and correct your diary if a date has moved." },
      { name: "Family courts", text: "Note what the court asked for at each date, so you and your client arrive with the right papers." },
      { name: "Lahore High Court", text: "There is no bench in Gujranwala, so High Court matters are heard in Lahore. Give them their own place in your week." },
    ],
    day: "A paper register stays in the chamber. A diary on your phone is with you in the corridor when a client stops you to ask about their date.",
    links: [PUNJAB, LHC],
    faqs: [
      { question: "Can my munshi add dates for me?", answer: "Yes. Invite your munshi as staff with their own sign-in. They can work in Urdu while you work in English, and they cannot open your accounts or payroll." },
      { question: "How do I move from a paper register?", answer: "Start with the cases that have a hearing this week. Add each of the others when its next date comes, so you never spend a whole day typing." },
    ],
    nearby: ["sialkot", "lahore", "faisalabad"],
  },
  sialkot: {
    city: "Sialkot",
    description: "Free case diary for advocates in Sialkot. Keep export clients, contracts, court dates and numbered PKR invoices together, on a phone or a computer.",
    intro: "Exporters, landowners and families all need careful dates. Keep each client’s cases, papers and fees together.",
    courts: [
      { name: "Sialkot district courts", text: "Keep civil, criminal and family dates in one list, and see today’s first." },
      { name: "Contract and trademark matters", text: "Business cases come with a lot of paper. Keep the agreement, the notices and the letters with the case." },
      { name: "Lahore High Court", text: "Sialkot has no High Court bench, so these matters are heard in Lahore. Add the date as soon as it is listed and plan the journey." },
    ],
    day: "A company’s accounts office wants records. Numbered invoices as PDF, and a clear list of what has been paid, save you a round of phone calls.",
    links: [PUNJAB, LHC],
    faqs: [
      { question: "Can I send a company a proper invoice?", answer: "Yes. Invoices are numbered, in PKR, and download as a PDF. You can record part payments and see what is still due." },
      { question: "Can a client who is abroad sign a fee agreement?", answer: "Yes. Send a private link and they read and sign on their phone. Powers of attorney still need a signature on paper." },
    ],
    nearby: ["gujranwala", "lahore"],
  },
  bahawalpur: {
    city: "Bahawalpur",
    description: "Free case diary for advocates in Bahawalpur. Keep Bahawalpur Bench and district court dates, orders, clients and PKR fees together, in Urdu or English.",
    intro: "The bench and the district courts give you two sets of dates. Keep them in one diary that opens in Urdu or English.",
    courts: [
      { name: "Lahore High Court, Bahawalpur Bench", text: "A permanent bench since 1981. The whole of Lodhran district was attached to it in January 2024." },
      { name: "Bahawalpur district courts", text: "Record the order after each hearing, then set the next date while the file is still open." },
      { name: "Civil and land matters", text: "Keep copies of the plaint, the record of rights and each order on the case, ready to open in court." },
    ],
    day: "A colleague can stand in for you only if the history is written down. Each case keeps its hearings, orders, documents and notes in order, so they can read it on the way to court.",
    links: [LHC, PUNJAB],
    faqs: [
      { question: "Can I use the whole diary in Urdu?", answer: "Yes. The website, the app and the client portal work in Urdu. Invoice PDFs and emails are in English." },
      { question: "Does it suit an advocate who works alone?", answer: "Yes. One person can run cases, dates and fees from a phone. You can add a colleague later if your practice grows." },
    ],
    nearby: ["multan"],
  },
  sargodha: {
    city: "Sargodha",
    description: "Free case diary for advocates in Sargodha. Keep local court dates and Lahore High Court trips, tasks, clients and PKR fees in one place.",
    intro: "High Court work means the road to Lahore. A clear diary can save you a wasted trip.",
    courts: [
      { name: "Lahore High Court", text: "Sargodha has no High Court bench. Its matters go to the principal seat in Lahore, so check the list before you set out." },
      { name: "Sargodha district courts", text: "See your local dates in order, so a Lahore trip does not land on top of them." },
      { name: "Land and criminal matters", text: "Write down each order and who has to do what before the next date. Give the work to a colleague as a task." },
    ],
    day: "Before a long drive you want to know three things: the date still stands, the papers are ready, and the client has been told. Keep all three on the case as notes and tasks.",
    links: [LHC, PUNJAB],
    faqs: [
      { question: "Can I record travel and court expenses?", answer: "Yes. Record them as money out in Accounts, and your profit and loss shows what is left after costs." },
      { question: "Can I see what a client owes before the hearing?", answer: "Yes. Billing shows what has been paid, what is due and what is overdue, so you can raise it when you meet." },
    ],
    nearby: ["faisalabad", "lahore", "rawalpindi"],
  },
  peshawar: {
    city: "Peshawar",
    description: "Free case management software for advocates in Peshawar. Keep Peshawar High Court and district court dates, clients, documents and PKR fees together.",
    intro: "From the High Court to the district courts, keep each date, order and fee where you can find it quickly.",
    courts: [
      { name: "Peshawar High Court", text: "The principal seat for Khyber Pakhtunkhwa. The court also has benches in Abbottabad, Mingora, Dera Ismail Khan and Bannu." },
      { name: "Peshawar district courts", text: "Save the next date at once, and note what the court ordered while you still remember the words." },
      { name: "Clients from other districts", text: "Files can come from far away. Keep the client’s phone number, the documents and the case history together." },
    ],
    day: "Clients travel to Peshawar from across the province. Telling them early that a date has moved can save a family a day on the road.",
    links: [PHC, PHC_ABBOTTABAD],
    faqs: [
      { question: "Can I add cases from the Abbottabad or Mingora bench?", answer: "Yes. Each case has its own court. If the bench is not in the list, type its name." },
      { question: "Can clients sign papers without coming to Peshawar?", answer: "Yes, for fee agreements, undertakings and consent letters. You send a private link and they sign on their phone. Powers of attorney still need a signature on paper." },
    ],
    nearby: ["abbottabad", "islamabad", "rawalpindi"],
  },
  abbottabad: {
    city: "Abbottabad",
    description: "Free case diary for advocates in Abbottabad. Keep Abbottabad Bench and district court dates, reschedule in one step, and share dates with clients.",
    intro: "The Abbottabad Bench publishes a daily list and a tentative one. Keep your own record too, so a change does not catch you out.",
    courts: [
      { name: "Peshawar High Court, Abbottabad Bench", text: "The bench has its own website with daily and tentative cause lists, and a case search that also works by FIR." },
      { name: "Abbottabad district courts", text: "Keep local dates in the same calendar as the bench, so you see both before you agree to a new one." },
      { name: "Peshawar High Court, principal seat", text: "When a matter takes you to Peshawar, the full case history is on your phone." },
    ],
    day: "A tentative list can change. Save the date when you first see it, check the daily list the evening before, and write down what happened after the hearing.",
    links: [PHC_ABBOTTABAD, PHC],
    faqs: [
      { question: "Can I move a hearing if the list changes?", answer: "Yes. Open the hearing, choose Reschedule and set the new date. The client and your team are told about the change." },
      { question: "Can I put a hearing in my phone’s own calendar?", answer: "Yes. Press Add to phone on the hearing, and it opens in the calendar you already use." },
    ],
    nearby: ["islamabad", "rawalpindi", "peshawar"],
  },
  quetta: {
    city: "Quetta",
    description: "Free case management software for advocates in Quetta. Keep Balochistan High Court, bench and district court dates, clients and PKR fees together.",
    intro: "Distances are long in Balochistan. Know which bench has your case, and tell your client before they travel.",
    courts: [
      { name: "High Court of Balochistan", text: "The principal seat. The court’s portal shows case status and has an advocate calendar." },
      { name: "Benches at Sibi, Turbat, Loralai and Khuzdar", text: "Write the bench on each hearing, so travel is planned in good time." },
      { name: "District courts of Balochistan", text: "The same portal covers cases in the district courts. Save each date with your own notes about what comes next." },
    ],
    day: "When a client is a day’s journey away, let the diary do part of the work. They can see the next date in the portal, sign a fee agreement on their phone and pay you from their own bank.",
    links: [BHC],
    faqs: [
      { question: "Can I keep cases from Quetta, Sibi and Turbat in one account?", answer: "Yes. Each case has its own court, and one calendar shows all of them. If a bench is not in the list, type its name." },
      { question: "Can a client in another district pay me?", answer: "Yes. Send a payment link that shows your Raast ID, bank account or wallet number. The client pays you directly and we take no commission." },
    ],
    nearby: ["sukkur", "karachi"],
  },
  hyderabad: {
    city: "Hyderabad",
    description: "Free case diary for advocates in Hyderabad, Sindh. Keep circuit court, district court and Karachi dates, clients and PKR invoices in one place.",
    intro: "Circuit court, district courts and now and then Karachi. One diary holds all three.",
    courts: [
      { name: "Sindh High Court, Circuit Court Hyderabad", text: "The High Court’s website has a separate case search and advocate-wise cause list for Hyderabad." },
      { name: "Hyderabad district courts", text: "Keep these next to your circuit court dates, so two courts never expect you at the same hour." },
      { name: "Sindh High Court, Karachi", text: "When a matter is at the principal seat, set Karachi as its court and leave the day free for travel." },
    ],
    day: "The High Court tells advocates to check its official lists and not to depend on text messages alone. Do the same with your own dates: check the list, then update the diary.",
    links: [SHC],
    faqs: [
      { question: "Is this for Hyderabad in Sindh?", answer: "Yes. Lawyer Diary is made for advocates in Pakistan, with Pakistani courts and fees in rupees." },
      { question: "Can I use it next to the Sindh High Court app?", answer: "Yes. The court’s app shows what the court has fixed. Your diary keeps your side: notes, papers, tasks, fees and messages from the client." },
    ],
    nearby: ["karachi", "sukkur"],
  },
  sukkur: {
    city: "Sukkur",
    description: "Free case diary for advocates in Sukkur. See Sukkur Bench, Larkana and Karachi dates in one calendar, and keep clients and part payments in order.",
    intro: "Advocates in upper Sindh can have dates in Sukkur, Larkana and Karachi. See them in one calendar before you agree to another.",
    courts: [
      { name: "Sindh High Court, Sukkur Bench", text: "The bench has its own case search and advocate-wise cause list on the High Court’s website." },
      { name: "Sindh High Court, Circuit Court Larkana", text: "Larkana has lists of its own. Set the right court on each case, so nobody looks in the wrong list." },
      { name: "Sukkur district courts", text: "Keep each date with its outcome, so you can answer a client’s question without opening the file." },
    ],
    day: "Fees often come in parts. Record each payment when you receive it, and the balance is clear to you and to the client.",
    links: [SHC],
    faqs: [
      { question: "Can I record fees that are paid in parts?", answer: "Yes. Record each payment against the invoice. The invoice shows what has been paid and what is left." },
      { question: "Can I keep a case private from some of my staff?", answer: "Yes. Associates and staff see only the cases they work on. Partners see every case." },
    ],
    nearby: ["hyderabad", "karachi", "quetta"],
  },
};

export const CITY_PAGES: CityPage[] = CITY_SLUGS.map((slug) => ({ slug, ...PAGES[slug] }));

export const getCityPage = (slug: string) => CITY_PAGES.find((page) => page.slug === slug);
