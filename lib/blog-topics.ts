/** Sections of the blog. The order here is the order on the page. */
export const BLOG_TOPICS = {
  courts: { label: "Courts and procedure", text: "Cause lists, time limits, filing and court orders, step by step." },
  rights: { label: "Legal guides for everyone", text: "Cheques, inheritance, property, family and police matters in plain words." },
  diary: { label: "Vakeel Diary", text: "What it does, how to use it and how it compares." },
  practice: { label: "Running a law practice", text: "Clients, fees, tax, records and working as a team." },
  opinion: { label: "Opinion and essays", text: "Views of our writers on law and society in Pakistan." },
} as const;

export type BlogTopic = keyof typeof BLOG_TOPICS;
export const BLOG_TOPIC_KEYS = Object.keys(BLOG_TOPICS) as BlogTopic[];

const SLUGS: Record<Exclude<BlogTopic, "practice">, string[]> = {
  diary: [
    "best-law-firm-software-pakistan-odoo-mycase-netsuite",
    "how-to-use-vakeel-diary",
    "how-to-use-vakeel-diary-urdu",
    "best-law-firm-software-pakistan-urdu",
    "digital-lawyer-diary-pakistan",
    "why-use-digital-online-diary-pakistan-lawyers",
    "lawyer-diary-vs-manual-register-vs-indian-apps",
    "switching-paper-diaries-lawyer-diary",
    "first-month-with-lawyer-diary",
    "clients-brief-diary",
    "vakeel-diary-free-legal-information-law-shariah-resources",
    "why-every-lawyer-pakistan-needs-lawyer-management-system-2026",
  ],
  courts: [
    "check-cause-list-online-pakistan-high-courts",
    "check-cause-list-online-pakistan-urdu",
    "how-to-become-advocate-pakistan-bar-council-enrolment",
    "how-to-become-advocate-pakistan-urdu",
    "limitation-periods-pakistan-appeals-suits-table",
    "stay-order-pakistan-temporary-injunction-procedure",
    "vakalatnama-pakistan-format-stamp-paper-common-mistakes",
    "e-filing-in-pakistan",
    "how-to-file-cases-online-pakistan-2026",
    "manage-court-hearings-calendar-pakistan",
  ],
  rights: [
    "khula-pakistan-how-wife-can-file",
    "khula-pakistan-how-wife-can-file-urdu",
    "child-custody-pakistan-mother-father-rights",
    "child-custody-pakistan-mother-father-rights-urdu",
    "adopted-child-pakistan-law-shariah-end-relationship",
    "adopted-child-pakistan-law-shariah-end-relationship-urdu",
    "maintenance-haq-mehr-pakistan-wife-children",
    "maintenance-haq-mehr-pakistan-wife-children-urdu",
    "cheque-bounce-pakistan-489-f-procedure",
    "cheque-bounce-pakistan-489-f-urdu",
    "succession-certificate-pakistan-nadra",
    "succession-certificate-pakistan-nadra-urdu",
    "property-transfer-punjab-registry-mutation-tax",
    "police-refuse-fir-pakistan-22-a-22-b",
    "legal-notice-pakistan-format-sample",
    "cda-demolition-rights-e-12-f-12-g-12-islamabad",
    "property-damage-rain-pakistan-who-to-contact-claim-cda-society-plaza",
    "how-to-file-divorce-pakistan-2026-guide",
    "secp-kya-karta-hai-pakistan-mukammal-guide-qawaneen-sections-rules",
    "business-registration-pakistan",
    "task-scams-pakistan-2026-submit-300-earn-500-fraud",
    "rate-list-ghaib-mun-mani-qeematain",
    "data-security-privacy-laws-pakistan",
  ],
  opinion: [
    "when-uniform-becomes-authority-law-ordinary-pakistanis",
    "when-belief-becomes-power",
    "judicial-stability-islamabad-high-court",
    "high-court-benches-sargodha-mianwali",
    "yaqeen-ka-khel",
    "barhotri",
    "niswaniyat-ka-alami-din",
    "mohabbat-aur-jung",
    "imran-khan-cases-pending-judicial-bias-or-lawyer-incompetence",
    "pakistan-lawyers-courts-fuel-crisis-global-tensions",
    "allama-iqbal-khudi-barelvi-afkar-tazad-falsafiyana-jaiza",
  ],
};

const TOPIC_BY_SLUG = new Map(
  Object.entries(SLUGS).flatMap(([topic, slugs]) => slugs.map((slug) => [slug, topic as BlogTopic] as const)),
);

/** Articles not named above are about running a practice. */
export const getBlogTopic = (slug: string): BlogTopic => TOPIC_BY_SLUG.get(slug) ?? "practice";
