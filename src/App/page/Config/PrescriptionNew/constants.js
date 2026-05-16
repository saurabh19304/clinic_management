export const initialSetting = {
  fontSize: 14,
  customLayout: false,
  pageSize: "A4",
  topMargin: 0,
  bottomMargin: 0,
  leftMargin: 1.5,
  rightMargin: 1.5,
  format: "classic",
  communicationLanguage: "en",
  showBackground: false,
  headerImage: null,
  footerImage: null,
  backgroundGraphics: null,
  signature: null,
  prescription_type: "digital", // New field
  analogImage: null, // New field
  analogDetails: { height: "", width: "" }, // New field
  headerHeight: 0, // New field
  useHeaderHeight: false, // New field
  footerHeight: 0, // New field
  useFooterHeight: false, // New field
  watermarkIntensity: 50, // New field
  useCustomWatermark: true, // New field
};

export const pageSizeMarginPresets = {
  A4: {
    topMargin: 0,
    bottomMargin: 0,
    leftMargin: 1.5,
    rightMargin: 1.5,
  },
  A5: {
    topMargin: 3.1,
    bottomMargin: 3.5,
    leftMargin: 1.5,
    rightMargin: 1.5,
  },
};
