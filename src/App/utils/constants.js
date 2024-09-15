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

export const generateUniqueIntId = () => {
  return Date.now() + Math.floor(Math.random() * 10000);
};
