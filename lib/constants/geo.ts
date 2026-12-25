/** Select value when the court is not in `pakistanCourtOptions`; use `courtNameOther` for the label. */
export const COURT_NAME_OTHER_VALUE = "__other__" as const;

export const pakistanCourtOptions = [
  "Supreme Court of Pakistan",
  "Islamabad High Court",
  "Lahore High Court",
  "Rawalpindi Bench, Lahore High Court",
  "Lahore High Court, Multan Bench",
  "Lahore High Court, Bahawalpur Bench",
  "Sindh High Court",
  "Sindh High Court, Sukkur Bench",
  "Sindh High Court, Hyderabad Bench",
  "Sindh High Court, Larkana Bench",
  "Sindh High Court, Mirpurkhas Bench",
  "Peshawar High Court",
  "Peshawar High Court, Abbottabad Bench",
  "Peshawar High Court, Swat Bench",
  "Peshawar High Court, Bannu Bench",
  "Peshawar High Court, Dera Ismail Khan Bench",
  "Balochistan High Court",
  "Balochistan High Court, Sibi Bench",
  "Balochistan High Court, Turbat Bench",
  "Balochistan High Court, Loralai Bench",
  "Balochistan High Court, Khuzdar Bench",
  "AJK High Court",
  "Gilgit-Baltistan Chief Court",
  "Islamabad District Courts",
  "Lahore District Courts",
  "Rawalpindi District Courts",
  "Faisalabad District Courts",
  "Multan District Courts",
  "Gujranwala District Courts",
  "Sialkot District Courts",
  "Bahawalpur District Courts",
  "Sargodha District Courts",
  "Karachi District Courts",
  "Hyderabad District Courts",
  "Sukkur District Courts",
  "Peshawar District Courts",
  "Abbottabad District Courts",
  "Quetta District Courts",
  "Peshawar High Court (Islamabad Bench)",
] as const;

/**
 * Districts by province, checked in December 2026. Karachi and Quetta are also listed whole, next to their own districts,
 * because many lawyers write just the city.
 */
export const pakistanDistrictGroups = [
  {
    province: "Islamabad Capital Territory",
    districts: [
      "Islamabad",
    ],
  },
  {
    province: "Punjab",
    districts: [
      "Attock", "Bahawalnagar", "Bahawalpur", "Bhakkar", "Chakwal", "Chiniot", "Dera Ghazi Khan", "Faisalabad",
      "Gujranwala", "Gujrat", "Hafizabad", "Jhang", "Jhelum", "Kasur", "Khanewal", "Khushab", "Kot Addu", "Lahore",
      "Layyah", "Lodhran", "Mandi Bahauddin", "Mianwali", "Multan", "Murree", "Muzaffargarh", "Nankana Sahib",
      "Narowal", "Okara", "Pakpattan", "Rahim Yar Khan", "Rajanpur", "Rawalpindi", "Sahiwal", "Sargodha",
      "Sheikhupura", "Sialkot", "Talagang", "Taunsa", "Toba Tek Singh", "Vehari", "Wazirabad",
    ],
  },
  {
    province: "Sindh",
    districts: [
      "Badin", "Dadu", "Ghotki", "Hyderabad", "Jacobabad", "Jamshoro", "Karachi", "Karachi Central",
      "Karachi East", "Karachi South", "Karachi West", "Kashmore", "Keamari", "Khairpur", "Korangi", "Larkana",
      "Malir", "Matiari", "Mirpurkhas", "Naushahro Feroze", "Qambar Shahdadkot", "Sanghar",
      "Shaheed Benazirabad (Nawabshah)", "Shikarpur", "Sujawal", "Sukkur", "Tando Allahyar", "Tando Muhammad Khan",
      "Tharparkar", "Thatta", "Umerkot",
    ],
  },
  {
    province: "Khyber Pakhtunkhwa",
    districts: [
      "Abbottabad", "Allai", "Bajaur", "Bannu", "Bar Swat (Upper Swat)", "Battagram", "Buner", "Central Dir",
      "Charsadda", "Dera Ismail Khan", "Hangu", "Haripur", "Karak", "Khyber", "Kohat", "Kolai-Palas", "Kurram",
      "Lakki Marwat", "Lower Chitral", "Lower Dir", "Lower Kohistan", "Lower South Waziristan", "Malakand",
      "Mansehra", "Mardan", "Mohmand", "North Waziristan", "Nowshera", "Orakzai", "Paharpur", "Peshawar",
      "Shangla", "Swabi", "Swat", "Tank", "Torghar", "Upper Chitral", "Upper Dir", "Upper Kohistan",
      "Upper South Waziristan",
    ],
  },
  {
    province: "Balochistan",
    districts: [
      "Awaran", "Barkhan", "Barshore", "Chagai", "Chaman", "Dera Bugti", "Duki", "Gwadar", "Harnai", "Hub",
      "Jafarabad", "Jhal Magsi", "Kachhi", "Kalat", "Kech (Turbat)", "Kharan", "Khuzdar", "Kohlu", "Lasbela",
      "Loralai", "Mastung", "Musakhel", "Nasirabad", "Nushki", "Panjgur", "Pishin", "Qila Abdullah",
      "Qila Saifullah", "Quetta", "Quetta East", "Quetta West", "Sherani", "Sibi", "Sohbatpur", "Surab", "Tump",
      "Upper Dera Bugti", "Usta Muhammad", "Wadh", "Washuk", "Zhob", "Ziarat",
    ],
  },
  {
    province: "Azad Jammu and Kashmir",
    districts: [
      "Bagh", "Bhimber", "Hattian Bala", "Haveli", "Kotli", "Mirpur (AJK)", "Muzaffarabad", "Neelum", "Poonch",
      "Sudhnoti",
    ],
  },
  {
    province: "Gilgit-Baltistan",
    districts: [
      "Astore", "Diamer", "Ghanche", "Ghizer", "Gilgit", "Hunza", "Kharmang", "Nagar", "Shigar", "Skardu",
    ],
  },
] as const;

export const pakistanDistrictOptions = pakistanDistrictGroups.flatMap((group): readonly string[] => group.districts);
