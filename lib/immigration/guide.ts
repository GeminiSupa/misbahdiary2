import type { Region } from "@/lib/immigration/countries";
import type { Faq } from "@/lib/seo";

/** Facts for people who need an immigration lawyer. Each was read at the source on this day. */
export const IMMIGRATION_CHECKED_ON = "2026-12-31";

type Link = [label: string, href: string];
type Guide = {
  /** Address of the page: /immigration-lawyers/<region>. */
  name: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  who: { intro: string; items: string[]; warning: string };
  deadlines: { title: string; text: string; source: Link }[];
  free: { intro: string; links: Link[] };
  faqs: Faq[];
  sources: Link[];
};

export const REGIONS: readonly Region[] = ["us", "uk", "europe"];

export const GUIDES: Record<Region, Guide> = {
  us: {
    name: "United States",
    title: "Asylum and Immigration Lawyers in the USA",
    description: "Find an immigration attorney or accredited representative in the USA by state, language and fee. See the asylum deadlines and free official help.",
    heading: "Asylum and immigration lawyers in the USA",
    intro: "Search by state, language and how you can pay. Then call or message the lawyer yourself. Searching is free.",
    who: {
      intro: "Only these people may give you legal help with an immigration case:",
      items: [
        "An attorney licensed in any US state. Immigration law is federal, so a lawyer from another state may take your case.",
        "A representative accredited by the Department of Justice, working for a recognised organisation. With partial accreditation they can act before USCIS only, not in court.",
      ],
      warning: "A “notario”, a notary public or a form-filling shop may not give legal advice in the USA, even if a notary is a lawyer in your country.",
    },
    deadlines: [
      { title: "Asylum claim: one year", text: "File Form I-589 within one year of your last arrival. Some changed or extraordinary circumstances can excuse a late claim. Ask a lawyer even if the year has passed.", source: ["8 CFR 1208.4", "https://www.law.cornell.edu/cfr/text/8/1208.4"] },
      { title: "Appeal from the immigration judge: act within 10 days", text: "A rule of December 2026 cut the time from 30 days to 10 for most cases, and a court is reported to have paused it. Until a lawyer tells you otherwise, count 10 days.", source: ["Immigration Policy Tracking Project", "https://immpolicytracking.org/policies/eoir-and-doj-issue-final-rule-changing-bia-administrative-appellate-review-regulations/"] },
      { title: "You moved: 5 working days", text: "Tell the immigration court your new address within five working days, and USCIS within 10 days. If you miss a hearing, the judge can order your removal.", source: ["EOIR", "https://www.justice.gov/eoir/update-respondent-or-alien-information"] },
    ],
    free: {
      intro: "You can have a lawyer in immigration court, but the government does not pay for one. These official lists show free and low-cost help:",
      links: [
        ["Free legal services by state (Department of Justice)", "https://www.justice.gov/eoir/list-pro-bono-legal-service-providers"],
        ["Accredited representatives and recognised organisations", "https://www.justice.gov/eoir/recognition-accreditation-roster-reports"],
        ["Check your court date with your A-number", "https://acis.eoir.justice.gov/en/"],
        ["Lawyers banned or suspended from immigration practice", "https://www.justice.gov/eoir/list-of-currently-disciplined-practitioners"],
        ["How to avoid immigration scams (USCIS)", "https://www.uscis.gov/avoid-scams"],
      ],
    },
    faqs: [
      { question: "Can a lawyer from another state take my case?", answer: "Yes. Immigration law is federal, so an attorney licensed in one state may act in all of them. Ask whether they will appear at your court in person or by video." },
      { question: "What should I ask before I hire an immigration lawyer?", answer: "Ask for the name of the state bar and the bar number and look them up yourself. Then ask who will do the work, what the fee covers, what costs extra, and get it in writing in a language you read." },
      { question: "Can I look for a lawyer for someone in detention?", answer: "Yes. Tick “Takes clients in detention” in the search. Have the person's full name, A-number, country of birth and the place where they are held ready." },
    ],
    sources: [["8 CFR 1208.4: time to claim asylum", "https://www.law.cornell.edu/cfr/text/8/1208.4"], ["8 U.S.C. 1229a: removal proceedings", "https://www.law.cornell.edu/uscode/text/8/1229a"], ["8 U.S.C. 1305: change of address", "https://www.law.cornell.edu/uscode/text/8/1305"]],
  },
  uk: {
    name: "United Kingdom",
    title: "Asylum and Immigration Lawyers in the UK",
    description: "Find an immigration solicitor, barrister or registered adviser in the UK by city, language and legal aid. See the appeal deadlines and official registers.",
    heading: "Asylum and immigration lawyers in the UK",
    intro: "Search by city, language and legal aid. Then call or message the adviser yourself. Searching is free.",
    who: {
      intro: "It is a crime to give immigration advice in the UK without being qualified or registered. These people may help you:",
      items: [
        "A solicitor, barrister or advocate, or a CILEX immigration practitioner.",
        "An adviser registered with the Immigration Advice Authority. Level 1 is basic advice, Level 2 includes asylum casework, and Level 3 can speak for you at the tribunal.",
      ],
      warning: "Look the person up on the official register before you pay or hand over your passport. A real adviser will give you their number.",
    },
    deadlines: [
      { title: "Appeal to the First-tier Tribunal: 14 days", text: "The tribunal must receive your appeal within 14 days after the decision was sent to you. If you are outside the UK, it is 28 days after you received it.", source: ["Tribunal Procedure Rules 2014, rule 19", "https://www.legislation.gov.uk/uksi/2014/2604/article/19"] },
      { title: "Permission to appeal further: 14 days", text: "To go to the Upper Tribunal, first ask the First-tier Tribunal within 14 days after its written reasons were sent.", source: ["Tribunal Procedure Rules 2014, rule 33", "https://www.legislation.gov.uk/uksi/2014/2604/article/33"] },
      { title: "Renewing refugee permission: the last 28 days", text: "If you claimed asylum on or after 2 March 2026, permission lasts 30 months. Apply to renew it in the last 28 days before it ends.", source: ["GOV.UK", "https://www.gov.uk/claim-asylum/decision"] },
    ],
    free: {
      intro: "You may get legal aid for an asylum case if your income and savings are low. These official pages help:",
      links: [
        ["Check if you can get legal aid", "https://www.gov.uk/check-legal-aid"],
        ["Find a registered immigration adviser", "https://www.gov.uk/find-an-immigration-adviser"],
        ["Look up a solicitor (SRA)", "https://www.sra.org.uk/consumers/register/"],
        ["Look up a barrister (Bar Standards Board)", "https://www.barstandardsboard.org.uk/for-the-public/search-a-barristers-record.html"],
      ],
    },
    faqs: [
      { question: "What is the difference between IAA Level 1, 2 and 3?", answer: "Level 1 advisers give basic immigration advice and cannot take asylum claims or appeals. Level 2 can prepare asylum casework. Level 3 can also speak for you at the tribunal." },
      { question: "Do I have to pay an asylum lawyer in the UK?", answer: "Not always. Legal aid can pay when your income and savings are low. Only firms with a legal aid contract can offer it, so tick “Legal aid” in the search and ask the firm." },
      { question: "My appeal deadline has passed. Can I still appeal?", answer: "The tribunal can allow a late appeal, but you must ask for more time and explain why. Contact a lawyer today and give the exact date on the decision letter." },
    ],
    sources: [["Immigration and Asylum Act 1999, section 84", "https://www.legislation.gov.uk/ukpga/1999/33/section/84"], ["What advisers can do", "https://www.gov.uk/find-an-immigration-adviser/what-advisers-can-do"]],
  },
  europe: {
    name: "Europe",
    title: "Asylum and Immigration Lawyers in Europe",
    description: "Find an asylum or immigration lawyer in the EU, Switzerland, Norway and Iceland by country, language and fee. See the new EU deadlines and free help.",
    heading: "Asylum and immigration lawyers in Europe",
    intro: "Choose the country where your case is, your language and how you can pay. Then call or message the lawyer yourself. Searching is free.",
    who: {
      intro: "Each country decides who may act as a lawyer. Choose someone who works in the country where your case is:",
      items: [
        "A lawyer admitted to the bar of that country. The European e-Justice portal links to the national registers.",
        "A legal adviser of an organisation, where national law allows it. Ask whether they may also go to court with you.",
      ],
      warning: "A lawyer in one country cannot normally run your asylum case in another. If you have papers in two countries, tell the lawyer at once.",
    },
    deadlines: [
      { title: "Appeal in the EU: from 5 days to one month", text: "Since 12 June 2026 each country sets the time: 5 to 10 days for fast or inadmissible cases, and two weeks to one month for others. The exact limit is in your decision. Count from the day you were notified.", source: ["Regulation (EU) 2024/1348, Article 67", "https://eur-lex.europa.eu/eli/reg/2024/1348/oj"] },
      { title: "Asking to stay during the appeal: at least 5 days", text: "Some appeals do not stop your removal by themselves. Ask the court for permission to stay. You have at least 5 days, so send it with the appeal.", source: ["Regulation (EU) 2024/1348, Article 68", "https://eur-lex.europa.eu/eli/reg/2024/1348/oj"] },
      { title: "After you are registered: 21 days", text: "You lodge the full application within 21 days of registration. The authority gives you the appointment. Do not miss it.", source: ["Regulation (EU) 2024/1348, Article 28", "https://eur-lex.europa.eu/eli/reg/2024/1348/oj"] },
    ],
    free: {
      intro: "In EU countries bound by these rules, you can ask for free legal counselling while your claim is examined, and for legal help with an appeal. Denmark, Norway, Iceland and Switzerland have their own rules. Places to start:",
      links: [
        ["Find a lawyer in an EU country (e-Justice)", "https://e-justice.europa.eu/topics/find-legal-professional/find-lawyer_en"],
        ["UNHCR help pages by country", "https://help.unhcr.org/"],
        ["European Council on Refugees and Exiles: member organisations", "https://ecre.org/"],
      ],
    },
    faqs: [
      { question: "Can one lawyer help me in every European country?", answer: "No. Your case follows the law of the country that is examining it, so you need a lawyer or adviser who works there." },
      { question: "Which country is responsible for my asylum claim?", answer: "EU rules decide it, for example by where your close family lives or where you first arrived. You do not choose. Tell the lawyer about relatives in other countries and every place your fingerprints were taken." },
      { question: "Is legal help free for asylum seekers in the EU?", answer: "Free counselling must be available on request while the claim is examined, and legal help for an appeal. Countries may set limits. Ask the authority or an organisation in your country how to get it." },
    ],
    sources: [["Regulation (EU) 2024/1348 on asylum procedures", "https://eur-lex.europa.eu/eli/reg/2024/1348/oj"]],
  },
};

/** What to have at hand for the first call. The same everywhere. */
export const FIRST_CALL = [
  { title: "Find your dates first", text: "Have ready the day you arrived, the date on every letter, and the date of your next appointment. Deadlines are short and the lawyer needs them before anything else." },
  { title: "Send a short message", text: "Say which country your case is in, which language you speak, and what the last letter says. Do not write your whole story or send passport photos in the first message." },
  { title: "Check the licence yourself", text: "Ask for the licence or registration number and look it up in the official register. The badge here shows when we last checked it." },
  { title: "Agree the fee in writing", text: "Ask what is included, what an interpreter and court costs, and whether you can get legal aid or pay in parts. Keep every receipt." },
] as const;

export const SAFETY = [
  "Nobody can promise that you will win. Walk away from anyone who does.",
  "Never sign a blank or half-filled form, or one you cannot read. Ask for an interpreter.",
  "Never add a false story or false papers. It can end your case for good.",
  "Give copies and keep the originals. Keep a copy of everything that is sent for you.",
  "If your country's government could harm you, do not contact its embassy before you have talked to a lawyer.",
] as const;
