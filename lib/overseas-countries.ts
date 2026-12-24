/**
 * Facts for clients who hire a lawyer in Pakistan from another country.
 *
 * Everything here was read on the linked official pages on OVERSEAS_CHECKED_ON.
 * Fees and phone numbers are left out because missions change them often.
 * Add a country only with its own mission's page as the source, and update the
 * date when you check the pages again.
 */
export const OVERSEAS_CHECKED_ON = "2026-12-24";

export type OverseasCountry = {
  slug: string;
  name: string;
  /** As used in a sentence: "in the UK". */
  inText: string;
  cities: { name: string; timeZone: string }[];
  missionName: string;
  /** What the mission asks for when you sign a power of attorney there. */
  missionSteps: string[];
  /** For people without a Pakistani ID card or passport, where the mission says. */
  foreignNationals: string;
  /** How local public documents, such as certificates, get accepted in Pakistan. */
  localDocuments: string;
  sources: { label: string; href: string }[];
};

const HCCH = {
  label: "HCCH: Apostille Convention members",
  href: "https://www.hcch.net/en/instruments/conventions/status-table/?cid=41",
};

const apostille = (country: string) =>
  `${country} and Pakistan are both in the Apostille Convention, which has applied to Pakistan since 9 March 2023. An apostille is a certificate that proves a public document is genuine, so it needs no embassy legalisation. Ask the office in Pakistan that will use the document whether it wants anything more.`;

export const OVERSEAS_COUNTRIES: OverseasCountry[] = [
  {
    slug: "united-kingdom",
    name: "United Kingdom",
    inText: "the UK",
    cities: [{ name: "London", timeZone: "Europe/London" }],
    missionName: "Pakistan High Commission, London",
    missionSteps: [
      "Everyone who gives the power must be there in person. One person cannot sign for the others.",
      "Bring a valid Pakistani passport, NICOP or CNIC. An expired one is not accepted.",
      "The High Commission only attests the signatures. It does not check the wording, so let your lawyer draft it.",
    ],
    foreignNationals:
      "If you hold a British passport and no valid Pakistani ID, the High Commission says to have the document legalised by the UK Legalisation Office first. It can then attest it.",
    localDocuments: apostille("The UK"),
    sources: [{ label: "Pakistan High Commission, London: attestation questions", href: "https://phclondon.org/attestation-faq/" }, HCCH],
  },
  {
    slug: "united-arab-emirates",
    name: "United Arab Emirates",
    inText: "the UAE",
    cities: [{ name: "Dubai and Abu Dhabi", timeZone: "Asia/Dubai" }],
    missionName: "Embassy of Pakistan, Abu Dhabi",
    missionSteps: [
      "The person giving the power must be present.",
      "Bring the original power of attorney and one copy.",
      "Bring two copies each of your passport, visa or Emirates ID, and NICOP, with three photographs.",
      "Bring two copies of your attorney's CNIC and their mobile number in Pakistan.",
    ],
    foreignNationals:
      "The embassy's page describes the process for people with a NICOP. Without one, ask the embassy before you book a visit.",
    localDocuments:
      "The UAE is not in the list of Apostille Convention members. The embassy says documents issued in the UAE must first be attested by the UAE Ministry of Foreign Affairs.",
    sources: [{ label: "Embassy of Pakistan, Abu Dhabi: attestation", href: "https://mofa.gov.pk/abu-dhabi-attestation" }, HCCH],
  },
  {
    slug: "saudi-arabia",
    name: "Saudi Arabia",
    inText: "Saudi Arabia",
    cities: [{ name: "Riyadh and Jeddah", timeZone: "Asia/Riyadh" }],
    missionName: "Consulate General of Pakistan, Jeddah",
    missionSteps: [
      "Sign and give your thumb impression in front of the consulate's officer.",
      "Bring your original CNIC or NICOP with a photocopy, a copy of your Iqama, and two recent passport-size photographs.",
      "Bring a photocopy of your attorney's CNIC, their mobile number, and your own Saudi mobile number.",
      "Bring proof that you own the property.",
    ],
    foreignNationals:
      "The consulate's page describes the process for people with a CNIC or NICOP. Without one, ask the consulate before you travel.",
    localDocuments: apostille("Saudi Arabia"),
    sources: [{ label: "Consulate General of Pakistan, Jeddah: attestation", href: "https://mofa.gov.pk/jeddah-attestation" }, HCCH],
  },
  {
    slug: "united-states",
    name: "United States",
    inText: "the USA",
    cities: [
      { name: "New York and Washington", timeZone: "America/New_York" },
      { name: "Houston and Chicago", timeZone: "America/Chicago" },
      { name: "Los Angeles", timeZone: "America/Los_Angeles" },
    ],
    missionName: "Embassy of Pakistan, Washington",
    missionSteps: [
      "The person giving the power must come in person with the printed text.",
      "Bring your original valid Pakistani passport or NICOP with photocopies, and two recent passport-size photographs.",
      "Bring a copy of your attorney's CNIC or NICOP.",
      "Add the names, signatures and CNIC numbers of two witnesses. They do not have to come with you.",
    ],
    foreignNationals:
      "The embassy's page asks for a Pakistani passport or NICOP. If you hold only a US passport, ask the embassy or your nearest consulate first.",
    localDocuments: apostille("The USA"),
    sources: [{ label: "Embassy of Pakistan, Washington: power of attorney", href: "https://mofa.gov.pk/washington-power-of-attorney" }, HCCH],
  },
  {
    slug: "canada",
    name: "Canada",
    inText: "Canada",
    cities: [{ name: "Toronto and Ottawa", timeZone: "America/Toronto" }],
    missionName: "High Commission for Pakistan, Ottawa",
    missionSteps: [
      "Come in person and sign in front of the official.",
      "Bring your original valid Pakistani passport, CNIC or NICOP, with photocopies.",
      "Bring a copy of your attorney's CNIC, NICOP or POC.",
      "Bring two colour passport-size photographs with a white background, taken in the last three months.",
      "The consulate in Montreal also asks for two witnesses who live in Canada, and proof that you live in its area.",
    ],
    foreignNationals:
      "The Montreal consulate says people without a Pakistani ID card or passport should preferably have the document authenticated by Global Affairs Canada first. The consulate can then countersign it.",
    localDocuments: apostille("Canada"),
    sources: [
      { label: "High Commission for Pakistan, Ottawa: attestation", href: "https://mofa.gov.pk/ottawa-attestation" },
      { label: "Consulate General of Pakistan, Montreal: power of attorney", href: "https://mofa.gov.pk/montreal-power-of-attorney" },
      HCCH,
    ],
  },
  {
    slug: "germany",
    name: "Germany",
    inText: "Germany",
    cities: [{ name: "Berlin and Frankfurt", timeZone: "Europe/Berlin" }],
    missionName: "Consulate General of Pakistan, Frankfurt",
    missionSteps: [
      "Have two Pakistani witnesses sign the document before your visit.",
      "Come in person and sign in front of the official.",
      "Bring your original valid Pakistani passport, identity card and German visa, with photocopies.",
      "Bring photocopies of both witnesses' passports or ID cards, and of your attorney's CNIC. The document must carry your photograph.",
    ],
    foreignNationals:
      "German nationals, POC holders and people with another passport must sign every page before a German Notar, who also attests the two witnesses' signatures. You then take the document to the consulate in person.",
    localDocuments:
      "Germany objected when Pakistan joined the Apostille Convention, so an apostille does not work between the two countries. Ask the mission how your German document should be legalised.",
    sources: [
      { label: "Consulate General of Pakistan, Frankfurt: power of attorney", href: "https://mofa.gov.pk/frankfurt-power-of-attorney" },
      { label: "HCCH: objections to Pakistan's accession", href: "https://www.hcch.net/en/instruments/conventions/status-table/notifications/?csid=1466&disp=type" },
    ],
  },
  {
    slug: "italy",
    name: "Italy",
    inText: "Italy",
    cities: [{ name: "Milan and Rome", timeZone: "Europe/Rome" }],
    missionName: "Consulate General of Pakistan, Milan",
    missionSteps: [
      "Come in person with the original power of attorney and one photocopy.",
      "Bring your original passport, CNIC or NICOP, valid residence permit and two passport-size photographs.",
      "Bring a copy of your attorney's CNIC or passport.",
      "Afterwards your attorney must have it attested again by the Ministry of Foreign Affairs in Pakistan.",
      "The embassy in Rome also asks for two Pakistani resident witnesses to sign.",
    ],
    foreignNationals:
      "Both missions describe the process for people with Pakistani documents. If you have none, ask the mission before you book a visit.",
    localDocuments: `${apostille("Italy")} The embassy in Rome says Italian documents get theirs from the Prefettura.`,
    sources: [
      { label: "Consulate General of Pakistan, Milan: power of attorney", href: "https://mofa.gov.pk/milan-power-of-attorney" },
      { label: "Embassy of Pakistan, Rome: attestation", href: "https://mofa.gov.pk/rome-attestation" },
      HCCH,
    ],
  },
  {
    slug: "bahrain",
    name: "Bahrain",
    inText: "Bahrain",
    cities: [{ name: "Manama", timeZone: "Asia/Bahrain" }],
    missionName: "Embassy of Pakistan, Manama",
    missionSteps: [
      "Come with two witnesses. All three of you sign and give a thumb impression in front of the officer.",
      "Bring originals and photocopies of your CNIC or NICOP, passport and CPR, with two recent photographs.",
      "Each witness brings the same documents and one photograph.",
      "Bring a photocopy of your attorney's CNIC and any paper connected to the matter.",
    ],
    foreignNationals: "The embassy says a Bahraini national's document should be attested by Bahrain's Ministry of Foreign Affairs.",
    localDocuments: apostille("Bahrain"),
    sources: [{ label: "Embassy of Pakistan, Manama: attestation", href: "https://mofa.gov.pk/manama-attestation" }, HCCH],
  },
];

export const getOverseasCountry = (slug: string) => OVERSEAS_COUNTRIES.find((country) => country.slug === slug);

const PAKISTAN_OFFSET = 5;

function utcOffset(timeZone: string, date: Date): number {
  const name = new Intl.DateTimeFormat("en-GB", { timeZone, timeZoneName: "longOffset" })
    .formatToParts(date)
    .find((part) => part.type === "timeZoneName")!.value;
  const [, sign, hours, minutes] = /GMT(?:([+-])(\d{2}):(\d{2}))?/.exec(name)!;
  return hours ? (sign === "-" ? -1 : 1) * (Number(hours) + Number(minutes) / 60) : 0;
}

const clock = (hour: number) => {
  const h = (hour + 24) % 24;
  return `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;
};

/** How far Pakistan is ahead in winter and summer, and what 5 pm in Pakistan is locally. */
export function timeInCity(timeZone: string) {
  const year = OVERSEAS_CHECKED_ON.slice(0, 4);
  const winter = PAKISTAN_OFFSET - utcOffset(timeZone, new Date(`${year}-01-15T12:00:00Z`));
  const summer = PAKISTAN_OFFSET - utcOffset(timeZone, new Date(`${year}-07-15T12:00:00Z`));
  const hours = (n: number) => `${n} ${n === 1 ? "hour" : "hours"}`;
  return winter === summer
    ? { hoursAhead: winter, ahead: hours(winter), fivePm: clock(17 - winter) }
    : { hoursAhead: winter, ahead: `${hours(winter)} (${summer} in summer)`, fivePm: `${clock(17 - winter)} (${clock(17 - summer)} in summer)` };
}
