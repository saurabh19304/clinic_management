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

// Helper function to get date with day name
const getDateWithDayName = (daysToAdd) => {
  const futureDate = dayjs().add(daysToAdd, 'day');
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

// Enhanced followupOptions with day names
export const followupOptions = [
  {
    value: 3,
    label: "3 Days",
    displayText: `3 Days - ${getDateWithDayName(3)}`
  },
  {
    value: 5,
    label: "5 Days", 
    displayText: `5 Days - ${getDateWithDayName(5)}`
  },
  {
    value: 7,
    label: "1 Week",
    displayText: `1 Week - ${getDateWithDayName(7)}`
  },
  {
    value: 14,
    label: "2 Weeks",
    displayText: `2 Weeks - ${getDateWithDayName(14)}`
  },
  {
    value: 30,
    label: "1 Month",
    displayText: `1 Month - ${getDateWithDayName(30)}`
  },
  {
    value: 45,
    label: "45 Days",
    displayText: `45 Days - ${getDateWithDayName(45)}`
  },
  {
    value: 90,
    label: "3 Months",
    displayText: `3 Months - ${getDateWithDayName(90)}`
  },
  {
    value: 180,
    label: "6 Months",
    displayText: `6 Months - ${getDateWithDayName(180)}`
  },
  {
    value: -1,
    label: "Select Date",
    displayText: (selectedDate) => selectedDate ? `On ${selectedDate.format('DD MMM YYYY (dddd)')}` : 'Select Date'
  },
];

// Function to get display text for a follow-up option
export const getFollowUpDisplayText = (selectedFollowUp, selectedDate = null) => {
  if (selectedFollowUp === null || selectedFollowUp === undefined) {
    return "Not set";
  }
  
  if (selectedFollowUp === -1) {
    return selectedDate ? `On ${selectedDate.format('DD MMM YYYY (dddd)')}` : 'Select Date';
  }
  
  const option = followupOptions.find(o => o.value === selectedFollowUp);
  return option ? option.displayText : `After ${selectedFollowUp} days - ${getDateWithDayName(selectedFollowUp)}`;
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

// Export the helper function for use in other files
export { getDateWithDayName };