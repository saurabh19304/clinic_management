export const initialSetting = {
  fontSize: 14,
  customLayout: false,
  pageSize: "A4",
  topMargin: 0,
  bottomMargin: 0,
  leftMargin: 1.0,
  rightMargin:1.0,
  format: "template1",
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
  showHeaderDetails: true, // Toggle doctor name, clinic name & contact details in header
  showFooterDetails: true, // Toggle clinic address, phone & contact details in footer
};

export const pageSizeMarginPresets = {
  A4: {
    topMargin: 0,
    bottomMargin: 0,
    leftMargin: 1.0,
    rightMargin:1.0,
  },
  A5: {
    topMargin: 0,
    bottomMargin: 0,
    leftMargin: 1.0,
    rightMargin: 1.0,
  },
};
