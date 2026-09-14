// import timeProvider, { getTimestamp, timestamp } from "./timeProvider";

// export const dateFilters = [
//   {
//     label: "Today",
//     value: "today",
//   },
//   {
//     label: "Week",
//     value: "week",
//   },
//   {
//     label: "Month",
//     value: "month",
//   },
//   {
//     label: "Date Range",
//     value: "date-range",
//   },
// ];

// export const dashboardChartTitle = {
//   today: "Todays Count",
//   week: "Weekly Count",
//   month: "Monthly Count",
// };

// export const generateUniqueId = () => {
//   return timestamp() + Math.floor(Math.random() * 10000);
// };

// export const generateUniqueIntId = () => {
//   return getTimestamp() + Math.floor(Math.random() * 10000);
// };

// export const followupOptions = [
//   {
//     value: 3,
//     label: "3 Days",
//   },
//   {
//     value: 5,
//     label: "5 Days",
//   },
//   {
//     value: 7,
//     label: "1 Week",
//   },
//   {
//     value: 14,
//     label: "2 Weeks",
//   },
//   {
//     value: 30,
//     label: "1 Month",
//   },
//   {
//     value: 45,
//     label: "45 Days",
//   },
//   {
//     value: 90,
//     label: "3 Months",
//   },
//   {
//     value: 180,
//     label: "6 Months",
//   },
//   {
//     value: -1,
//     label: "Select Date",
//   },
// ];

// export const patientPrefixes = [
//   {
//     label: "M/B/O",
//     value: "mbo",
//   },
//   {
//     label: "F/B/O",
//     value: "fbo",
//   },
// ];


// export const APPOINTMENT_BY = [
//   { label: "Patient-to-Clinic", value: "clinic" },
//   { label: "Patient-to-Welldone-to-Clinic", value: "patient" },
// ];

// export const ALL_TRANSACTION_TYPE = [
//   { label: "Patient Payment", value: "patient_payment" },
//   { label: "Refund", value: "refund" },
//   { label: "Welldone charges", value: "welldone_charge" },
// ];

// export const mapPatientPrefix = {
//   mbo: "M/B/O",
//   fbo: "F/B/O",
// };

// export const TRANSACTION_TYPE = [
//   { label: "Electronic Transactions(Credit Cards/Debit Cards/Wallet/Net Banking/UPI)", value: "online" },
//   { label: "Non-Transactional Fees", value: "other" },
//   { label: "Cash on Counter(COC) Transactions", value: "cash" },
// ]


import timeProvider, { getTimestamp, timestamp } from "./timeProvider";
import dayjs from "dayjs";


const getDateWithDayName = (daysToAdd, label = "") => {
  let futureDate;
  if (/3\s*month/i.test(label) || daysToAdd === 90) {
    futureDate = dayjs().add(3, 'month');
  } else if (/6\s*month/i.test(label) || daysToAdd === 180) {
    futureDate = dayjs().add(6, 'month');
  } else if (/1\s*month/i.test(label) || daysToAdd === 30) {
    futureDate = dayjs().add(1, 'month');
  } else if (daysToAdd !== undefined && daysToAdd !== null) {
    futureDate = dayjs().add(daysToAdd, 'day');
  } else {
    futureDate = dayjs();
  }
  const dayName = futureDate.format('dddd'); // Full day name (Monday, Tuesday, etc.)
  const dateStr = futureDate.format('DD MMM YYYY');
  return `${dateStr} (${dayName})`;
};

export const dateFilters = [
  {
    label: "Today",
    value: "today",
  },
  {
    label: "Week",
    value: "week",
  },
  {
    label: "Month",
    value: "month",
  },
  {
    label: "Date Range",
    value: "date-range",
  },
];

export const dashboardChartTitle = {
  today: "Todays Count",
  week: "Weekly Count",
  month: "Monthly Count",
};

export const generateUniqueId = () => {
  return timestamp() + Math.floor(Math.random() * 10000);
};

export const generateUniqueIntId = () => {
  return getTimestamp() + Math.floor(Math.random() * 10000);
};


// followupOptions are now loaded from backend via getFollowUpOptions API
// Removed hardcoded options to support doctor-customizable follow-up periods

export const getFollowUpDisplayText = (selectedFollowUp, selectedDate = null, options = []) => {
  if (selectedFollowUp === null || selectedFollowUp === undefined) {
    return "Not set";
  }

  if (selectedFollowUp === -1) {
    if (!selectedDate) return 'Select Date';
    const hasTime = typeof selectedDate.hour === 'function' && (selectedDate.hour() !== 0 || selectedDate.minute() !== 0);
    const timeStr = hasTime ? ` at ${selectedDate.format('hh:mm A')}` : '';
    return `${selectedDate.format('DD MMM YYYY (dddd)')}${timeStr}`;
  }

  // Try to find option by days value first (backend format), then by value (legacy format)
  const option = options.find(o => o.days === selectedFollowUp || o.value === selectedFollowUp);
  if (option) {
    return `${option.label} - ${getDateWithDayName(option.days || selectedFollowUp, option.label)}`;
  }
  
  if (selectedFollowUp === 90) {
    return `3 Months - ${getDateWithDayName(90, '3 Months')}`;
  }
  if (selectedFollowUp === 180) {
    return `6 Months - ${getDateWithDayName(180, '6 Months')}`;
  }
  if (selectedFollowUp === 30) {
    return `1 Month - ${getDateWithDayName(30, '1 Month')}`;
  }
  
  // Fallback for legacy format if no options provided
  return `After ${selectedFollowUp} days - ${getDateWithDayName(selectedFollowUp)}`;
};

export const patientPrefixes = [
  {
    label: "M/B/O",
    value: "mbo",
  },
  {
    label: "F/B/O",
    value: "fbo",
  },
  {
    label: "Dr.",
    value: "dr",
  },
  {
    label: "Mr.",
    value: "mr",
  },
  {
    label: "Mrs.",
    value: "mrs",
  },
];

export const APPOINTMENT_BY = [
  { label: "Patient-to-Clinic", value: "clinic" },
  { label: "Patient-to-Welldone-to-Clinic", value: "patient" },
];

export const ALL_TRANSACTION_TYPE = [
  { label: "Patient Payment", value: "patient_payment" },
  { label: "Refund", value: "refund" },
  { label: "Welldone charges", value: "welldone_charge" },
];

export const mapPatientPrefix = {
  mbo: "M/B/O",
  fbo: "F/B/O",
  dr: "Dr.",
  mr: "Mr.",
  mrs: "Mrs.",
};

export const TRANSACTION_TYPE = [
  { label: "Electronic Transactions(Credit Cards/Debit Cards/Wallet/Net Banking/UPI)", value: "online" },
  { label: "Non-Transactional Fees", value: "other" },
  { label: "Cash on Counter(COC) Transactions", value: "cash" },
]


export { getDateWithDayName };