export interface LawyerListing {
  name: string;
  specialization: string;
  contact?: string;
  website?: string;
}

export interface CityData {
  city: string;
  intro: string;
  lawyers: LawyerListing[];
  faqs: { question: string; answer: string }[];
  practiceAreas: string[];
}

export const CITY_DATA: Record<string, CityData> = {
  islamabad: {
    city: "Islamabad",
    intro: "Law firms in Islamabad and the areas of law they work in, from constitutional petitions and corporate matters to family cases.",
    lawyers: [
      {
        name: "Misbah Akram",
        specialization: "Criminal, Family & Civil Law",
      },
      {
        name: "ABS & Co",
        specialization: "Corporate, Constitutional, Arbitration",
        website: "https://absco.pk",
      },
      {
        name: "Axis Law Chambers",
        specialization: "Commercial, Banking, Litigation",
        website: "https://axislaw.pk",
      },
      {
        name: "Cornelius, Lane & Mufti (CLM)",
        specialization: "Corporate, Regulatory, Banking",
        website: "https://clm.com.pk",
      },
      {
        name: "Kakakhel Law Associates (KLA)",
        specialization: "Constitutional, Banking, Service Law",
        contact: "+92 334 4440844",
      },
      {
        name: "Osmani Legal Firms",
        specialization: "Civil & Criminal Litigation, Family Law",
        website: "https://osmanilegal.com",
      },
      {
        name: "Waqar & Waqar Law Associates",
        specialization: "Corporate, Finance, Arbitration",
        website: "https://waqarandwaqar.com",
      },
      {
        name: "Pk-Legal & Associates",
        specialization: "Family Law, Company Registration",
        contact: "+92 321 5256 865",
      },
    ],
    faqs: [
      {
        question: "How do I choose the right lawyer in Islamabad?",
        answer: "Determine your specific legal need (e.g., family, corporate, criminal) and ask how the firm has handled similar matters. Check that the advocate is registered with the Islamabad High Court or Supreme Court.",
      },
      {
        question: "What are the typical fee structures for lawyers in Islamabad?",
        answer: "Fees vary widely based on the complexity of the case and the lawyer's experience. Some charge a flat fee per hearing, while others may work on a retainer or a total case fee.",
      },
    ],
    practiceAreas: [
      "Constitutional Law",
      "Corporate & Regulatory",
      "Civil Litigation",
      "Criminal Defense",
      "Family & Divorce",
      "Banking & Finance",
    ],
  },
  lahore: {
    city: "Lahore",
    intro: "Law firms in Lahore and the areas of law they work in, from corporate disputes to property and family matters.",
    lawyers: [
      {
        name: "Jillani & Co.",
        specialization: "Corporate, Financial, Property",
      },
      {
        name: "AMLAW Associates",
        specialization: "Corporate, SME Law, Litigation",
        website: "https://amlaw.pk",
      },
      {
        name: "RIAA Barker Gillette",
        specialization: "Corporate, M&A, Projects",
        website: "https://riaabarkergillette.com",
      },
      {
        name: "Cornelius, Lane & Mufti (CLM)",
        specialization: "Banking, Projects, Tax",
        website: "https://clm.com.pk",
      },
      {
        name: "Hassan & Hassan (Advocates)",
        specialization: "Constitutional, Civil, Corporate",
        website: "https://hassanandhassan.com",
      },
      {
        name: "SNS Law Firm",
        specialization: "Corporate, Civil, Family Matters",
        website: "https://sohaibnsultan.pk",
      },
      {
        name: "Hassan Law Chambers (HLC)",
        specialization: "Corporate Litigation & Advisory",
        website: "https://hlcpak.com",
      },
      {
        name: "Walker Martineau Saleem (WMS)",
        specialization: "Corporate, Commercial, Litigation",
        website: "https://wmslaw.com.pk",
      },
      {
        name: "Kilam Law",
        specialization: "Intellectual Property, Cyber Law",
      },
    ],
    faqs: [
      {
        question: "Where are the major courts located in Lahore?",
        answer: "The Lahore High Court and Civil Courts are centrally located. Most prominent law firms have offices in areas like Gulberg, Mall Road, and DHA.",
      },
      {
        question: "Can I find specialized property lawyers in Lahore?",
        answer: "Yes, Lahore has many specialized property lawyers due to the high volume of real estate transactions and related disputes in the city.",
      },
    ],
    practiceAreas: [
      "Property & Real Estate",
      "Corporate Litigation",
      "Intellectual Property",
      "Civil Law",
      "Criminal Law",
      "Taxation",
    ],
  },
  karachi: {
    city: "Karachi",
    intro: "Law firms in Karachi and the areas of law they work in, including shipping, corporate finance and commercial litigation.",
    lawyers: [
      {
        name: "Haidermota & Co.",
        specialization: "Corporate, M&A, Energy",
        website: "https://hmco.com.pk",
      },
      {
        name: "Mohsin Tayebaly & Co. (MTC)",
        specialization: "Banking, Finance, Capital Markets",
        website: "https://mtclaw.com.pk",
      },
      {
        name: "RIAA Barker Gillette",
        specialization: "Corporate, M&A, Banking",
        website: "https://riaabarkergillette.com",
      },
      {
        name: "Ali & Associates",
        specialization: "Intellectual Property, Corporate",
        website: "https://aliassociates.com.pk",
      },
      {
        name: "Irfan Mir Halepota & Associates",
        specialization: "Litigation, Tax, Employment",
        website: "https://irfanlaw.com",
      },
      {
        name: "Abraham & Sarwana",
        specialization: "Admiralty, Banking, Corporate",
        website: "https://abraham-sarwana.com",
      },
      {
        name: "Vellani & Vellani",
        specialization: "IP, Corporate, Commercial",
        website: "https://vellani.com",
      },
      {
        name: "Mumtaz & Associates",
        specialization: "Company Registration, M&A",
        website: "https://ma-law.org.pk",
      },
      {
        name: "Lexway",
        specialization: "Cross-border Transactions, Litigation",
        website: "https://lexway.pk",
      },
    ],
    faqs: [
      {
        question: "Do Karachi law firms handle maritime and shipping cases?",
        answer: "Yes, as a major port city, Karachi has several firms specializing in Admiralty and Maritime law.",
      },
      {
        question: "How do I verify a lawyer's credentials in Karachi?",
        answer: "You can check their registration with the Sindh Bar Council or verify their standing with the High Court of Sindh.",
      },
    ],
    practiceAreas: [
      "Admiralty & Maritime",
      "Corporate Finance",
      "Commercial Litigation",
      "Intellectual Property",
      "Tax & Customs",
      "Labor Law",
    ],
  },
};

export const COMMON_FAQS = [
  {
    question: "What should I bring to my first meeting with a lawyer?",
    answer: "Bring all relevant documents, including IDs, contracts, court orders, or correspondence related to your case. A written timeline of events is also very helpful.",
  },
  {
    question: "Are initial consultations free?",
    answer: "Some firms offer a free brief initial consultation, while others charge a fee. It's best to ask about this when booking your appointment.",
  },
  {
    question: "How long do legal cases usually take in Pakistan?",
    answer: "The duration varies significantly depending on the nature of the case and the court's backlog. Civil cases can take years, while some family or criminal matters may be resolved faster.",
  },
];
