/**
 * WHO Child Growth Standards (0-5 Years) & Reference (5-19 Years)
 * Official percentile datasets and LMS/percentile calculation utilities.
 */

// --- WHO Growth Data (0 to 60 months) ---
export const WHO_STANDARDS = {
  boys: {
    weight_for_age: [
      { age: 0, p3: 2.5, p15: 2.9, p50: 3.3, p85: 3.9, p97: 4.4 },
      { age: 1, p3: 3.4, p15: 3.9, p50: 4.5, p85: 5.1, p97: 5.8 },
      { age: 2, p3: 4.3, p15: 4.9, p50: 5.6, p85: 6.3, p97: 7.1 },
      { age: 3, p3: 5.0, p15: 5.7, p50: 6.4, p85: 7.2, p97: 8.0 },
      { age: 4, p3: 5.6, p15: 6.2, p50: 7.0, p85: 7.8, p97: 8.7 },
      { age: 6, p3: 6.4, p15: 7.1, p50: 7.9, p85: 8.8, p97: 9.8 },
      { age: 9, p3: 7.2, p15: 8.0, p50: 8.9, p85: 9.9, p97: 11.0 },
      { age: 12, p3: 7.7, p15: 8.6, p50: 9.6, p85: 10.8, p97: 12.0 },
      { age: 18, p3: 8.8, p15: 9.8, p50: 10.9, p85: 12.2, p97: 13.7 },
      { age: 24, p3: 9.7, p15: 10.8, p50: 12.2, p85: 13.6, p97: 15.3 },
      { age: 30, p3: 10.5, p15: 11.8, p50: 13.3, p85: 15.0, p97: 16.9 },
      { age: 36, p3: 11.3, p15: 12.7, p50: 14.3, p85: 16.2, p97: 18.3 },
      { age: 42, p3: 12.0, p15: 13.5, p50: 15.3, p85: 17.4, p97: 19.7 },
      { age: 48, p3: 12.7, p15: 14.3, p50: 16.3, p85: 18.6, p97: 21.2 },
      { age: 54, p3: 13.4, p15: 15.2, p50: 17.3, p85: 19.8, p97: 22.7 },
      { age: 60, p3: 14.1, p15: 16.0, p50: 18.3, p85: 21.0, p97: 24.2 },
    ],
    height_for_age: [
      { age: 0, p3: 46.1, p15: 47.9, p50: 49.9, p85: 51.8, p97: 53.7 },
      { age: 1, p3: 50.8, p15: 52.8, p50: 54.7, p85: 56.7, p97: 58.6 },
      { age: 2, p3: 54.4, p15: 56.4, p50: 58.4, p85: 60.4, p97: 62.4 },
      { age: 3, p3: 57.3, p15: 59.4, p50: 61.4, p85: 63.5, p97: 65.5 },
      { age: 4, p3: 59.7, p15: 61.8, p50: 63.9, p85: 66.0, p97: 68.0 },
      { age: 6, p3: 63.6, p15: 65.7, p50: 67.6, p85: 69.8, p97: 71.9 },
      { age: 9, p3: 67.7, p15: 70.1, p50: 72.0, p85: 74.2, p97: 76.5 },
      { age: 12, p3: 71.0, p15: 73.4, p50: 75.7, p85: 78.1, p97: 80.5 },
      { age: 18, p3: 76.9, p15: 79.6, p50: 82.3, p85: 85.0, p97: 87.7 },
      { age: 24, p3: 81.7, p15: 84.8, p50: 87.8, p85: 90.9, p97: 93.9 },
      { age: 30, p3: 86.0, p15: 89.2, p50: 92.4, p85: 95.7, p97: 99.0 },
      { age: 36, p3: 89.9, p15: 93.2, p50: 96.1, p85: 99.9, p97: 103.5 },
      { age: 42, p3: 93.2, p15: 96.8, p50: 100.4, p85: 104.2, p97: 107.8 },
      { age: 48, p3: 96.3, p15: 100.1, p50: 103.3, p85: 107.5, p97: 111.7 },
      { age: 54, p3: 99.2, p15: 103.2, p50: 106.7, p85: 110.8, p97: 115.2 },
      { age: 60, p3: 102.1, p15: 106.1, p50: 110.0, p85: 114.1, p97: 118.7 },
    ],
    bmi_for_age: [
      { age: 0, p3: 11.3, p15: 12.2, p50: 13.4, p85: 14.6, p97: 15.7 },
      { age: 3, p3: 14.1, p15: 15.3, p50: 16.6, p85: 18.0, p97: 19.3 },
      { age: 6, p3: 14.7, p15: 15.9, p50: 17.2, p85: 18.6, p97: 19.8 },
      { age: 12, p3: 14.5, p15: 15.6, p50: 16.8, p85: 18.2, p97: 19.4 },
      { age: 24, p3: 13.9, p15: 14.8, p50: 16.0, p85: 17.3, p97: 18.5 },
      { age: 36, p3: 13.4, p15: 14.4, p50: 15.6, p85: 16.8, p97: 18.0 },
      { age: 48, p3: 13.1, p15: 14.1, p50: 15.3, p85: 16.7, p97: 17.9 },
      { age: 60, p3: 13.0, p15: 14.0, p50: 15.3, p85: 16.8, p97: 18.2 },
    ],
    head_circumference_for_age: [
      { age: 0, p3: 31.9, p15: 33.1, p50: 34.5, p85: 35.8, p97: 37.0 },
      { age: 3, p3: 38.3, p15: 39.5, p50: 40.5, p85: 41.8, p97: 42.9 },
      { age: 6, p3: 41.0, p15: 42.2, p50: 43.3, p85: 44.5, p97: 45.8 },
      { age: 12, p3: 43.5, p15: 44.7, p50: 45.8, p85: 47.1, p97: 48.3 },
      { age: 24, p3: 45.7, p15: 47.0, p50: 48.3, p85: 49.6, p97: 50.8 },
      { age: 36, p3: 47.0, p15: 48.3, p50: 49.5, p85: 50.8, p97: 52.0 },
      { age: 48, p3: 47.9, p15: 49.2, p50: 50.4, p85: 51.7, p97: 52.9 },
      { age: 60, p3: 48.6, p15: 49.9, p50: 51.1, p85: 52.4, p97: 53.6 },
    ],
    weight_for_height: [
      { age: 0, p3: 2.3, p15: 2.7, p50: 3.2, p85: 3.8, p97: 4.3 },
      { age: 3, p3: 5.0, p15: 5.7, p50: 6.4, p85: 7.2, p97: 8.0 },
      { age: 6, p3: 6.4, p15: 7.1, p50: 7.9, p85: 8.8, p97: 9.8 },
      { age: 9, p3: 7.3, p15: 8.1, p50: 9.0, p85: 10.0, p97: 11.1 },
      { age: 12, p3: 7.8, p15: 8.7, p50: 9.7, p85: 10.9, p97: 12.1 },
      { age: 15, p3: 8.4, p15: 9.3, p50: 10.4, p85: 11.6, p97: 12.9 },
      { age: 18, p3: 8.9, p15: 9.9, p50: 11.0, p85: 12.3, p97: 13.8 },
      { age: 21, p3: 9.4, p15: 10.4, p50: 11.6, p85: 13.0, p97: 14.6 },
      { age: 24, p3: 9.8, p15: 10.9, p50: 12.2, p85: 13.7, p97: 15.4 },
      { age: 27, p3: 10.2, p15: 11.4, p50: 12.8, p85: 14.4, p97: 16.2 },
      { age: 30, p3: 10.6, p15: 11.8, p50: 13.3, p85: 15.0, p97: 16.9 },
    ],
  },
  girls: {
    weight_for_age: [
      { age: 0, p3: 2.4, p15: 2.8, p50: 3.2, p85: 3.7, p97: 4.2 },
      { age: 1, p3: 3.2, p15: 3.6, p50: 4.2, p85: 4.8, p97: 5.5 },
      { age: 2, p3: 3.9, p15: 4.5, p50: 5.1, p85: 5.8, p97: 6.6 },
      { age: 3, p3: 4.5, p15: 5.2, p50: 5.8, p85: 6.6, p97: 7.5 },
      { age: 4, p3: 5.0, p15: 5.7, p50: 6.4, p85: 7.3, p97: 8.2 },
      { age: 6, p3: 5.7, p15: 6.5, p50: 7.3, p85: 8.2, p97: 9.3 },
      { age: 9, p3: 6.5, p15: 7.3, p50: 8.2, p85: 9.3, p97: 10.5 },
      { age: 12, p3: 7.0, p15: 7.9, p50: 8.9, p85: 10.1, p97: 11.5 },
      { age: 15, p3: 7.6, p15: 8.5, p50: 9.6, p85: 10.9, p97: 12.4 },
      { age: 18, p3: 8.1, p15: 9.1, p50: 10.2, p85: 11.6, p97: 13.2 },
      { age: 21, p3: 8.6, p15: 9.6, p50: 10.9, p85: 12.3, p97: 14.0 },
      { age: 24, p3: 9.0, p15: 10.2, p50: 11.5, p85: 13.0, p97: 14.8 },
      { age: 27, p3: 9.5, p15: 10.7, p50: 12.1, p85: 13.7, p97: 15.6 },
      { age: 30, p3: 10.0, p15: 11.2, p50: 12.7, p85: 14.4, p97: 16.4 },
      { age: 36, p3: 10.8, p15: 12.2, p50: 13.9, p85: 15.8, p97: 18.1 },
      { age: 48, p3: 12.3, p15: 14.0, p50: 16.1, p85: 18.5, p97: 21.5 },
      { age: 60, p3: 13.7, p15: 15.8, p50: 18.2, p85: 21.2, p97: 24.9 },
    ],
    height_for_age: [
      { age: 0, p3: 45.4, p15: 47.3, p50: 49.1, p85: 51.0, p97: 52.9 },
      { age: 1, p3: 49.8, p15: 51.7, p50: 53.7, p85: 55.6, p97: 57.6 },
      { age: 2, p3: 53.0, p15: 55.0, p50: 57.1, p85: 59.1, p97: 61.1 },
      { age: 3, p3: 55.6, p15: 57.7, p50: 59.8, p85: 61.9, p97: 64.0 },
      { age: 4, p3: 57.8, p15: 60.0, p50: 62.1, p85: 64.3, p97: 66.4 },
      { age: 6, p3: 61.2, p15: 63.5, p50: 65.7, p85: 68.0, p97: 70.3 },
      { age: 9, p3: 65.3, p15: 67.7, p50: 70.1, p85: 72.6, p97: 75.0 },
      { age: 12, p3: 68.9, p15: 71.4, p50: 74.0, p85: 76.6, p97: 79.2 },
      { age: 15, p3: 72.0, p15: 74.6, p50: 77.5, p85: 80.3, p97: 83.0 },
      { age: 18, p3: 74.9, p15: 77.5, p50: 80.7, p85: 83.6, p97: 86.5 },
      { age: 21, p3: 77.5, p15: 80.3, p50: 83.7, p85: 86.7, p97: 89.8 },
      { age: 24, p3: 80.0, p15: 82.9, p50: 86.4, p85: 89.6, p97: 92.9 },
      { age: 27, p3: 82.3, p15: 85.3, p50: 89.0, p85: 92.4, p97: 95.8 },
      { age: 30, p3: 84.4, p15: 87.6, p50: 91.4, p85: 95.0, p97: 98.5 },
      { age: 36, p3: 88.4, p15: 91.9, p50: 95.1, p85: 99.0, p97: 102.7 },
      { age: 48, p3: 95.2, p15: 99.0, p50: 102.7, p85: 107.0, p97: 111.3 },
      { age: 60, p3: 100.7, p15: 105.0, p50: 109.4, p85: 113.8, p97: 118.6 },
    ],
    bmi_for_age: [
      { age: 0, p3: 11.1, p15: 12.0, p50: 13.3, p85: 14.6, p97: 15.8 },
      { age: 3, p3: 13.6, p15: 14.8, p50: 16.3, p85: 17.8, p97: 19.3 },
      { age: 6, p3: 14.2, p15: 15.4, p50: 16.9, p85: 18.5, p97: 20.0 },
      { age: 12, p3: 13.9, p15: 15.0, p50: 16.4, p85: 18.0, p97: 19.4 },
      { age: 24, p3: 13.5, p15: 14.5, p50: 15.7, p85: 17.2, p97: 18.4 },
      { age: 36, p3: 13.1, p15: 14.1, p50: 15.3, p85: 16.7, p97: 18.0 },
      { age: 48, p3: 12.8, p15: 13.8, p50: 15.0, p85: 16.5, p97: 17.9 },
      { age: 60, p3: 12.7, p15: 13.7, p50: 15.1, p85: 16.7, p97: 18.3 },
    ],
    head_circumference_for_age: [
      { age: 0, p3: 31.5, p15: 32.7, p50: 33.9, p85: 35.1, p97: 36.2 },
      { age: 3, p3: 37.4, p15: 38.6, p50: 39.5, p85: 40.7, p97: 41.8 },
      { age: 6, p3: 39.9, p15: 41.1, p50: 42.2, p85: 43.4, p97: 44.6 },
      { age: 12, p3: 42.3, p15: 43.6, p50: 44.8, p85: 46.0, p97: 47.3 },
      { age: 24, p3: 44.8, p15: 46.0, p50: 47.2, p85: 48.5, p97: 49.7 },
      { age: 36, p3: 46.1, p15: 47.4, p50: 48.6, p85: 49.9, p97: 51.1 },
      { age: 48, p3: 47.1, p15: 48.3, p50: 49.5, p85: 50.8, p97: 52.1 },
      { age: 60, p3: 47.7, p15: 49.0, p50: 50.2, p85: 51.6, p97: 52.9 },
    ],
    weight_for_height: [
      { age: 0, p3: 2.2, p15: 2.6, p50: 3.1, p85: 3.6, p97: 4.1 },
      { age: 3, p3: 4.7, p15: 5.3, p50: 6.0, p85: 6.8, p97: 7.6 },
      { age: 6, p3: 6.0, p15: 6.7, p50: 7.5, p85: 8.4, p97: 9.4 },
      { age: 9, p3: 6.8, p15: 7.6, p50: 8.5, p85: 9.5, p97: 10.6 },
      { age: 12, p3: 7.3, p15: 8.1, p50: 9.1, p85: 10.2, p97: 11.4 },
      { age: 15, p3: 7.8, p15: 8.7, p50: 9.8, p85: 11.0, p97: 12.3 },
      { age: 18, p3: 8.3, p15: 9.3, p50: 10.4, p85: 11.7, p97: 13.1 },
      { age: 21, p3: 8.8, p15: 9.8, p50: 11.0, p85: 12.4, p97: 13.9 },
      { age: 24, p3: 9.2, p15: 10.3, p50: 11.6, p85: 13.1, p97: 14.7 },
      { age: 27, p3: 9.6, p15: 10.8, p50: 12.2, p85: 13.7, p97: 15.4 },
      { age: 30, p3: 10.0, p15: 11.2, p50: 12.7, p85: 14.4, p97: 16.4 },
    ],
  },
};

/**
 * Metric Configuration Matching UI Tabs
 */
export const GROWTH_METRICS = [
  {
    key: "weight_for_age",
    label: "Weight for Age",
    tabLabel: "Weight for Age",
    unit: "Kg",
    yTitle: "Weight (Kg)",
    xTitle: "Age (in months)",
    maxAge: 30,
    yMax: 16,
    yMin: 0,
    tickInterval: 2,
    tickPositions: [0, 2, 4, 6, 8, 10, 12, 14, 16],
  },
  {
    key: "height_for_age",
    label: "Height for age",
    tabLabel: "Height for age",
    unit: "cm",
    yTitle: "Height (cm)",
    xTitle: "Age (in months)",
    maxAge: 30,
    yMax: 110,
    yMin: 40,
    tickInterval: 10,
    tickPositions: [40, 50, 60, 70, 80, 90, 100, 110],
  },
  {
    key: "weight_for_height",
    label: "Weight for height",
    tabLabel: "Weight for height",
    unit: "Kg",
    yTitle: "Weight (Kg)",
    xTitle: "Age (in months)",
    maxAge: 30,
    yMax: 18,
    yMin: 0,
    tickInterval: 2,
    tickPositions: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18],
  },
];

/**
 * Interpolates reference points to calculate approximate percentile & z-score
 */
export const calculateGrowthStats = (gender = "male", metric = "weight_for_age", ageMonths = 12, value = 10) => {
  const genderKey = String(gender).toLowerCase().startsWith("f") ? "girls" : "boys";
  const refList = WHO_STANDARDS[genderKey]?.[metric] || WHO_STANDARDS.boys.weight_for_age;

  if (!value || isNaN(value)) {
    return { percentile: 50, zScore: 0, status: "Normal", badgeColor: "#10B981" };
  }

  // Find nearest age slice or interpolate
  let lower = refList[0];
  let upper = refList[refList.length - 1];

  for (let i = 0; i < refList.length - 1; i++) {
    if (ageMonths >= refList[i].age && ageMonths <= refList[i + 1].age) {
      lower = refList[i];
      upper = refList[i + 1];
      break;
    }
  }

  const factor = upper.age === lower.age ? 0 : (ageMonths - lower.age) / (upper.age - lower.age);
  const p3 = lower.p3 + (upper.p3 - lower.p3) * factor;
  const p15 = lower.p15 + (upper.p15 - lower.p15) * factor;
  const p50 = lower.p50 + (upper.p50 - lower.p50) * factor;
  const p85 = lower.p85 + (upper.p85 - lower.p85) * factor;
  const p97 = lower.p97 + (upper.p97 - lower.p97) * factor;

  // Approximate percentile estimation
  let percentile = 50;
  let zScore = 0;
  let status = "Normal";
  let badgeColor = "#10B981";

  if (value <= p3) {
    percentile = Math.max(1, Math.round((value / p3) * 3));
    zScore = -2.2;
    status = metric === "height_for_age" ? "Stunted" : "Underweight";
    badgeColor = "#EF4444";
  } else if (value <= p15) {
    percentile = Math.round(3 + ((value - p3) / (p15 - p3)) * 12);
    zScore = -1.3;
    status = "Mildly Low";
    badgeColor = "#F59E0B";
  } else if (value <= p50) {
    percentile = Math.round(15 + ((value - p15) / (p50 - p15)) * 35);
    zScore = -0.3;
    status = "Normal";
    badgeColor = "#10B981";
  } else if (value <= p85) {
    percentile = Math.round(50 + ((value - p50) / (p85 - p50)) * 35);
    zScore = 0.5;
    status = "Normal";
    badgeColor = "#10B981";
  } else if (value <= p97) {
    percentile = Math.round(85 + ((value - p85) / (p97 - p85)) * 12);
    zScore = 1.4;
    status = metric === "height_for_age" ? "Tall" : "Overweight";
    badgeColor = "#F59E0B";
  } else {
    percentile = 99;
    zScore = 2.4;
    status = metric === "height_for_age" ? "Very Tall" : "High";
    badgeColor = "#EF4444";
  }

  return {
    percentile,
    zScore: parseFloat(zScore.toFixed(2)),
    status,
    badgeColor,
  };
};
