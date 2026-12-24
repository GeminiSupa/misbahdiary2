/** Choices for the public lawyer directory. Lists, not free text, so listings stay factual and searchable. */

export const directoryCities = [
  "Abbottabad", "Bahawalpur", "Dera Ghazi Khan", "Dera Ismail Khan", "Faisalabad", "Gilgit", "Gujranwala",
  "Gujrat", "Hyderabad", "Islamabad", "Jhang", "Jhelum", "Karachi", "Kasur", "Lahore", "Larkana", "Mardan",
  "Mirpur (AJK)", "Multan", "Muzaffarabad", "Nawabshah", "Okara", "Peshawar", "Quetta", "Rahim Yar Khan",
  "Rawalpindi", "Sahiwal", "Sargodha", "Sheikhupura", "Sialkot", "Sukkur", "Swat", "Turbat",
] as const;

export const barCouncils = [
  "Punjab Bar Council",
  "Sindh Bar Council",
  "Khyber Pakhtunkhwa Bar Council",
  "Balochistan Bar Council",
  "Islamabad Bar Council",
  "Azad Jammu and Kashmir Bar Council",
  "Gilgit-Baltistan Bar Council",
] as const;

export const enrolmentLevels = ["Advocate", "Advocate High Court", "Advocate Supreme Court"] as const;

export const highCourts = [
  "Islamabad High Court",
  "Lahore High Court",
  "Lahore High Court, Rawalpindi Bench",
  "Lahore High Court, Multan Bench",
  "Lahore High Court, Bahawalpur Bench",
  "Sindh High Court",
  "Sindh High Court, Sukkur Bench",
  "Sindh High Court, Hyderabad Bench",
  "Sindh High Court, Larkana Bench",
  "Peshawar High Court",
  "Peshawar High Court, Abbottabad Bench",
  "Peshawar High Court, Swat Bench",
  "Balochistan High Court",
  "AJK High Court",
  "Gilgit-Baltistan Chief Court",
] as const;

export const topCourts = ["Supreme Court of Pakistan"] as const;

export const lowerCourts = [
  "District and sessions courts",
  "Civil courts",
  "Family courts",
  "Banking courts",
  "Consumer courts",
  "Labour courts",
  "Rent tribunals",
  "Revenue courts",
  "Service tribunals",
  "Tax tribunals",
] as const;

export const directoryCourts = [...lowerCourts, ...highCourts, ...topCourts] as const;

export const practiceAreaOptions = [
  "Banking and finance",
  "Civil disputes",
  "Company and business",
  "Constitutional petitions",
  "Consumer protection",
  "Criminal defence",
  "Cybercrime",
  "Family and divorce",
  "Immigration",
  "Inheritance and wills",
  "Intellectual property",
  "Labour and employment",
  "Property and land",
  "Rent and tenancy",
  "Service matters",
  "Tax",
] as const;

export const languageOptions = [
  "Urdu", "English", "Punjabi", "Sindhi", "Pashto", "Balochi", "Saraiki", "Hindko",
] as const;

export const MAX_PRACTICE_AREAS = 6;
export const MAX_COURTS = 12;
export const MAX_OTHER_CITIES = 5;

export type ListingStatus = "pending" | "approved" | "changes_requested" | "suspended";
