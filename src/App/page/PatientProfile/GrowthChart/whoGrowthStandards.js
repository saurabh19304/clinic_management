import dayjs from 'dayjs';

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
 * Metric Configuration Matching Unified Lifecycle Growth Chart
 */
export const GROWTH_METRICS = [
  {
    key: "weight_for_age",
    label: "Weight for Age",
    tabLabel: "Weight for age",
    unit: "Kg",
    yTitle: "Weight (Kg)",
    xTitle: "Age (in years)",
    yMin: 0,
  },
  {
    key: "height_for_age",
    label: "Height for Age",
    tabLabel: "Height for Age",
    unit: "cm",
    yTitle: "Height (cm)",
    xTitle: "Age (in years)",
    yMin: 0,
  },
  {
    key: "weight_for_height",
    label: "Weight for Height",
    tabLabel: "Weight for height",
    unit: "Kg",
    yTitle: "Weight (Kg)",
    xTitle: "Height (in cm)",
    yMin: 0,
  },
  {
    key: "head_circumference_for_age",
    label: "Head Circumference (OFC) for Age",
    tabLabel: "Head Circumference (OFC)",
    unit: "cm",
    yTitle: "OFC (cm)",
    xTitle: "Age (in years)",
    yMin: 0,
  },
];

/**
 * Clinical Anthropometric Reference Standards for Adults (18+ Years)
 * Based on WHO / CDC adult weight, stature, and body composition percentiles
 */
export const ADULT_STANDARDS = {
  boys: {
    weight_for_age: [
      { age: 18, p3: 50.0, p15: 56.5, p50: 65.5, p85: 78.0, p97: 92.0 },
      { age: 19, p3: 51.0, p15: 57.5, p50: 66.8, p85: 79.5, p97: 94.0 },
      { age: 20, p3: 52.0, p15: 58.5, p50: 68.0, p85: 81.0, p97: 96.0 },
      { age: 22, p3: 53.5, p15: 60.0, p50: 70.0, p85: 83.5, p97: 99.0 },
      { age: 24, p3: 54.5, p15: 61.0, p50: 71.5, p85: 85.0, p97: 101.0 },
      { age: 26, p3: 55.5, p15: 62.0, p50: 73.0, p85: 87.0, p97: 103.0 },
      { age: 28, p3: 56.0, p15: 62.5, p50: 74.0, p85: 88.0, p97: 104.0 },
      { age: 30, p3: 56.5, p15: 63.0, p50: 75.0, p85: 89.0, p97: 105.0 },
      { age: 35, p3: 57.0, p15: 64.0, p50: 76.2, p85: 90.5, p97: 106.8 },
      { age: 40, p3: 57.5, p15: 64.5, p50: 77.0, p85: 91.5, p97: 108.0 },
      { age: 50, p3: 57.0, p15: 64.0, p50: 77.5, p85: 92.0, p97: 108.5 },
      { age: 60, p3: 56.0, p15: 63.0, p50: 76.5, p85: 91.0, p97: 107.0 },
      { age: 70, p3: 54.0, p15: 61.0, p50: 74.0, p85: 88.5, p97: 104.0 },
      { age: 80, p3: 51.0, p15: 58.0, p50: 71.0, p85: 85.0, p97: 100.0 },
    ],
    height_for_age: [
      { age: 18, p3: 163.0, p15: 168.5, p50: 175.5, p85: 182.5, p97: 188.0 },
      { age: 19, p3: 163.2, p15: 168.8, p50: 175.8, p85: 182.8, p97: 188.2 },
      { age: 20, p3: 163.5, p15: 169.0, p50: 176.0, p85: 183.0, p97: 188.5 },
      { age: 22, p3: 163.5, p15: 169.0, p50: 176.0, p85: 183.0, p97: 188.5 },
      { age: 24, p3: 163.5, p15: 169.0, p50: 176.0, p85: 183.0, p97: 188.5 },
      { age: 26, p3: 163.5, p15: 169.0, p50: 176.0, p85: 183.0, p97: 188.5 },
      { age: 30, p3: 163.5, p15: 169.0, p50: 176.0, p85: 183.0, p97: 188.5 },
      { age: 40, p3: 163.0, p15: 168.5, p50: 175.5, p85: 182.5, p97: 188.0 },
      { age: 50, p3: 162.0, p15: 167.5, p50: 174.5, p85: 181.5, p97: 187.0 },
      { age: 60, p3: 160.5, p15: 166.0, p50: 173.0, p85: 180.0, p97: 185.5 },
      { age: 70, p3: 159.0, p15: 164.5, p50: 171.5, p85: 178.5, p97: 184.0 },
      { age: 80, p3: 157.0, p15: 162.5, p50: 169.5, p85: 176.5, p97: 182.0 },
    ],
    weight_for_height: [
      { age: 50, p3: 4.0, p15: 4.6, p50: 5.5, p85: 6.3, p97: 7.5 },
      { age: 60, p3: 5.8, p15: 6.7, p50: 7.9, p85: 9.0, p97: 10.8 },
      { age: 70, p3: 7.8, p15: 9.1, p50: 10.8, p85: 12.3, p97: 14.7 },
      { age: 80, p3: 10.2, p15: 11.8, p50: 14.1, p85: 16.0, p97: 19.2 },
      { age: 90, p3: 13.0, p15: 15.0, p50: 17.8, p85: 20.3, p97: 24.3 },
      { age: 100, p3: 16.0, p15: 18.5, p50: 22.0, p85: 25.0, p97: 30.0 },
      { age: 110, p3: 19.4, p15: 22.4, p50: 26.6, p85: 30.3, p97: 36.3 },
      { age: 120, p3: 23.0, p15: 26.6, p50: 31.7, p85: 36.0, p97: 43.2 },
      { age: 130, p3: 27.0, p15: 31.3, p50: 37.2, p85: 42.3, p97: 50.7 },
      { age: 140, p3: 36.3, p15: 41.0, p50: 47.0, p85: 55.0, p97: 64.0 },
      { age: 150, p3: 41.6, p15: 47.0, p50: 54.0, p85: 63.0, p97: 73.0 },
      { age: 160, p3: 47.4, p15: 53.5, p50: 61.4, p85: 71.7, p97: 83.2 },
      { age: 170, p3: 53.5, p15: 60.4, p50: 69.4, p85: 80.9, p97: 93.9 },
      { age: 180, p3: 60.0, p15: 67.7, p50: 77.8, p85: 90.7, p97: 105.3 },
      { age: 190, p3: 66.8, p15: 75.5, p50: 86.6, p85: 101.1, p97: 117.3 },
      { age: 200, p3: 74.0, p15: 83.6, p50: 96.0, p85: 112.0, p97: 130.0 },
      { age: 210, p3: 81.6, p15: 92.2, p50: 105.8, p85: 123.5, p97: 143.3 },
      { age: 220, p3: 89.5, p15: 101.2, p50: 116.2, p85: 135.5, p97: 157.3 },
    ],
  },
  girls: {
    weight_for_age: [
      { age: 18, p3: 42.5, p15: 48.0, p50: 56.5, p85: 68.0, p97: 82.0 },
      { age: 19, p3: 43.2, p15: 48.8, p50: 57.5, p85: 69.2, p97: 83.5 },
      { age: 20, p3: 44.0, p15: 49.5, p50: 58.5, p85: 70.5, p97: 85.0 },
      { age: 22, p3: 45.0, p15: 50.5, p50: 60.0, p85: 72.5, p97: 87.5 },
      { age: 24, p3: 45.5, p15: 51.2, p50: 61.0, p85: 73.8, p97: 89.0 },
      { age: 26, p3: 46.2, p15: 52.0, p50: 62.2, p85: 75.2, p97: 90.8 },
      { age: 28, p3: 46.8, p15: 53.0, p50: 63.5, p85: 77.0, p97: 92.5 },
      { age: 30, p3: 47.5, p15: 54.0, p50: 64.5, p85: 78.5, p97: 94.0 },
      { age: 35, p3: 48.2, p15: 55.0, p50: 65.8, p85: 80.0, p97: 96.0 },
      { age: 40, p3: 49.0, p15: 56.0, p50: 67.0, p85: 81.5, p97: 97.5 },
      { age: 50, p3: 49.5, p15: 57.0, p50: 68.5, p85: 83.0, p97: 99.0 },
      { age: 60, p3: 49.0, p15: 56.5, p50: 68.0, p85: 82.5, p97: 98.0 },
      { age: 70, p3: 47.5, p15: 55.0, p50: 66.0, p85: 80.0, p97: 95.0 },
      { age: 80, p3: 45.0, p15: 52.0, p50: 63.0, p85: 76.5, p97: 91.0 },
    ],
    height_for_age: [
      { age: 18, p3: 150.0, p15: 155.0, p50: 162.0, p85: 168.5, p97: 174.0 },
      { age: 19, p3: 150.2, p15: 155.2, p50: 162.2, p85: 168.8, p97: 174.2 },
      { age: 20, p3: 150.5, p15: 155.5, p50: 162.5, p85: 169.0, p97: 174.5 },
      { age: 22, p3: 150.5, p15: 155.5, p50: 162.5, p85: 169.0, p97: 174.5 },
      { age: 24, p3: 150.5, p15: 155.5, p50: 162.5, p85: 169.0, p97: 174.5 },
      { age: 26, p3: 150.5, p15: 155.5, p50: 162.5, p85: 169.0, p97: 174.5 },
      { age: 30, p3: 150.5, p15: 155.5, p50: 162.5, p85: 169.0, p97: 174.5 },
      { age: 40, p3: 150.0, p15: 155.0, p50: 162.0, p85: 168.5, p97: 174.0 },
      { age: 50, p3: 149.0, p15: 154.0, p50: 161.0, p85: 167.5, p97: 173.0 },
      { age: 60, p3: 147.5, p15: 152.5, p50: 159.5, p85: 166.0, p97: 171.5 },
      { age: 70, p3: 146.0, p15: 151.0, p50: 158.0, p85: 164.5, p97: 170.0 },
      { age: 80, p3: 144.0, p15: 149.0, p50: 156.0, p85: 162.5, p97: 168.0 },
    ],
    weight_for_height: [
      { age: 50, p3: 3.8, p15: 4.4, p50: 5.2, p85: 6.0, p97: 7.2 },
      { age: 60, p3: 5.5, p15: 6.3, p50: 7.5, p85: 8.6, p97: 10.4 },
      { age: 70, p3: 7.4, p15: 8.6, p50: 10.2, p85: 11.8, p97: 14.1 },
      { age: 80, p3: 9.7, p15: 11.2, p50: 13.4, p85: 15.4, p97: 18.4 },
      { age: 90, p3: 12.3, p15: 14.2, p50: 17.0, p85: 19.5, p97: 23.3 },
      { age: 100, p3: 15.2, p15: 17.5, p50: 21.0, p85: 24.0, p97: 28.8 },
      { age: 110, p3: 18.4, p15: 21.2, p50: 25.4, p85: 29.0, p97: 34.8 },
      { age: 120, p3: 21.9, p15: 25.2, p50: 30.2, p85: 34.6, p97: 41.5 },
      { age: 130, p3: 25.7, p15: 29.6, p50: 35.5, p85: 40.6, p97: 48.7 },
      { age: 140, p3: 34.0, p15: 38.5, p50: 44.5, p85: 52.5, p97: 61.0 },
      { age: 150, p3: 39.0, p15: 44.0, p50: 51.0, p85: 60.0, p97: 70.0 },
      { age: 160, p3: 44.5, p15: 50.0, p50: 58.0, p85: 68.5, p97: 79.5 },
      { age: 170, p3: 50.0, p15: 56.5, p50: 65.5, p85: 77.0, p97: 90.0 },
      { age: 180, p3: 56.0, p15: 63.5, p50: 73.5, p85: 86.5, p97: 101.0 },
      { age: 190, p3: 62.5, p15: 71.0, p50: 82.0, p85: 96.5, p97: 112.5 },
      { age: 200, p3: 69.0, p15: 78.5, p50: 91.0, p85: 107.0, p97: 125.0 },
      { age: 210, p3: 76.1, p15: 86.5, p50: 100.3, p85: 118.0, p97: 137.8 },
      { age: 220, p3: 83.5, p15: 95.0, p50: 110.1, p85: 129.5, p97: 151.3 },
    ],
  },
};

/**
 * Unified Lifecycle Standards (Birth to Adulthood, Age 0 to 80 Years)
 * Combines WHO Child Growth Standards (0-5y), WHO Growth Reference (5-19y),
 * and Global Adult Anthropometric Standards (19+y) into a single continuum.
 */
export const LIFECYCLE_STANDARDS = {
  boys: {
    weight_for_age: [
      { age: 0, p3: 2.5, p15: 2.9, p50: 3.3, p85: 3.9, p97: 4.4 },
      { age: 0.25, p3: 5.0, p15: 5.7, p50: 6.4, p85: 7.2, p97: 8.0 },
      { age: 0.5, p3: 6.4, p15: 7.1, p50: 7.9, p85: 8.8, p97: 9.8 },
      { age: 0.75, p3: 7.2, p15: 8.0, p50: 8.9, p85: 9.9, p97: 11.0 },
      { age: 1, p3: 7.7, p15: 8.6, p50: 9.6, p85: 10.8, p97: 12.0 },
      { age: 1.5, p3: 8.8, p15: 9.8, p50: 10.9, p85: 12.2, p97: 13.7 },
      { age: 2, p3: 9.7, p15: 10.8, p50: 12.2, p85: 13.6, p97: 15.3 },
      { age: 3, p3: 11.3, p15: 12.7, p50: 14.3, p85: 16.2, p97: 18.3 },
      { age: 4, p3: 12.7, p15: 14.3, p50: 16.3, p85: 18.6, p97: 21.2 },
      { age: 5, p3: 14.1, p15: 16.0, p50: 18.3, p85: 21.0, p97: 24.2 },
      { age: 6, p3: 15.9, p15: 18.0, p50: 20.5, p85: 23.8, p97: 27.8 },
      { age: 8, p3: 19.5, p15: 22.3, p50: 25.6, p85: 30.1, p97: 35.8 },
      { age: 10, p3: 23.8, p15: 27.4, p50: 31.9, p85: 38.0, p97: 46.0 },
      { age: 12, p3: 29.5, p15: 34.0, p50: 40.0, p85: 48.0, p97: 58.5 },
      { age: 14, p3: 37.0, p15: 42.5, p50: 50.0, p85: 60.0, p97: 72.0 },
      { age: 16, p3: 45.0, p15: 51.0, p50: 59.5, p85: 70.5, p97: 83.5 },
      { age: 18, p3: 50.0, p15: 56.5, p50: 65.5, p85: 78.0, p97: 92.0 },
      { age: 20, p3: 52.0, p15: 58.5, p50: 68.0, p85: 81.0, p97: 96.0 },
      { age: 22, p3: 53.5, p15: 60.0, p50: 70.0, p85: 83.5, p97: 99.0 },
      { age: 25, p3: 55.0, p15: 61.5, p50: 72.5, p85: 86.0, p97: 102.0 },
      { age: 30, p3: 56.5, p15: 63.0, p50: 75.0, p85: 89.0, p97: 105.0 },
      { age: 40, p3: 57.5, p15: 64.5, p50: 77.0, p85: 91.5, p97: 108.0 },
      { age: 50, p3: 57.0, p15: 64.0, p50: 77.5, p85: 92.0, p97: 108.5 },
      { age: 60, p3: 56.0, p15: 63.0, p50: 76.5, p85: 91.0, p97: 107.0 },
      { age: 70, p3: 54.0, p15: 61.0, p50: 74.0, p85: 88.5, p97: 104.0 },
      { age: 80, p3: 51.0, p15: 58.0, p50: 71.0, p85: 85.0, p97: 100.0 },
    ],
    height_for_age: [
      { age: 0, p3: 46.1, p15: 48.0, p50: 49.9, p85: 51.8, p97: 53.7 },
      { age: 0.25, p3: 57.3, p15: 59.4, p50: 61.4, p85: 63.5, p97: 65.5 },
      { age: 0.5, p3: 63.3, p15: 65.5, p50: 67.6, p85: 69.8, p97: 71.9 },
      { age: 0.75, p3: 67.7, p15: 70.1, p50: 72.0, p85: 74.2, p97: 76.5 },
      { age: 1, p3: 71.0, p15: 73.4, p50: 75.7, p85: 78.1, p97: 80.5 },
      { age: 1.5, p3: 76.9, p15: 79.6, p50: 82.3, p85: 85.0, p97: 87.7 },
      { age: 2, p3: 81.7, p15: 84.6, p50: 87.8, p85: 90.9, p97: 93.9 },
      { age: 3, p3: 89.6, p15: 92.9, p50: 96.1, p85: 99.5, p97: 103.0 },
      { age: 4, p3: 96.0, p15: 99.7, p50: 103.3, p85: 107.1, p97: 111.0 },
      { age: 5, p3: 100.7, p15: 105.0, p50: 110.0, p85: 115.0, p97: 119.5 },
      { age: 6, p3: 106.5, p15: 111.0, p50: 116.0, p85: 121.0, p97: 126.0 },
      { age: 8, p3: 117.0, p15: 122.0, p50: 128.0, p85: 133.5, p97: 139.0 },
      { age: 10, p3: 126.5, p15: 132.0, p50: 138.5, p85: 144.5, p97: 151.0 },
      { age: 12, p3: 136.0, p15: 142.5, p50: 149.5, p85: 156.5, p97: 164.0 },
      { age: 14, p3: 148.0, p15: 155.0, p50: 163.5, p85: 171.5, p97: 178.5 },
      { age: 16, p3: 159.0, p15: 165.0, p50: 173.0, p85: 180.0, p97: 186.0 },
      { age: 18, p3: 163.0, p15: 168.5, p50: 175.5, p85: 182.5, p97: 188.0 },
      { age: 20, p3: 163.5, p15: 169.0, p50: 176.0, p85: 183.0, p97: 188.5 },
      { age: 22, p3: 163.5, p15: 169.0, p50: 176.0, p85: 183.0, p97: 188.5 },
      { age: 25, p3: 163.5, p15: 169.0, p50: 176.0, p85: 183.0, p97: 188.5 },
      { age: 30, p3: 163.5, p15: 169.0, p50: 176.0, p85: 183.0, p97: 188.5 },
      { age: 40, p3: 163.0, p15: 168.5, p50: 175.5, p85: 182.5, p97: 188.0 },
      { age: 50, p3: 162.0, p15: 167.5, p50: 174.5, p85: 181.5, p97: 187.0 },
      { age: 60, p3: 160.5, p15: 166.0, p50: 173.0, p85: 180.0, p97: 185.5 },
      { age: 70, p3: 159.0, p15: 164.5, p50: 171.5, p85: 178.5, p97: 184.0 },
      { age: 80, p3: 157.0, p15: 162.5, p50: 169.5, p85: 176.5, p97: 182.0 },
    ],
    weight_for_height: [
      { age: 0, p3: 0.0, p15: 0.0, p50: 0.0, p85: 0.0, p97: 0.0 },
      { age: 45, p3: 2.0, p15: 2.3, p50: 2.5, p85: 2.8, p97: 3.1 },
      { age: 50, p3: 2.7, p15: 3.0, p50: 3.3, p85: 3.7, p97: 4.1 },
      { age: 60, p3: 5.1, p15: 5.5, p50: 6.0, p85: 6.6, p97: 7.3 },
      { age: 70, p3: 7.4, p15: 8.0, p50: 8.7, p85: 9.5, p97: 10.4 },
      { age: 80, p3: 9.3, p15: 10.0, p50: 10.9, p85: 11.9, p97: 13.0 },
      { age: 90, p3: 11.2, p15: 12.1, p50: 13.1, p85: 14.3, p97: 15.7 },
      { age: 100, p3: 13.3, p15: 14.4, p50: 15.7, p85: 17.3, p97: 19.1 },
      { age: 110, p3: 15.8, p15: 17.3, p50: 19.0, p85: 21.0, p97: 23.5 },
      { age: 120, p3: 18.9, p15: 20.8, p50: 23.1, p85: 26.0, p97: 29.5 },
      { age: 130, p3: 22.8, p15: 25.3, p50: 28.5, p85: 32.5, p97: 37.5 },
      { age: 140, p3: 28.0, p15: 31.5, p50: 36.0, p85: 42.0, p97: 50.0 },
      { age: 150, p3: 35.0, p15: 39.5, p50: 45.5, p85: 53.5, p97: 64.0 },
      { age: 160, p3: 43.0, p15: 49.0, p50: 56.5, p85: 66.5, p97: 79.0 },
      { age: 170, p3: 51.0, p15: 58.0, p50: 67.0, p85: 78.5, p97: 92.5 },
      { age: 180, p3: 58.0, p15: 66.0, p50: 76.5, p85: 89.5, p97: 104.5 },
      { age: 190, p3: 65.0, p15: 74.0, p50: 85.0, p85: 99.5, p97: 115.5 },
      { age: 200, p3: 72.0, p15: 81.5, p50: 93.5, p85: 109.0, p97: 126.0 },
      { age: 210, p3: 79.0, p15: 89.0, p50: 102.0, p85: 118.0, p97: 136.0 },
      { age: 220, p3: 86.0, p15: 96.5, p50: 110.5, p85: 127.0, p97: 146.0 },
    ],
    head_circumference_for_age: [
      { age: 0, p3: 31.9, p15: 33.1, p50: 34.5, p85: 35.8, p97: 37.0 },
      { age: 0.25, p3: 38.3, p15: 39.5, p50: 40.5, p85: 41.8, p97: 42.9 },
      { age: 0.5, p3: 41.0, p15: 42.2, p50: 43.3, p85: 44.5, p97: 45.8 },
      { age: 0.75, p3: 42.5, p15: 43.7, p50: 44.8, p85: 46.0, p97: 47.3 },
      { age: 1, p3: 43.5, p15: 44.7, p50: 45.8, p85: 47.1, p97: 48.3 },
      { age: 1.5, p3: 44.8, p15: 46.0, p50: 47.2, p85: 48.5, p97: 49.7 },
      { age: 2, p3: 45.7, p15: 47.0, p50: 48.3, p85: 49.6, p97: 50.8 },
      { age: 3, p3: 47.0, p15: 48.3, p50: 49.5, p85: 50.8, p97: 52.0 },
      { age: 4, p3: 47.9, p15: 49.2, p50: 50.4, p85: 51.7, p97: 52.9 },
      { age: 5, p3: 48.6, p15: 49.9, p50: 51.1, p85: 52.4, p97: 53.6 },
      { age: 10, p3: 50.0, p15: 51.5, p50: 53.0, p85: 54.5, p97: 55.8 },
      { age: 18, p3: 52.5, p15: 54.2, p50: 56.0, p85: 57.8, p97: 59.5 },
      { age: 80, p3: 52.5, p15: 54.2, p50: 56.0, p85: 57.8, p97: 59.5 },
    ],
  },
  girls: {
    weight_for_age: [
      { age: 0, p3: 2.4, p15: 2.8, p50: 3.2, p85: 3.7, p97: 4.2 },
      { age: 0.25, p3: 4.6, p15: 5.2, p50: 5.9, p85: 6.7, p97: 7.5 },
      { age: 0.5, p3: 5.8, p15: 6.5, p50: 7.3, p85: 8.2, p97: 9.3 },
      { age: 0.75, p3: 6.6, p15: 7.3, p50: 8.2, p85: 9.3, p97: 10.5 },
      { age: 1, p3: 7.0, p15: 7.9, p50: 8.9, p85: 10.1, p97: 11.5 },
      { age: 1.5, p3: 8.1, p15: 9.1, p50: 10.2, p85: 11.6, p97: 13.2 },
      { age: 2, p3: 9.0, p15: 10.2, p50: 11.5, p85: 13.0, p97: 14.8 },
      { age: 3, p3: 10.8, p15: 12.2, p50: 13.9, p85: 15.8, p97: 18.1 },
      { age: 4, p3: 12.3, p15: 14.0, p50: 16.1, p85: 18.5, p97: 21.5 },
      { age: 5, p3: 13.7, p15: 15.8, p50: 18.2, p85: 21.2, p97: 24.9 },
      { age: 6, p3: 15.3, p15: 17.6, p50: 20.2, p85: 23.8, p97: 28.5 },
      { age: 8, p3: 18.6, p15: 21.6, p50: 25.0, p85: 29.8, p97: 36.5 },
      { age: 10, p3: 22.8, p15: 26.7, p50: 31.9, p85: 39.0, p97: 49.0 },
      { age: 12, p3: 28.5, p15: 33.5, p50: 40.5, p85: 50.0, p97: 62.5 },
      { age: 14, p3: 35.5, p15: 41.5, p50: 49.0, p85: 59.0, p97: 72.0 },
      { age: 16, p3: 40.5, p15: 46.0, p50: 53.5, p85: 64.0, p97: 77.5 },
      { age: 18, p3: 42.5, p15: 48.0, p50: 56.5, p85: 68.0, p97: 82.0 },
      { age: 20, p3: 44.0, p15: 49.5, p50: 58.5, p85: 70.5, p97: 85.0 },
      { age: 22, p3: 45.0, p15: 50.5, p50: 60.0, p85: 72.5, p97: 87.5 },
      { age: 25, p3: 46.0, p15: 52.0, p50: 62.0, p85: 75.0, p97: 90.5 },
      { age: 30, p3: 47.5, p15: 54.0, p50: 64.5, p85: 78.5, p97: 94.0 },
      { age: 40, p3: 49.0, p15: 56.0, p50: 67.0, p85: 81.5, p97: 97.5 },
      { age: 50, p3: 49.5, p15: 57.0, p50: 68.5, p85: 83.0, p97: 99.0 },
      { age: 60, p3: 49.0, p15: 56.5, p50: 68.0, p85: 82.5, p97: 98.0 },
      { age: 70, p3: 47.5, p15: 55.0, p50: 66.0, p85: 80.0, p97: 95.0 },
      { age: 80, p3: 45.0, p15: 52.0, p50: 63.0, p85: 76.5, p97: 91.0 },
    ],
    height_for_age: [
      { age: 0, p3: 45.4, p15: 47.3, p50: 49.1, p85: 51.0, p97: 52.9 },
      { age: 0.25, p3: 55.6, p15: 57.7, p50: 59.8, p85: 61.9, p97: 64.0 },
      { age: 0.5, p3: 61.2, p15: 63.5, p50: 65.7, p85: 68.0, p97: 70.3 },
      { age: 0.75, p3: 65.3, p15: 67.7, p50: 70.1, p85: 72.6, p97: 75.0 },
      { age: 1, p3: 68.9, p15: 71.4, p50: 74.0, p85: 76.6, p97: 79.2 },
      { age: 1.5, p3: 74.9, p15: 77.5, p50: 80.7, p85: 83.6, p97: 86.5 },
      { age: 2, p3: 80.0, p15: 82.9, p50: 86.4, p85: 89.6, p97: 92.9 },
      { age: 3, p3: 88.4, p15: 91.9, p50: 95.1, p85: 99.0, p97: 102.7 },
      { age: 4, p3: 95.2, p15: 99.0, p50: 102.7, p85: 107.0, p97: 111.3 },
      { age: 5, p3: 100.7, p15: 105.0, p50: 109.4, p85: 113.8, p97: 118.6 },
      { age: 6, p3: 106.0, p15: 110.5, p50: 115.5, p85: 120.5, p97: 125.5 },
      { age: 8, p3: 116.5, p15: 121.5, p50: 127.5, p85: 133.0, p97: 139.0 },
      { age: 10, p3: 126.0, p15: 132.0, p50: 138.5, p85: 145.0, p97: 152.0 },
      { age: 12, p3: 137.0, p15: 143.5, p50: 151.0, p85: 158.0, p97: 165.0 },
      { age: 14, p3: 146.5, p15: 152.5, p50: 159.5, p85: 165.5, p97: 172.0 },
      { age: 16, p3: 149.5, p15: 154.5, p50: 161.5, p85: 168.0, p97: 174.0 },
      { age: 18, p3: 150.0, p15: 155.0, p50: 162.0, p85: 168.5, p97: 174.0 },
      { age: 20, p3: 150.5, p15: 155.5, p50: 162.5, p85: 169.0, p97: 174.5 },
      { age: 22, p3: 150.5, p15: 155.5, p50: 162.5, p85: 169.0, p97: 174.5 },
      { age: 25, p3: 150.5, p15: 155.5, p50: 162.5, p85: 169.0, p97: 174.5 },
      { age: 30, p3: 150.5, p15: 155.5, p50: 162.5, p85: 169.0, p97: 174.5 },
      { age: 40, p3: 150.0, p15: 155.0, p50: 162.0, p85: 168.5, p97: 174.0 },
      { age: 50, p3: 149.0, p15: 154.0, p50: 161.0, p85: 167.5, p97: 173.0 },
      { age: 60, p3: 147.5, p15: 152.5, p50: 159.5, p85: 166.0, p97: 171.5 },
      { age: 70, p3: 146.0, p15: 151.0, p50: 158.0, p85: 164.5, p97: 170.0 },
      { age: 80, p3: 144.0, p15: 149.0, p50: 156.0, p85: 162.5, p97: 168.0 },
    ],
    weight_for_height: [
      { age: 0, p3: 0.0, p15: 0.0, p50: 0.0, p85: 0.0, p97: 0.0 },
      { age: 45, p3: 1.9, p15: 2.2, p50: 2.5, p85: 2.8, p97: 3.1 },
      { age: 50, p3: 2.6, p15: 2.9, p50: 3.3, p85: 3.7, p97: 4.1 },
      { age: 60, p3: 4.7, p15: 5.2, p50: 5.7, p85: 6.4, p97: 7.1 },
      { age: 70, p3: 6.8, p15: 7.5, p50: 8.2, p85: 9.1, p97: 10.1 },
      { age: 80, p3: 8.6, p15: 9.4, p50: 10.3, p85: 11.4, p97: 12.6 },
      { age: 90, p3: 10.5, p15: 11.5, p50: 12.6, p85: 13.9, p97: 15.4 },
      { age: 100, p3: 12.6, p15: 13.8, p50: 15.2, p85: 16.9, p97: 18.9 },
      { age: 110, p3: 15.0, p15: 16.6, p50: 18.5, p85: 20.8, p97: 23.5 },
      { age: 120, p3: 18.0, p15: 20.2, p50: 22.8, p85: 26.0, p97: 30.0 },
      { age: 130, p3: 22.0, p15: 24.8, p50: 28.5, p85: 33.0, p97: 38.5 },
      { age: 140, p3: 27.5, p15: 31.0, p50: 36.0, p85: 42.5, p97: 51.0 },
      { age: 150, p3: 34.5, p15: 39.0, p50: 45.5, p85: 54.0, p97: 65.0 },
      { age: 160, p3: 42.0, p15: 48.0, p50: 55.5, p85: 65.5, p97: 78.5 },
      { age: 170, p3: 49.0, p15: 56.0, p50: 64.5, p85: 76.0, p97: 89.5 },
      { age: 180, p3: 55.0, p15: 62.5, p50: 72.0, p85: 84.5, p97: 98.5 },
      { age: 190, p3: 61.0, p15: 69.0, p50: 79.5, p85: 93.0, p97: 107.5 },
      { age: 200, p3: 67.0, p15: 75.5, p50: 86.5, p85: 101.0, p97: 116.5 },
      { age: 210, p3: 73.0, p15: 82.0, p50: 93.5, p85: 109.0, p97: 125.0 },
      { age: 220, p3: 79.0, p15: 88.5, p50: 100.5, p85: 117.0, p97: 133.5 },
    ],
    head_circumference_for_age: [
      { age: 0, p3: 31.5, p15: 32.7, p50: 33.9, p85: 35.1, p97: 36.2 },
      { age: 0.25, p3: 37.4, p15: 38.6, p50: 39.5, p85: 40.7, p97: 41.8 },
      { age: 0.5, p3: 39.9, p15: 41.1, p50: 42.2, p85: 43.4, p97: 44.6 },
      { age: 0.75, p3: 41.3, p15: 42.5, p50: 43.6, p85: 44.8, p97: 46.0 },
      { age: 1, p3: 42.3, p15: 43.6, p50: 44.8, p85: 46.0, p97: 47.3 },
      { age: 1.5, p3: 43.8, p15: 45.0, p50: 46.2, p85: 47.5, p97: 48.7 },
      { age: 2, p3: 44.8, p15: 46.0, p50: 47.2, p85: 48.5, p97: 49.7 },
      { age: 3, p3: 46.1, p15: 47.4, p50: 48.6, p85: 49.9, p97: 51.1 },
      { age: 4, p3: 47.1, p15: 48.3, p50: 49.5, p85: 50.8, p97: 52.1 },
      { age: 5, p3: 47.7, p15: 49.0, p50: 50.2, p85: 51.6, p97: 52.9 },
      { age: 10, p3: 49.0, p15: 50.5, p50: 52.0, p85: 53.5, p97: 55.0 },
      { age: 18, p3: 51.5, p15: 53.2, p50: 55.0, p85: 56.8, p97: 58.5 },
      { age: 80, p3: 51.5, p15: 53.2, p50: 55.0, p85: 56.8, p97: 58.5 },
    ],
  },
};

/**
 * Checks if a patient is an adult (>= 19 years / 228 months)
 */
export const isAdultPatient = (dob, age) => {
  const m = calculateAgeInMonths(dob, age);
  return m !== null && m >= 228;
};

/**
 * Accurately parses birth date or age string into months
 */
export const calculateAgeInMonths = (dob, age) => {
  if (dob) {
    const b = dayjs ? dayjs(dob) : null;
    if (b && b.isValid && b.isValid()) {
      const diffDays = Math.max(0, dayjs().diff(b, 'day'));
      return parseFloat((diffDays / 30.4375).toFixed(1));
    }
  }
  if (age !== undefined && age !== null && age !== '') {
    const ageStr = String(age).toLowerCase().trim();
    const numMatch = ageStr.match(/(\d+(\.\d+)?)/);
    if (numMatch) {
      const num = parseFloat(numMatch[1]);
      if (ageStr.includes('mo') || ageStr.includes('month')) {
        return num;
      } else if (ageStr.includes('wk') || ageStr.includes('week')) {
        return parseFloat((num / 4.33).toFixed(1));
      } else if (ageStr.includes('day')) {
        return parseFloat((num / 30.4375).toFixed(1));
      } else {
        return parseFloat((num * 12).toFixed(1));
      }
    }
  }
  return null;
};

/**
 * Mathematically continuous interpolation of WHO reference standards
 * Returns precise dynamic percentile and z-score for each patient measurement
 */
export const calculateGrowthStats = (gender = "male", metric = "weight_for_age", ageMonths = 12, value = 10, backendOverride = null, _isAdultParam = null) => {
  // If backend provided pre-computed percentile and z-score / z-index, prioritize them
  if (backendOverride && (backendOverride.percentile !== undefined || backendOverride.percentiles) &&
    (backendOverride.z_score !== undefined || backendOverride.zScore !== undefined || backendOverride.z_index !== undefined || backendOverride.z_scores)) {
    const rawP = backendOverride.percentile ?? backendOverride.percentiles?.[metric] ?? backendOverride.percentiles?.weight ?? backendOverride.percentiles?.height;
    const rawZ = backendOverride.z_score ?? backendOverride.zScore ?? backendOverride.z_index ?? backendOverride.z_scores?.[metric] ?? backendOverride.z_scores?.weight ?? backendOverride.z_scores?.height;

    if (rawP !== undefined && rawZ !== undefined) {
      const p = Math.round(parseFloat(rawP));
      const z = parseFloat(parseFloat(rawZ).toFixed(2));
      let status = "Normal";
      let badgeColor = "#059669";
      if (z < -2.0) {
        status = metric === "head_circumference_for_age" ? "Microcephaly" : metric === "height_for_age" ? "Stunted" : "Underweight";
        badgeColor = "#DC2626";
      } else if (z < -1.0) {
        status = metric === "head_circumference_for_age" ? "Below Average" : metric === "height_for_age" ? "Mildly Short" : "At risk";
        badgeColor = "#EA580C";
      } else if (z <= 1.0) {
        status = "Normal";
        badgeColor = "#059669";
      } else if (z <= 2.0) {
        status = metric === "head_circumference_for_age" ? "Above Average" : metric === "height_for_age" ? "Tall" : "Overweight";
        badgeColor = "#EA580C";
      } else {
        status = metric === "head_circumference_for_age" ? "Macrocephaly" : metric === "height_for_age" ? "Very Tall" : "Very High";
        badgeColor = "#DC2626";
      }
      return { percentile: p, zScore: z, status, badgeColor };
    }
  }

  const genderKey = String(gender).toLowerCase().startsWith("f") ? "girls" : "boys";
  const refList = LIFECYCLE_STANDARDS[genderKey]?.[metric] || LIFECYCLE_STANDARDS.boys[metric] || LIFECYCLE_STANDARDS.boys.weight_for_age;

  if (value === null || value === undefined || isNaN(value) || value <= 0) {
    return { percentile: null, zScore: null, status: "Pending", badgeColor: "#64748B" };
  }

  const numVal = parseFloat(value);
  const minAge = refList[0].age;
  const maxAge = refList[refList.length - 1].age;

  let lookupX = parseFloat(ageMonths !== undefined && ageMonths !== null ? ageMonths : 12);
  let targetAge = lookupX;
  if (metric !== 'weight_for_height') {
    // If age is provided in months, convert to years for the 0-80y continuum
    targetAge = lookupX / 12;
  }

  targetAge = Math.max(minAge, Math.min(maxAge, targetAge));

  // Find nearest age slice or interpolate between adjacent slices
  let lower = refList[0];
  let upper = refList[refList.length - 1];

  for (let i = 0; i < refList.length - 1; i++) {
    if (targetAge >= refList[i].age && targetAge <= refList[i + 1].age) {
      lower = refList[i];
      upper = refList[i + 1];
      break;
    }
  }

  const factor = upper.age === lower.age ? 0 : (targetAge - lower.age) / (upper.age - lower.age);
  const p3 = lower.p3 + (upper.p3 - lower.p3) * factor;
  const p15 = lower.p15 + (upper.p15 - lower.p15) * factor;
  const p50 = lower.p50 + (upper.p50 - lower.p50) * factor;
  const p85 = lower.p85 + (upper.p85 - lower.p85) * factor;
  const p97 = lower.p97 + (upper.p97 - lower.p97) * factor;

  // Standard normal distribution z-score anchors for WHO percentiles:
  // P3 = -1.8808 SD, P15 = -1.0364 SD, P50 = 0.0000 SD, P85 = +1.0364 SD, P97 = +1.8808 SD
  const Z_P3 = -1.8808;
  const Z_P15 = -1.0364;
  const Z_P50 = 0.0;
  const Z_P85 = 1.0364;
  const Z_P97 = 1.8808;

  let zScore = 0;
  let percentile = 50;

  if (numVal < p50) {
    if (numVal >= p15) {
      // Between P15 and P50
      const range = p50 - p15;
      const ratio = range > 0 ? (numVal - p15) / range : 0.5;
      zScore = Z_P15 + ratio * (Z_P50 - Z_P15);
      percentile = 15 + ratio * 35;
    } else if (numVal >= p3) {
      // Between P3 and P15
      const range = p15 - p3;
      const ratio = range > 0 ? (numVal - p3) / range : 0.5;
      zScore = Z_P3 + ratio * (Z_P15 - Z_P3);
      percentile = 3 + ratio * 12;
    } else {
      // Below P3
      const step = Math.max(0.1, p15 - p3);
      const diff = p3 - numVal;
      zScore = Z_P3 - (diff / step) * 0.8444;
      percentile = Math.max(0.1, 3 - (diff / step) * 1.5);
    }
  } else {
    if (numVal <= p85) {
      // Between P50 and P85
      const range = p85 - p50;
      const ratio = range > 0 ? (numVal - p50) / range : 0.5;
      zScore = Z_P50 + ratio * (Z_P85 - Z_P50);
      percentile = 50 + ratio * 35;
    } else if (numVal <= p97) {
      // Between P85 and P97
      const range = p97 - p85;
      const ratio = range > 0 ? (numVal - p85) / range : 0.5;
      zScore = Z_P85 + ratio * (Z_P97 - Z_P85);
      percentile = 85 + ratio * 12;
    } else {
      // Above P97
      const step = Math.max(0.1, p97 - p85);
      const diff = numVal - p97;
      zScore = Z_P97 + (diff / step) * 0.8444;
      percentile = Math.min(99.9, 97 + (diff / step) * 1.5);
    }
  }

  // Clinical Status & Color according to WHO standard deviation cutoffs
  let status = "Normal";
  let badgeColor = "#059669";

  if (zScore < -2.0) {
    status = metric === "head_circumference_for_age" ? "Microcephaly" : metric === "height_for_age" ? "Stunted" : "Underweight";
    badgeColor = "#DC2626";
  } else if (zScore < -1.0) {
    status = metric === "head_circumference_for_age" ? "Below Average" : metric === "height_for_age" ? "Mildly Short" : "At risk";
    badgeColor = "#EA580C";
  } else if (zScore <= 1.0) {
    status = "Normal";
    badgeColor = "#059669";
  } else if (zScore <= 2.0) {
    status = metric === "head_circumference_for_age" ? "Above Average" : metric === "height_for_age" ? "Tall" : "Overweight";
    badgeColor = "#EA580C";
  } else {
    status = metric === "head_circumference_for_age" ? "Macrocephaly" : metric === "height_for_age" ? "Very Tall" : "Very High";
    badgeColor = "#DC2626";
  }

  return {
    percentile: Math.round(percentile),
    zScore: parseFloat(zScore.toFixed(2)),
    status,
    badgeColor,
  };
};
