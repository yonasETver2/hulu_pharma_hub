import { LABELS } from "./languages";

//month of the year
export const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**year generator */
export const currentYear = new Date().getFullYear();
const startYear = currentYear - 20; // 20 years before
const endYear = currentYear + 5; // 5 years after

const years = Array.from(
  { length: endYear - startYear + 1 }, // total number of years
  (_, i) => startYear + i,
);

export const yearOptions = years
  .slice() // make a copy to avoid mutating original
  .sort((a, b) => b - a) // sort descending
  .map((year) => ({
    value: year,
    label: year.toString(),
  }));

//gregorian
export const GREG_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const GREG_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

//ethiopian month
export const ETH_MONTHS = [
  "መስከረም",
  "ጥቅምት",
  "ኅዳር",
  "ታኅሣሥ",
  "ጥር",
  "የካቲት",
  "መጋቢት",
  "ሚያዝያ",
  "ግንቦት",
  "ሰኔ",
  "ሐምሌ",
  "ነሐሴ",
  "ጳጉሜ",
];

//ethiopian week day
export const ETH_WEEKDAYS = ["እሁድ", "ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "ዓርብ", "ቅዳሜ"];

type EthiopianTime = {
  hour: number; // 1–12
  minute: number;
  period: "day" | "night";
};

// from gregorian to ethiopian time
function gregorianToEthiopianTime(date: Date): EthiopianTime {
  const gHour = date.getHours();
  const minute = date.getMinutes();

  // Ethiopian hour calculation
  let ethHour = (gHour + 6) % 12;
  if (ethHour === 0) ethHour = 12;

  // Day: 6:00 AM – 5:59 PM
  const period = gHour >= 6 && gHour < 18 ? "day" : "night";

  return {
    hour: ethHour,
    minute,
    period,
  };
}

export const formatEthiopianTime = (date: Date): string => {
  const eth = gregorianToEthiopianTime(date);

  return `${eth.period === "day" ? "ቀን" : "ምሽት"} ${eth.hour}:${eth.minute
    .toString()
    .padStart(2, "0")} `;
};

//pars am pm format
export const parseAmPmTime = (time: string): Date => {
  const [timePart, modifier] = time.split(" "); // "02:30", "PM"
  let [hour, minute] = timePart.split(":").map(Number);

  if (modifier === "PM" && hour !== 12) hour += 12;
  if (modifier === "AM" && hour === 12) hour = 0;

  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date;
};

type EthiopianDateTime = {
  year: number;
  month: number; // 1–13
  day: number;
  hour: number;
  minute: number;
  period: "day" | "night";
  weekday: number; // 0–6
};

//from ethiopian to gregorian date time
export function gregorianToEthiopianDateTime(date: Date): EthiopianDateTime {
  const gYear = date.getFullYear();
  const gHour = date.getHours();
  const minute = date.getMinutes();
  const weekday = date.getDay(); // ✅ weekday number

  const isGregorianLeap =
    (gYear % 4 === 0 && gYear % 100 !== 0) || gYear % 400 === 0;

  const ethiopianNewYearDay = isGregorianLeap ? 12 : 11;
  const newYear = new Date(gYear, 8, ethiopianNewYearDay);

  let daysDiff = Math.floor(
    (date.getTime() - newYear.getTime()) / (1000 * 60 * 60 * 24),
  );

  let ethYear = gYear - (daysDiff >= 0 ? 7 : 8);

  if (daysDiff < 0) {
    const prevNewYear = new Date(gYear - 1, 8, (gYear - 1) % 4 === 0 ? 12 : 11);

    daysDiff = Math.floor(
      (date.getTime() - prevNewYear.getTime()) / (1000 * 60 * 60 * 24),
    );
  }

  const ethMonth = Math.floor(daysDiff / 30) + 1;
  const ethDay = (daysDiff % 30) + 1;

  let ethHour = (gHour + 6) % 12;
  if (ethHour === 0) ethHour = 12;

  const period = gHour >= 6 && gHour < 18 ? "day" : "night";

  return {
    year: ethYear,
    month: ethMonth,
    day: ethDay,
    hour: ethHour,
    minute,
    period,
    weekday, // ✅ added
  };
}

//formatted ethiopian date with week day
export const formatEthiopianDate = (dateStr?: Date): string => {
  if (!dateStr) return "-";

  const dateObj = new Date(dateStr);

  if (isNaN(dateObj.getTime())) return "-";

  const eth = gregorianToEthiopianDateTime(dateObj);

  return `${ETH_MONTHS[eth.month - 1]} ${eth.day} ${eth.year}`;
};

export const formatEthiopianDateMDY = (dateStr?: Date): string => {
  if (!dateStr) return "-";

  const dateObj = new Date(dateStr);

  if (isNaN(dateObj.getTime())) return "-";

  const eth = gregorianToEthiopianDateTime(dateObj);

  return `${eth.month}/${eth.day}/${eth.year}`;
};
//-- new date time
export const formatEthDateTime = (dateStr?: string) => {
  if (!dateStr) return "-";

  const dateObj = new Date(dateStr);

  if (isNaN(dateObj.getTime())) return "-";

  const eth = gregorianToEthiopianDateTime(dateObj);

  return `${eth.day} ${ETH_MONTHS[eth.month - 1]} ${eth.year}፣ ${eth.hour}:${String(
    eth.minute,
  ).padStart(2, "0")} ${eth.period === "day" ? "ቀን" : "ምሽት"}`;
};

export const formatEthDateTimeNoMonthName = (dateStr?: string) => {
  if (!dateStr) return "-";

  const dateObj = new Date(dateStr);

  if (isNaN(dateObj.getTime())) return "-";

  const eth = gregorianToEthiopianDateTime(dateObj);

  return `${eth.month}/${eth.day}/${eth.year}፣ ${eth.hour}:${String(
    eth.minute,
  ).padStart(2, "0")} ${eth.period === "day" ? "ቀን" : "ምሽት"}`;
};

//ethiopian time like db format
export const formatEthiopianLocalDate = (date: Date): string => {
  const eth = gregorianToEthiopianDateTime(date);
  return `${eth.year}-${eth.month}-${eth.day}`;
};

//formatted ethiopian date with out week day
export const formatEthiopianDateNoWeekDay = (date: Date): string => {
  const eth = gregorianToEthiopianDateTime(date);
  return `${ETH_MONTHS[eth.month - 1]} ${eth.day}፣  ${eth.year}`;
};

export const formatEthiopianDateMonthYear = (date: Date): string => {
  const eth = gregorianToEthiopianDateTime(date);
  return `${eth.day}/${eth.month}/${eth.year}`;
};

//formatted gregorian calender with out week day
export const formatGregorianDateNoWeekDay = (date: Date): string => {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

//format to gregorian date/month/year
export const formatGregDateMonthYear = (date: Date): string => {
  return date.toLocaleDateString();
};

//Gregorian 12 hour format
export const formatGreg12Hour = (date: Date): string => {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

//formatted gregorian with time included
export const formatGregorianWithTime = (date: Date): string => {
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

type EthiopianDate = {
  year: number;
  month: number; // 1–13
  day: number;
};
// Convert Gregorian date to Ethiopian date
export function gregorianToEthiopianDate(date: Date): EthiopianDate {
  const gYear = date.getFullYear();
  const isGregorianLeap =
    (gYear % 4 === 0 && gYear % 100 !== 0) || gYear % 400 === 0;

  const ethiopianNewYearDay = isGregorianLeap ? 12 : 11;
  const newYear = new Date(gYear, 8, ethiopianNewYearDay);

  let daysDiff = Math.floor(
    (date.getTime() - newYear.getTime()) / (1000 * 60 * 60 * 24),
  );

  let ethYear = gYear - (daysDiff >= 0 ? 7 : 8);

  if (daysDiff < 0) {
    const prevNewYear = new Date(gYear - 1, 8, (gYear - 1) % 4 === 0 ? 12 : 11);

    daysDiff = Math.floor(
      (date.getTime() - prevNewYear.getTime()) / (1000 * 60 * 60 * 24),
    );
  }

  return {
    year: ethYear,
    month: Math.floor(daysDiff / 30) + 1,
    day: (daysDiff % 30) + 1,
  };
}

//format local date to db style gregorian
export const formatLocalDate = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

//format date date/month/year
export const formatDateMonthYear = (date: Date) => {
  {
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    });
  }
};

export function getDaysInMonth(month: number, year: number): number {
  if (month === 13) return year % 4 === 3 ? 6 : 5; // Pagume leap
  return 30;
}

// Convert Ethiopian date to Gregorian
export function ethiopianToGregorian(ethDate: EthiopianDate): Date {
  const { year: eYear, month: eMonth, day: eDay } = ethDate;

  const approxGYear = eYear + 7;
  const isLeap =
    (approxGYear % 4 === 0 && approxGYear % 100 !== 0) ||
    approxGYear % 400 === 0;
  const newYearDay = isLeap ? 12 : 11;
  const newYear = new Date(approxGYear, 8, newYearDay);

  const daysFromNewYear = (eMonth - 1) * 30 + (eDay - 1);
  const gDate = new Date(newYear);
  gDate.setDate(newYear.getDate() + daysFromNewYear);

  return gDate;
}

// ✅a function that returns the menu items dynamically
export function getMenuItems(lang: "en" | "am" = "en") {
  return [
    {
      label: LABELS.stockIn[lang],
      href: "/pharmacy/menu-selector",
      id: 1,
    },
    {
      label: LABELS.stockOut[lang],
      href: "/pharmacy/stock-out",
      id: 2,
    },
    {
      label: LABELS.report[lang],
      href: "/pharmacy/report",
      id: 3,
    },
    {
      label: LABELS.dispensary[lang],
      href: "/pharmacy/dispensary",
      id: 4,
    },
    {
      label: LABELS.casher[lang],
      href: "/pharmacy/casher",
      id: 6,
    },
  ];
}

/*
Bach number generator
*/
export function generateBatchNumber(brandName: string) {
  const now = new Date();
  const brand = ((brandName || "").trim().slice(0, 3) + "XXX")
    .slice(0, 3)
    .toUpperCase();
  const day = String(now.getDate()).padStart(2, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const year = String(now.getFullYear()).slice(-2);
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, "0");

  return `${brand}-${day}${month}${year}-${random}`;
}

/**
 * Drug and non drug category, sub-category and paking
 */

export const categoryOptions = [
  "Analgesics",
  "Anesthetics",
  "Anti-infectives",
  "Cardiovascular",
  "Dermatological",
  "Emergency",
  "Endocrine",
  "Gastrointestinal",
  "Hematology",
  "Immunology",
  "Mental Health",
  "Musculoskeletal",
  "Neurological",
  "Nutritional",
  "Oncology",
  "Ophthalmic",
  "Otic",
  "Renal",
  "Reproductive",
  "Respiratory",
  "Other",
];

export const typeOptions = [
  "Capsule",
  "Cream",
  "Injection",
  "Ointment",
  "Suspension",
  "Syrup",
  "Tablet",
  "Other",
];

export const drugPacking = [
  "Ampoules",
  "Blister packs",
  "Bottles",
  "Pre-filled syringes",
  "Sachets",
  "Strip",
  "Tubes",
  "Vials",
  "Other",
];

//medical supply

export const medicalSupplyPack = [
  "Blister Pack",
  "Bottle",
  "Box",
  "Flow Wrap",
  "Foil Strip Pack",
  "Paper–Plastic Pouch",
  "Plastic Peel Pouch",
  "Rigid Plastic Case",
  "Sachet",
  "Shrink Wrap",
  "Vial",
  "Other",
];

export const medicalSupplyType = [
  "Basic Monitoring Tools",
  "Diagnostic Consumables",
  "Injection & Infusion Supplies",
  "Protective & Safety Supplies",
  "Wound Care / Dressings",
  "Other",
];

// diagnostic-test kit
export const diagnosticKitType = [
  "Infectious Disease Rapid Tests",
  "Laboratory Diagnostic Kits",
  "Pregnancy & Fertility Tests",
  "Urine & Body Fluid Test Strips",
  "Other",
];

export const diagnosticKitPack = [
  "Cassette",
  "Single Use",
  "Strip",
  "Unit Pack",
  "Other",
];

//first aid
export const firstAidType = [
  "Antiseptics",
  "Burn Care Products",
  "Cold Therapy (Ice Packs)",
  "First Aid Kits",
  "Other",
];

export const firstAidPack = [
  "Bottle",
  "Box",
  "Kit",
  "Pouch",
  "Set",
  "Tube",
  "Other",
];

//medical device
export const medicalDeviceType = [
  "Compression & Circulatory Support",
  "Mobility Aids",
  "Monitoring Devices",
  "Orthopedic Supports",
  "Respiratory Devices",
  "Other",
];

export const medicalDevicePack = [
  "Pouch",
  "Sterile pouch",
  "Wrap",
  "Blister pack",
  "Other",
];

//mother baby care
export const motherBabyType = [
  "Diapers & Changing Care",
  "Feeding & Nutrition",
  "Feeding Accessories",
  "Health & Safety",
  "Hygiene & Skin Care",
  "Other",
];

export const motherBabyPack = [
  "Bottle",
  "Box",
  "Jar",
  "Pouch",
  "Sachet",
  "Tin",
  "Tube",
  "Other",
];

//nutritional wellness
export const nutritionalType = [
  "Food Supplements",
  "Oral Rehydration & Electrolytes",
  "Protein & Nutritional Powders",
  "Vitamins & Minerals",
  "Other",
];

export const nutritionalPack = [
  "Ampoule",
  "Blister Pack",
  "Bottle",
  "Box",
  "Jar",
  "Pouch",
  "Sachet",
  "Strip Pack",
  "Tube",
  "Vial",
  "Other",
];

//personal hygiene
export const personalHygieneType = [
  "Baby Hygiene",
  "Feminine Hygiene",
  "Hair & Skin Care",
  "Hand & Body Hygiene",
  "Oral Care",
  "Other",
];

export const personalHygienePack = [
  "Bottle",
  "Can",
  "Jar",
  "Kit",
  "Pouch",
  "Roll",
  "Set",
  "Tube",
  "Wrap",
  "Other",
];

// sexual health
export const sexualHealthType = [
  "Barrier Protection",
  "Family Planning",
  "Lubricants",
  "Other",
];

export const sexualHealthPack = [
  "Blister Pack",
  "Bottle",
  "Box",
  "Sachet",
  "Tube",
  "Other",
];
