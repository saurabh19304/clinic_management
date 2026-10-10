export const templates = [
  {
    label: "Template 1 (Clinical Curves & Table)",
    value: "template1",
    description: "Standard WHO percentile curves with clinical growth indicators & history table",
  },
  {
    label: "Template 2 (Visual Growth Dashboard)",
    value: "template2",
    description: "Modern graphical report with gauge cards, velocity meters & trajectory maps",
  },
  {
    label: "Template 3 (Nutritional & Anthropometry)",
    value: "template3",
    description: "In-depth nutritional assessment (Wasting, Stunting, Underweight & BMI analysis)",
  },
  {
    label: "Template 4 (Compact Pediatric Report)",
    value: "template4",
    description: "Concise single-page clinical growth record with dual percentile plots",
  },
];

export const growthStandards = [
  {
    label: "WHO Child Growth Standards (0-5 & 5-19 Years)",
    value: "who",
    description: "Standard World Health Organization multi-country reference curves",
  },
  {
    label: "IAP Growth Charts (Revised Indian Standard)",
    value: "iap",
    description: "Indian Academy of Pediatrics 2015 revised percentile curves for Indian children",
  },
  {
    label: "CDC Clinical Growth Charts",
    value: "cdc",
    description: "US Centers for Disease Control and Prevention pediatric reference curves",
  },
];

export const percentileModes = [
  { label: "Standard Percentiles (3rd, 15th, 50th, 85th, 97th)", value: "percentiles" },
  { label: "Z-Scores / Standard Deviations (-3SD, -2SD, Median, +2SD, +3SD)", value: "zscores" },
];

export const weightUnits = [
  { label: "Kilograms (kg)", value: "kg" },
  { label: "Pounds (lbs)", value: "lbs" },
];

export const heightUnits = [
  { label: "Centimeters (cm)", value: "cm" },
  { label: "Inches (in)", value: "in" },
];

export const languages = [
  { label: "English", value: "en" },
  { label: "हिन्दी (Hindi)", value: "hi" },
  { label: "मराठी (Marathi)", value: "mr" },
  { label: "ગુજરાતી (Gujarati)", value: "gu" },
  { label: "తెలుగు (Telugu)", value: "te" },
  { label: "தமிழ் (Tamil)", value: "ta" },
  { label: "ಕನ್ನಡ (Kannada)", value: "kn" },
  { label: "বাংলা (Bengali)", value: "bn" },
];

export const fontFamilies = [
  { label: "Inter (Modern Medical)", value: "Inter, sans-serif" },
  { label: "Roboto (Clean Standard)", value: "Roboto, sans-serif" },
  { label: "Open Sans (Friendly Clinic)", value: "'Open Sans', sans-serif" },
  { label: "Poppins (Contemporary)", value: "'Poppins', sans-serif" },
  { label: "Lato (Balanced Clean)", value: "'Lato', sans-serif" },
  { label: "Arial (Crisp Universal)", value: "Arial, Helvetica, sans-serif" },
  { label: "Times New Roman (Formal)", value: "'Times New Roman', Times, serif" },
  { label: "Georgia (Classic Serif)", value: "Georgia, serif" },
];

export const accentColors = [
  { label: "Pediatric Ocean", value: "#0284C7" },
  { label: "Indigo Modern", value: "#4F46E5" },
  { label: "Classic Navy", value: "#003893" },
  { label: "Teal Mint", value: "#0D9488" },
  { label: "Emerald Care", value: "#15803D" },
  { label: "Berry Violet", value: "#7C3AED" },
  { label: "Rose Medical", value: "#E11D48" },
  { label: "Slate Charcoal", value: "#334155" },
];

export const tableDensityOptions = [
  { label: "Compact", value: "compact", desc: "Fits more rows per page" },
  { label: "Normal", value: "normal", desc: "Balanced clinical spacing" },
  { label: "Spacious", value: "spacious", desc: "Relaxed high-legibility" },
];
