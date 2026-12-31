import type { Region } from "@/lib/immigration/countries";

/**
 * Who may legally act for someone in an immigration case, and where anyone can check it.
 *   USA  8 CFR 1001.1(f) and 1292.1: attorneys of any one state, and DOJ-accredited representatives.
 *   UK   Immigration and Asylum Act 1999 s.84: regulated lawyers, and advisers registered with the IAA.
 *   EU   Regulation (EU) 2024/1348 leaves it to national law, so the national or local bar decides.
 */
export type Credential = {
  name: string;
  /** Fixed bodies, or empty when the lawyer names it: a state bar, a national or local bar. */
  bodies: readonly string[];
  numberLabel: string;
  /** Needs an organisation, or a supervising lawyer. */
  needs?: "organisation" | "supervisor";
  /** What this licence does not allow. Shown to the public. */
  limit?: string;
  /** Services and courts a listing with this licence cannot name. */
  not?: readonly string[];
};

const UK_TRIBUNALS = ["First-tier Tribunal", "Upper Tribunal", "Court of Appeal or Court of Session"];

export const CREDENTIALS: Record<Region, readonly Credential[]> = {
  us: [
    { name: "Attorney", bodies: [], numberLabel: "Bar number" },
    {
      name: "DOJ accredited representative (full)", bodies: ["U.S. Department of Justice, EOIR"], numberLabel: "EOIR ID", needs: "organisation",
      not: ["Federal district court", "Federal court of appeals", "Judicial review and federal court"],
    },
    {
      name: "DOJ accredited representative (partial)", bodies: ["U.S. Department of Justice, EOIR"], numberLabel: "EOIR ID", needs: "organisation",
      limit: "Can act before USCIS (Homeland Security), not in immigration court.",
      not: ["Immigration court", "Board of Immigration Appeals", "Federal district court", "Federal court of appeals", "Judicial review and federal court", "Deportation or removal defence", "Asylum appeal"],
    },
  ],
  uk: [
    {
      name: "Solicitor", numberLabel: "Registration number",
      bodies: ["Solicitors Regulation Authority (England and Wales)", "Law Society of Scotland", "Law Society of Northern Ireland"],
    },
    { name: "Barrister or advocate", numberLabel: "Registration number", bodies: ["Bar Standards Board (England and Wales)", "Faculty of Advocates (Scotland)", "Bar of Northern Ireland"] },
    { name: "CILEX immigration practitioner", numberLabel: "Membership number", bodies: ["CILEx Regulation"] },
    {
      name: "IAA adviser, Level 1", numberLabel: "IAA number", needs: "organisation", bodies: ["Immigration Advice Authority"],
      limit: "Can give basic immigration advice. Cannot take on asylum claims or appeals.",
      not: [...UK_TRIBUNALS, "Asylum claim", "Asylum appeal", "Humanitarian or subsidiary protection", "Deportation or removal defence", "Detention and bail", "Fresh claim or reopening", "Judicial review and federal court"],
    },
    {
      name: "IAA adviser, Level 2", numberLabel: "IAA number", needs: "organisation", bodies: ["Immigration Advice Authority"],
      limit: "Can prepare applications and asylum casework. Cannot speak for you at the tribunal.",
      not: [...UK_TRIBUNALS, "Judicial review and federal court"],
    },
    { name: "IAA adviser, Level 3", numberLabel: "IAA number", needs: "organisation", bodies: ["Immigration Advice Authority"], not: ["Court of Appeal or Court of Session"] },
  ],
  europe: [
    { name: "Lawyer admitted to the bar", bodies: [], numberLabel: "Bar or registration number" },
    { name: "Legal adviser permitted by national law", bodies: [], numberLabel: "Registration number", needs: "organisation", limit: "Ask what national law allows this adviser to do, and whether they can act in court." },
  ],
};

/** The official place to look a person up. Opened by the public, so only addresses we chose. */
const REGISTERS: Record<string, string> = {
  "Solicitors Regulation Authority (England and Wales)": "https://www.sra.org.uk/consumers/register/",
  "Law Society of Scotland": "https://www.lawscot.org.uk/find-a-solicitor/",
  "Law Society of Northern Ireland": "https://lawsoc-ni.org/",
  "Bar Standards Board (England and Wales)": "https://www.barstandardsboard.org.uk/for-the-public/search-a-barristers-record.html",
  "Faculty of Advocates (Scotland)": "https://www.advocates.org.uk/",
  "Bar of Northern Ireland": "https://barofni.com/",
  "CILEx Regulation": "https://cilexregulation.org.uk/",
  "Immigration Advice Authority": "https://www.gov.uk/find-an-immigration-adviser",
  "U.S. Department of Justice, EOIR": "https://www.justice.gov/eoir/recognition-accreditation-roster-reports",
};
const REGION_REGISTER: Record<Region, string> = {
  us: "https://www.americanbar.org/groups/legal_services/flh-home/flh-lawyer-licensing/",
  uk: "https://www.gov.uk/find-an-immigration-adviser",
  europe: "https://e-justice.europa.eu/topics/find-legal-professional/find-lawyer_en",
};
export const registerFor = (region: Region, body: string) => REGISTERS[body] ?? REGION_REGISTER[region];
export const credentialFor = (region: Region, name: string) => CREDENTIALS[region].find((credential) => credential.name === name);

export const COURTS_ABROAD: Record<Region, readonly string[]> = {
  us: ["USCIS asylum office", "Immigration court", "Board of Immigration Appeals", "Federal district court", "Federal court of appeals"],
  uk: ["Home Office applications", "First-tier Tribunal", "Upper Tribunal", "Court of Appeal or Court of Session", "Detention centre visits"],
  europe: ["National asylum authority", "First appeal court or tribunal", "Higher courts", "European Court of Human Rights", "Detention or reception centres"],
};

export const SERVICES = [
  "Asylum claim", "Asylum appeal", "Humanitarian or subsidiary protection", "Deportation or removal defence", "Detention and bail",
  "Refugee family reunion", "Unaccompanied children", "Trafficking and modern slavery", "Domestic violence cases", "Statelessness",
  "Fresh claim or reopening", "Judicial review and federal court", "Work permit for asylum seekers", "Family visas", "Work visas",
  "Study visas", "Permanent residence", "Citizenship", "Visa refusal", "Business immigration",
] as const;
export const ASYLUM_SERVICES: readonly string[] = SERVICES.slice(0, 13);

export const FEE_OPTIONS = ["Free or pro bono", "Legal aid", "Reduced fee", "Fixed fee", "Hourly fee", "Payment in parts"] as const;
export const MEETING_OPTIONS = ["In person", "Video call", "Phone"] as const;

export const WORLD_LANGUAGES = [
  "Albanian", "Amharic", "Arabic", "Armenian", "Azerbaijani", "Balochi", "Bengali", "Chinese", "Dari", "Dutch", "English", "French", "Georgian", "German",
  "Greek", "Gujarati", "Haitian Creole", "Hausa", "Hazaragi", "Hindi", "Italian", "Kurdish (Kurmanji)", "Kurdish (Sorani)", "Lingala", "Nepali", "Pashto",
  "Persian (Farsi)", "Polish", "Portuguese", "Punjabi", "Romanian", "Russian", "Sindhi", "Sinhala", "Somali", "Spanish", "Swahili", "Swedish", "Tamil",
  "Tigrinya", "Turkish", "Ukrainian", "Urdu", "Uzbek", "Vietnamese", "Yoruba",
] as const;
