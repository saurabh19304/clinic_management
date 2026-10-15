import React from "react";
import "./index.css";
import QRCode, { QRCodeSVG } from "qrcode.react";
import JsBarcode from "jsbarcode";
import { useRef, useEffect } from "react";
import dayjs from "dayjs";
import logo from "../../../assest/images/welldone.png";
import defaultWatermark from "../../../assest/images/default_watermark.svg";
import { mapPatientPrefix } from "../../../utils/constants";
import calculateAge from "../../../utils/calculateAge";
import {
  getBMIClassification,
  calculateBMI,
} from "../../../utils/calculateBMI";
import { calculateBSA } from "../../../utils/calculateBSA";
import { calculateEGFR } from "../../../utils/calculateEGFR";
import { calculateWaistHipRatio } from "../../../utils/calculateWaistHipRatio";
import { calculateLmpEdoDiff } from "../../../utils/calculateEDO";
import { isVitalCalculatorEnabled, isVitalFieldVisible } from "../../../utils/vitalCalculatorVisibility";
import {
  hasPatientBarcode,
  resolvePatientBarcodeRaw,
} from "../../../utils/prescriptionBarcode";
import {
  formatDurationWithLanguage,
  getMedicineInstruction,
  getMedicineNotes,
  getMedicineRoute,
  getMedicineDosage,
  getNoteLabel,
  getRouteLabel,
  translateDosageText,
  translateClinicalText,
  translateFollowupText,
  safeExtractString,
} from "../../../utils/rxDynamicTranslations";
import { cleanMedicalHistoryLabel } from "../../../utils/cleanMedicalHistory";
import { formatMedicalHistoryItemLabel } from "../../../components/EMR/MedicalHistory/medicalHistoryFormatters";
import { normalizeRxFormat } from "../../Config/PrescriptionNew/configForm";
import { resolveDosageFrequency } from "../../../utils/dosageFrequencyHelper";
import { Template1 } from "./templates/Template1";
import { Template2 } from "./templates/Template2";
import { Template3 } from "./templates/Template3";
import { Template4 } from "./templates/Template4";
import { renderMedicalHistory, extractMedicineComposition } from "./templates/common";

export const formatDosageWithParentheses = (dosagePart, language = "en") => {
  if (!dosagePart || dosagePart === "—" || dosagePart === "-") return "";
  let str = String(dosagePart).trim();

  // If not already translated (no regional non-Latin chars), translate
  const hasNonLatin = /[\u0900-\u0D7F\u0980-\u09FF\u0A00-\u0A7F\u0A80-\u0AFF\u0B00-\u0B7F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F\u0600-\u06FF]/.test(str);
  if (language && language !== "en" && !hasNonLatin) {
    str = translateDosageText(str, language) || translateClinicalText(str, language) || str;
  }

  // Remove duplicate adjacent parenthetical patterns like "(सोते समय) (सोते समय)"
  str = str.replace(/\(([^)]+)\)\s*\(\1\)/g, "($1)");

  // Ensure large em-dash across dashes in dosage frequency, e.g. 1-1-2 -> 1 — 1 — 2
  str = str.replace(/(\d+)\s*[-–—]\s*(?=\d+)/g, "$1 \u2014 ");

  if (str.startsWith("(") && str.includes(")")) {
    return `${str} `;
  }

  let open = (str.match(/\(/g) || []).length;
  let close = (str.match(/\)/g) || []).length;
  while (open > close) { str += ')'; close++; }
  while (close > open) { str = '(' + str; open++; }

  if (str.startsWith("(") && str.endsWith(")")) {
    let depth = 0;
    let isEnclosed = true;
    for (let i = 0; i < str.length - 1; i++) {
      if (str[i] === "(") depth++;
      else if (str[i] === ")") depth--;
      if (depth === 0) {
        isEnclosed = false;
        break;
      }
    }
    if (isEnclosed) return `${str} `;
  }
  return `(${str}) `;
};

const parseLeadingParentheses = (str) => {
  if (!str) return null;
  const s = String(str);
  if (!s.startsWith('(')) return null;
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')') depth--;
    if (depth === 0) {
      const dosagePart = s.slice(1, i).trim();
      const schedulePart = s.slice(i + 1).trim();
      return { dosagePart, schedulePart };
    }
  }
  return null;
};

const formatFrequency = (freq) => {
  if (!freq) return "";
  let str = String(freq).trim();
  // Normalize any dash variant to large em-dash (consistent with medicine table)
  if (/\d+\s*[-\u2013\u2014]\s*\d+/.test(str)) {
    str = str.replace(/(\d+)\s*[-\u2013\u2014]\s*(?=\d+)/g, "$1 \u2014 ").trim();
  }
  if (str.startsWith("(") && str.endsWith(")")) {
    return str;
  }
  return `(${str})`;
};

export const RX_HEADER_TRANSLATIONS = {
  hi: {
    "MEDICAL HISTORY": "चिकित्सा इतिहास",
    "VITAL SIGNS": "शारीरिक लक्षण",
    "COMPLAINTS / SYMPTOMS": "शिकायतें / लक्षण",
    "SYMPTOMS": "लक्षण",
    "FINDINGS": "निष्कर्ष",
    "OBSERVATIONS": "निरीक्षण",
    "DIAGNOSIS": "निदान",
    "SUMMARY": "सारांश",
    "ADVICE": "सलाह",
    "INSTRUCTIONS": "निर्देश",
    "INVESTIGATIONS": "जाँच / परीक्षण",
    "LAB TESTS": "प्रयोगशाला परीक्षण",
    "NEXT VISIT": "अगली भेंट / फॉलो-अप",
    "REVISIT / FOLLOW UP": "अगली भेंट / फॉलो-अप",
    "MEDICINAL NOTE": "दवा संबंधी निर्देश",
    "Medicine Note:": "दवा संबंधी निर्देश:",
    "Drug name": "दवा का नाम",
    "Dosage": "खुराक",
    "Duration": "अवधि",
    "Timing": "समय",
    "Instructions / Dosage": "निर्देश / खुराक",
    "Reg No.": "पंजीकरण सं.",
    "Date": "दिनांक",
    "Name": "नाम",
    "Patient Name :": "रोगी का नाम :",
    "Age / Gender": "आयु / लिंग",
    "Weight": "वजन",
    "Referred By": "द्वारा संदर्भित",
    "Referred By :": "द्वारा संदर्भित :",
  },
  mr: {
    "MEDICAL HISTORY": "वैद्यकीय इतिहास",
    "VITAL SIGNS": "महत्वाची लक्षणे",
    "COMPLAINTS / SYMPTOMS": "तक्रारी / लक्षणे",
    "SYMPTOMS": "लक्षणे",
    "FINDINGS": "निष्कर्ष",
    "OBSERVATIONS": "निरीक्षणे",
    "DIAGNOSIS": "निदान",
    "SUMMARY": "सारांश",
    "ADVICE": "सल्ला",
    "INSTRUCTIONS": "सूचना",
    "INVESTIGATIONS": "तपासण्या",
    "LAB TESTS": "प्रयोगशाळा चाचण्या",
    "NEXT VISIT": "पुढील भेट",
    "REVISIT / FOLLOW UP": "पुढील भेट",
    "MEDICINAL NOTE": "औषध टीप",
    "Medicine Note:": "औषध टीप:",
    "Drug name": "औषधाचे नाव",
    "Dosage": "मात्रा",
    "Duration": "कालावधी",
    "Timing": "वेळ",
    "Instructions / Dosage": "सूचना / मात्रा",
    "Reg No.": "नोंदणी क्र.",
    "Date": "दिनांक",
    "Name": "नाव",
    "Patient Name :": "रुग्णाचे नाव :",
    "Age / Gender": "वय / लिंग",
    "Weight": "वजन",
    "Referred By": "यांच्याद्वारे संदर्भित",
    "Referred By :": "यांच्याद्वारे संदर्भित :",
  },
  gu: {
    "MEDICAL HISTORY": "તબીબી ઇતિહાસ",
    "VITAL SIGNS": "મહત્વપૂર્ણ સંકેતો",
    "COMPLAINTS / SYMPTOMS": "ફરિયાદો / લક્ષણો",
    "SYMPTOMS": "લક્ષણો",
    "FINDINGS": "તારણો",
    "OBSERVATIONS": "અવલોકન",
    "DIAGNOSIS": "નિદાન",
    "SUMMARY": "સારાંશ",
    "ADVICE": "સલાહ",
    "INSTRUCTIONS": "સૂચનાઓ",
    "INVESTIGATIONS": "તપાસ",
    "LAB TESTS": "લેબ ટેસ્ટ",
    "NEXT VISIT": "આગામી મુલાકાત",
    "REVISIT / FOLLOW UP": "આગામી મુલાકાત",
    "MEDICINAL NOTE": "દવા નોંધ",
    "Medicine Note:": "દવા નોંધ:",
    "Drug name": "દવાનું નામ",
    "Dosage": "માત્રા",
    "Duration": "સમયગાળો",
    "Timing": "સમય",
    "Instructions / Dosage": "સૂચનાઓ / માત્રા",
    "Reg No.": "નોંધણી નં.",
    "Date": "તારીખ",
    "Name": "નામ",
    "Patient Name :": "દર્દીનું નામ :",
    "Age / Gender": "ઉંમર / લિંગ",
    "Weight": "વજન",
    "Referred By": "દ્વારા સંદર્ભિત",
    "Referred By :": "દ્વારા સંદર્ભિત :",
  },
  kn: {
    "MEDICAL HISTORY": "ವೈದ್ಯಕೀಯ ಇತಿಹಾಸ",
    "VITAL SIGNS": "ಪ್ರಮುಖ ಲಕ್ಷಣಗಳು",
    "COMPLAINTS / SYMPTOMS": "ದೂರುಗಳು / ಲಕ್ಷಣಗಳು",
    "SYMPTOMS": "ಲಕ್ಷಣಗಳು",
    "FINDINGS": "ತಪಾಸಣೆ ವಿವರ",
    "OBSERVATIONS": "ವೀಕ್ಷಣೆಗಳು",
    "DIAGNOSIS": "ರೋಗನಿರ್ಣಯ",
    "SUMMARY": "ಸಾರಾಂಶ",
    "ADVICE": "ಸಲಹೆ",
    "INSTRUCTIONS": "ಸೂಚನೆಗಳು",
    "INVESTIGATIONS": "ಪರೀಕ್ಷೆಗಳು",
    "LAB TESTS": "ಲ್ಯಾಬ್ ಪರೀಕ್ಷೆಗಳು",
    "NEXT VISIT": "ಮುಂದಿನ ಭೇಟಿ",
    "REVISIT / FOLLOW UP": "ಮುಂದಿನ ಭೇಟಿ",
    "MEDICINAL NOTE": "ಔಷಧ ಟಿಪ್ಪಣಿ",
    "Medicine Note:": "ಔಷಧ ಟಿಪ್ಪಣಿ:",
    "Drug name": "ಔಷಧದ ಹೆಸರು",
    "Dosage": "ಪ್ರಮಾಣ",
    "Duration": "ಅವಧಿ",
    "Timing": "ಸಮಯ",
    "Instructions / Dosage": "ಸೂಚನೆಗಳು / ಪ್ರಮಾಣ",
    "Reg No.": "ನೋಂದಣಿ ಸಂಖ್ಯೆ",
    "Date": "ದಿನಾಂಕ",
    "Name": "ಹೆಸರು",
    "Patient Name :": "ರೋಗಿಯ ಹೆಸರು :",
    "Age / Gender": "ವಯಸ್ಸು / ಲಿಂಗ",
    "Weight": "ತೂಕ",
    "Referred By": "ಶಿಫಾರಸು ಮಾಡಿದವರು",
    "Referred By :": "ಶಿಫಾರಸು ಮಾಡಿದವರು :",
  },
  ta: {
    "MEDICAL HISTORY": "மருத்துவ வரலாறு",
    "VITAL SIGNS": "முக்கிய அறிகுறிகள்",
    "COMPLAINTS / SYMPTOMS": "புகார்கள் / அறிகுறிகள்",
    "SYMPTOMS": "அறிகுறிகள்",
    "FINDINGS": "கண்டறிதல்கள்",
    "OBSERVATIONS": "கவனிப்புகள்",
    "DIAGNOSIS": "நோய் கண்டறிதல்",
    "SUMMARY": "சுருக்கம்",
    "ADVICE": "ஆலோசனை",
    "INSTRUCTIONS": "அறிவுறுத்தல்கள்",
    "INVESTIGATIONS": "பரிசோதனைகள்",
    "LAB TESTS": "ஆய்வக சோதனைகள்",
    "NEXT VISIT": "அடுத்த சந்திப்பு",
    "REVISIT / FOLLOW UP": "அடுத்த சந்திப்பு",
    "MEDICINAL NOTE": "மருந்து குறிப்பு",
    "Medicine Note:": "மருந்து குறிப்பு:",
    "Drug name": "மருந்தின் பெயர்",
    "Dosage": "அளவு",
    "Duration": "கால அளவு",
    "Timing": "நேரம்",
    "Instructions / Dosage": "அறிவுறுத்தல்கள் / அளவு",
    "Reg No.": "பதிவு எண்",
    "Date": "தேதி",
    "Name": "பெயர்",
    "Patient Name :": "நோயாளி பெயர் :",
    "Age / Gender": "வயது / பாலினம்",
    "Weight": "எடை",
    "Referred By": "பரிந்துரைத்தவர்",
    "Referred By :": "பரிந்துரைத்தவர் :",
  },
  te: {
    "MEDICAL HISTORY": "వైద్య చరిత్ర",
    "VITAL SIGNS": "ముఖ్య సంకేతాలు",
    "COMPLAINTS / SYMPTOMS": "ఫిర్యాదులు / లక్షణాలు",
    "SYMPTOMS": "లక్షణాలు",
    "FINDINGS": "ఫలితాలు",
    "OBSERVATIONS": "పరిశీలనలు",
    "DIAGNOSIS": "వ్యాధి నిర్ధారణ",
    "SUMMARY": "సారాంశం",
    "ADVICE": "సలహా",
    "INSTRUCTIONS": "సూచనలు",
    "INVESTIGATIONS": "పరీక్షలు",
    "LAB TESTS": "ల్యాబ్ పరీక్షలు",
    "NEXT VISIT": "తదుపరి సందర్శన",
    "REVISIT / FOLLOW UP": "తదుపరి సందర్శన",
    "MEDICINAL NOTE": "మందుల గమనిక",
    "Medicine Note:": "మందుల గమనిక:",
    "Drug name": "మందు పేరు",
    "Dosage": "మోతాదు",
    "Duration": "వ్యవధి",
    "Timing": "సమయం",
    "Instructions / Dosage": "సూచనలు / మోతాదు",
    "Reg No.": "రిజిస్ట్రేషన్ సంఖ్య",
    "Date": "తేదీ",
    "Name": "పేరు",
    "Patient Name :": "రోగి పేరు :",
    "Age / Gender": "వయస్సు / లింగం",
    "Weight": "బరువు",
    "Referred By": "సూచించిన వారు",
    "Referred By :": "సూచించిన వారు :",
  },
  ml: {
    "MEDICAL HISTORY": "ചികിത്സാ ചരിത്രം",
    "VITAL SIGNS": "പ്രധാന ലക്ഷണങ്ങൾ",
    "COMPLAINTS / SYMPTOMS": "പരാതികൾ / ലക്ഷണങ്ങൾ",
    "SYMPTOMS": "ലക്ഷണങ്ങൾ",
    "FINDINGS": "കണ്ടെത്തലുകൾ",
    "OBSERVATIONS": "നിരീക്ഷണങ്ങൾ",
    "DIAGNOSIS": "രോഗനിർണയം",
    "SUMMARY": "സംഗ്രഹം",
    "ADVICE": "ഉപദേശം",
    "INSTRUCTIONS": "നിർദ്ദേശങ്ങൾ",
    "INVESTIGATIONS": "പരിശോധനകൾ",
    "LAB TESTS": "ലാബ് പരിശോധനകൾ",
    "NEXT VISIT": "അടുത്ത സന്ദർശനം",
    "REVISIT / FOLLOW UP": "അടുത്ത സന്ദർശനം",
    "MEDICINAL NOTE": "മരുന്ന് കുറിപ്പ്",
    "Medicine Note:": "മരുന്ന് കുറിപ്പ്:",
    "Drug name": "മരുന്നിന്റെ പേര്",
    "Dosage": "അളവ്",
    "Duration": "കാലയളവ്",
    "Timing": "സമയം",
    "Instructions / Dosage": "നിർദ്ദേശങ്ങൾ / അളവ്",
    "Reg No.": "രജിസ്ട്രേഷൻ നമ്പർ",
    "Date": "തീയതി",
    "Name": "പേര്",
    "Patient Name :": "രോഗിയുടെ പേര് :",
    "Age / Gender": "പ്രായം / ലിംഗം",
    "Weight": "ഭാരം",
    "Referred By": "റഫർ ചെയ്തത്",
    "Referred By :": "റഫർ ചെയ്തത് :",
  },
  bn: {
    "MEDICAL HISTORY": "চিকিৎসার ইতিহাস",
    "VITAL SIGNS": "শারীরিক লক্ষণ",
    "COMPLAINTS / SYMPTOMS": "সমস্যা / লক্ষণ",
    "SYMPTOMS": "লক্ষণ",
    "FINDINGS": "প্রাপ্ত তথ্য",
    "OBSERVATIONS": "পর্যবেক্ষণ",
    "DIAGNOSIS": "রোগ নির্ণয়",
    "SUMMARY": "সারসংক্ষেপ",
    "ADVICE": "পরামর্শ",
    "INSTRUCTIONS": "নির্দেশনা",
    "INVESTIGATIONS": "পরীক্ষা-নিরীক্ষা",
    "LAB TESTS": "ল্যাব টেস্ট",
    "NEXT VISIT": "পরবর্তী সাক্ষাৎ",
    "REVISIT / FOLLOW UP": "পরবর্তী সাক্ষাৎ",
    "MEDICINAL NOTE": "ওষুধের নোট",
    "Medicine Note:": "ওষুধের নোট:",
    "Drug name": "ওষুধের নাম",
    "Dosage": "মাত্রা",
    "Duration": "সময়কাল",
    "Timing": "সময়",
    "Instructions / Dosage": "নির্দেশনা / মাত্রা",
    "Reg No.": "নিবন্ধন নং",
    "Date": "তারিখ",
    "Name": "নাম",
    "Patient Name :": "রোগীর নাম :",
    "Age / Gender": "বয়স / লিঙ্গ",
    "Weight": "ওজন",
    "Referred By": "রেফার করেছেন",
    "Referred By :": "রেফার করেছেন :",
  },
  pa: {
    "MEDICAL HISTORY": "ਡਾਕਟਰੀ ਇਤਿਹਾਸ",
    "VITAL SIGNS": "ਜ਼ਰੂਰੀ ਸੰਕੇਤ",
    "COMPLAINTS / SYMPTOMS": "ਸ਼ਿਕਾਇਤਾਂ / ਲੱਛਣ",
    "SYMPTOMS": "ਲੱਛਣ",
    "FINDINGS": "ਨਤੀਜੇ",
    "OBSERVATIONS": "ਨਿਰੀਖਣ",
    "DIAGNOSIS": "ਨਿਦਾਨ",
    "SUMMARY": "ਸੰਖੇਪ",
    "ADVICE": "ਸਲਾਹ",
    "INSTRUCTIONS": "ਹਿਦਾਇਤਾਂ",
    "INVESTIGATIONS": "ਜਾਂਚ",
    "LAB TESTS": "ਲੈਬ ਟੈਸਟ",
    "NEXT VISIT": "ਅਗਲੀ ਮੁਲਾਕਾਤ",
    "REVISIT / FOLLOW UP": "ਅਗਲੀ ਮੁਲਾਕਾਤ",
    "MEDICINAL NOTE": "ਦਵਾਈ ਨੋਟ",
    "Medicine Note:": "ਦਵਾਈ ਨੋਟ:",
    "Drug name": "ਦਵਾਈ ਦਾ ਨਾਮ",
    "Dosage": "ਖੁਰਾਕ",
    "Duration": "ਮਿਆਦ",
    "Timing": "ਸਮਾਂ",
    "Instructions / Dosage": "ਹਿਦਾਇਤਾਂ / ਖੁਰਾਕ",
    "Reg No.": "ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰ.",
    "Date": "ਮਿਤੀ",
    "Name": "ਨਾਮ",
    "Patient Name :": "ਮਰੀਜ਼ ਦਾ ਨਾਮ :",
    "Age / Gender": "ਉਮਰ / ਲਿੰਗ",
    "Weight": "ਵਜ਼ਨ",
    "Referred By": "ਵੱਲੋਂ ਭੇਜਿਆ",
    "Referred By :": "ਵੱਲੋਂ ਭੇਜਿਆ :",
  },
  ur: {
    "MEDICAL HISTORY": "طبی تاریخ",
    "VITAL SIGNS": "اہم علامات",
    "COMPLAINTS / SYMPTOMS": "شکایات / علامات",
    "SYMPTOMS": "علامات",
    "FINDINGS": "معائنہ کے نتائج",
    "OBSERVATIONS": "مشاہدات",
    "DIAGNOSIS": "تشخیص",
    "SUMMARY": "خلاصہ",
    "ADVICE": "مشورہ",
    "INSTRUCTIONS": "ہدایات",
    "INVESTIGATIONS": "ٹیسٹ اور معائنے",
    "LAB TESTS": "لیب ٹیسٹ",
    "NEXT VISIT": "اگلی ملاقات",
    "REVISIT / FOLLOW UP": "اگلی ملاقات",
    "MEDICINAL NOTE": "دوا کا نوٹ",
    "Medicine Note:": "دوا کا نوٹ:",
    "Drug name": "دوا کا نام",
    "Dosage": "خوراک",
    "Duration": "مدت",
    "Timing": "وقت",
    "Instructions / Dosage": "ہدایات / خوراک",
    "Reg No.": "رجسٹریشن نمبر",
    "Date": "تاریخ",
    "Name": "نام",
    "Patient Name :": "مریض کا نام :",
    "Age / Gender": "عمر / جنس",
    "Weight": "وزن",
    "Referred By": "کی طرف سے رجوع کیا گیا",
    "Referred By :": "کی طرف से رجوع کیا گیا :",
  },
};

export const getRxHeader = (key, defaultText, _lang = "en") => {
  // Requirement: No header name or section/column heading should be translated.
  // All headers and titles remain in English.
  return defaultText || key;
};

const hasValidData = (data) => {
  if (!data) return false;
  if (Array.isArray(data)) {
    return data.some((item) => {
      if (item === null || item === undefined) return false;
      if (typeof item === "object") {
        return Object.values(item).some(
          (v) => v !== undefined && v !== null && String(v).trim() !== ""
        );
      }
      return String(item).trim() !== "";
    });
  }
  return Boolean(String(data).trim());
};

const formatMedicalHistoryList = (rawInput, language = "en") => {
  if (!rawInput) return "";

  const results = [];

  const extractFromObject = (obj, defaultCategory = "") => {
    if (!obj || typeof obj !== "object") return;
    const collectionKeys = [
      "medical_problem",
      "medical_problems",
      "family_history",
      "risk_factor",
      "risk_factors",
      "lifestyle",
      "allergy",
      "allergies",
      "diseases",
      "past_history",
      "past_medical_history",
      "history",
      "items",
      "data",
      "custom",
      "custom_questions",
      "allSelectedQuestions",
    ];

    let found = false;
    for (const key of collectionKeys) {
      if (Array.isArray(obj[key]) && obj[key].length > 0) {
        found = true;
        obj[key].forEach((v) => processItem(v, key));
      } else if (typeof obj[key] === "string" && obj[key].trim()) {
        found = true;
        processItem(obj[key], key);
      }
    }

    if (!found) {
      const label = obj.label || obj.name || obj.medicalHistory || obj.title || obj.value || obj.text || "";
      const cat = obj.category_id || obj.category || defaultCategory || "";
      if (label && typeof label === "string" && !label.trim().startsWith("{")) {
        results.push(formatMedicalHistoryItemLabel(label.trim(), cat));
      }
    }
  };

  const processItem = (item, defaultCategory = "") => {
    if (!item) return;
    if (typeof item === "string") {
      const trimmed = item.trim();
      if (!trimmed) return;
      if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) {
            parsed.forEach((p) => processItem(p, defaultCategory));
          } else if (typeof parsed === "object") {
            extractFromObject(parsed, defaultCategory);
          }
          return;
        } catch (e) {}
      }
      if (trimmed.includes(",") && !trimmed.startsWith("{") && !trimmed.startsWith("[")) {
        trimmed.split(",").map((s) => s.trim()).filter(Boolean).forEach((s) => {
          if (!s.startsWith("{") && !s.startsWith("[")) {
            results.push(formatMedicalHistoryItemLabel(s, defaultCategory));
          }
        });
        return;
      }
      if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) {
        results.push(formatMedicalHistoryItemLabel(trimmed, defaultCategory));
      }
    } else if (Array.isArray(item)) {
      item.forEach((p) => processItem(p, defaultCategory));
    } else if (typeof item === "object") {
      extractFromObject(item, defaultCategory);
    }
  };

  processItem(rawInput);

  const categoryMap = new Map();
  results.forEach((text) => {
    const raw = String(text).trim();
    if (!raw || raw.startsWith("{") || raw.startsWith("[")) return;
    const colonMatch = raw.match(/^([^:]+):\s*(.*)$/);
    let categoryName = colonMatch ? colonMatch[1].trim() : "";
    let issueName = colonMatch ? colonMatch[2].trim() : "";

    if (!categoryName) {
      if (/^surgical\s*history/i.test(raw)) {
        categoryName = "Surgical History";
        issueName = raw.replace(/^surgical\s*history\s*/i, "").trim() || "Yes";
      } else if (/^procedure/i.test(raw)) {
        categoryName = "Procedure";
        issueName = raw.replace(/^procedure\s*/i, "").trim() || "Yes";
      } else {
        categoryName = "Medical Problem";
        issueName = cleanMedicalHistoryLabel(raw).trim();
      }
    }

    if (!issueName) return;

    // Strip category name repetitions and outer parentheses
    const catRegex = new RegExp(`^${categoryName}\\s*`, "i");
    if (catRegex.test(issueName)) {
      issueName = issueName.replace(catRegex, "").trim();
    }
    const parenMatch = issueName.match(/^\((.+)\)$/);
    if (parenMatch) {
      issueName = parenMatch[1].trim();
    }
    if (!issueName) issueName = raw;

    const categoryKey = categoryName.toLowerCase();
    const issueKey = issueName.toLowerCase();
    if (!categoryMap.has(categoryKey)) {
      categoryMap.set(categoryKey, {
        category: categoryName,
        issues: [],
        seenIssues: new Set(),
      });
    }
    const catGroup = categoryMap.get(categoryKey);
    if (!catGroup.seenIssues.has(issueKey)) {
      catGroup.seenIssues.add(issueKey);
      catGroup.issues.push(issueName);
    }
  });

  const getCategoryOrderRank = (name) => {
    const norm = String(name || "").toLowerCase().replace(/[\s_-]+/g, "");
    if (norm.startsWith("medicalproblem") || norm.startsWith("medicalhistory") || norm === "illness" || norm === "disease") return 1;
    if (norm.startsWith("surgicalhistory") || norm.startsWith("surgery")) return 2;
    if (norm.startsWith("familyhistory") || norm === "family") return 3;
    if (norm.startsWith("lifestyle") || norm.startsWith("life")) return 4;
    if (norm.startsWith("riskfactor") || norm === "risk") return 5;
    if (norm.startsWith("allerg") || norm.startsWith("allergicinformation")) return 6;
    if (norm.startsWith("procedure")) return 7;
    if (norm.startsWith("hospitalization")) return 8;
    if (norm.startsWith("othermedicalhistory") || norm.startsWith("otherhistory") || norm === "other") return 9;
    if (norm.startsWith("custom")) return 10;
    return 100;
  };

  const sortedGroups = Array.from(categoryMap.values()).sort(
    (a, b) => getCategoryOrderRank(a.category) - getCategoryOrderRank(b.category)
  );

  const formattedGroups = [];
  sortedGroups.forEach((group) => {
    if (group.issues.length > 0) {
      formattedGroups.push(`${group.category}: ${group.issues.join(", ")}`);
    }
  });

  const res = formattedGroups.join("; ");
  return res;
};

const formatInvestigation = (inv) => {
  if (!inv) return "-";
  if (typeof inv === "string") return inv;
  const name = inv.parameter || inv.name || inv.label || "-";

  // Current Result
  const currentParts = [inv.result, inv.unit]
    .filter((x) => x !== undefined && x !== null && String(x).trim() !== "")
    .map((x) => String(x).trim());
  const currentStr = currentParts.join(" ");

  const isDatePattern = (v) => /^\d{1,2}\s+[A-Za-z]{3}\s+\d{4}$/.test(String(v).trim()) || /^\d{4}-\d{2}-\d{2}$/.test(String(v).trim());

  // Past Result(s) with date - format: Date : Result, Date : Result...
  let pastItems = [];
  if (Array.isArray(inv.past_results) && inv.past_results.length > 0) {
    pastItems = inv.past_results
      .filter((pr) => pr && pr.value && String(pr.value).trim() !== "" && !isDatePattern(pr.value))
      .map((pr) => {
        const d = pr.date && String(pr.date).trim() ? String(pr.date).trim() : "";
        const u = inv.unit && !String(pr.value).includes(inv.unit) ? ` ${inv.unit}` : "";
        const val = `${String(pr.value).trim()}${u}`;
        return d ? `${d} : ${val}` : val;
      });
  }

  // If no past_results array or empty, check past_result_col_* keys
  if (pastItems.length === 0) {
    const pastKeys = Object.keys(inv).filter(
      (k) => k.startsWith("past_result_") && inv[k] && String(inv[k]).trim() !== "" && !isDatePattern(inv[k])
    );
    if (pastKeys.length > 0) {
      const u = inv.unit ? ` ${inv.unit}` : "";
      pastItems = pastKeys.map((k) => `${String(inv[k]).trim()}${u}`);
    }
  }

  // If still empty, check inv.past_result (if not a date string)
  if (pastItems.length === 0 && inv.past_result && String(inv.past_result).trim() !== "" && !isDatePattern(inv.past_result)) {
    const u = inv.unit && !String(inv.past_result).includes(inv.unit) ? ` ${inv.unit}` : "";
    const d = (inv.past_date || inv.date) && String(inv.past_date || inv.date).trim() ? String(inv.past_date || inv.date).trim() : "";
    const val = `${String(inv.past_result).trim()}${u}`;
    pastItems.push(d ? `${d} : ${val}` : val);
  }

  const pastStr = pastItems.join(", ");
  let finalRes = currentStr;
  if (pastStr) {
    finalRes = finalRes ? `${finalRes} (Past Results: ${pastStr})` : `(Past Results: ${pastStr})`;
  }

  return finalRes ? `${name} - ${finalRes}` : name;
};

const DIAGNOSTIC_TEST_TYPE_LABELS = {
  requested: "Tests Requested",
  "tests-requested": "Tests Requested",
  "tests requested": "Tests Requested",
  "next-visit": "Test for next visit",
  "test-for-next-visit": "Test for next visit",
  "test for next visit": "Test for next visit",
};

export const formatSingleDiagnosticTest = (t) => {
  if (!t) return "";
  if (typeof t === "string") return t.trim();
  const name = t.name || t.label || t.title || t.value || "";
  if (!name) return "";
  const rawType = t.test_type || t.testType || t.type || "";
  let typeLabel = "";
  if (rawType) {
    const lower = String(rawType).toLowerCase().trim();
    typeLabel = DIAGNOSTIC_TEST_TYPE_LABELS[lower] || rawType;
  }
  return typeLabel ? `${name} (${typeLabel})` : name;
};

export const formatDiagnosticTests = (tests) => {
  if (!tests) return "";
  if (Array.isArray(tests)) {
    return tests
      .filter(Boolean)
      .map(formatSingleDiagnosticTest)
      .filter(Boolean)
      .join(", ");
  }
  if (typeof tests === "object" && tests !== null) {
    return formatSingleDiagnosticTest(tests);
  }
  return String(tests).trim();
};

const formatText = (data, language = "en") => {
  if (!data) return "";
  let res = "";
  if (Array.isArray(data)) {
    res = data
      .filter(Boolean)
      .map((item) => {
        if (typeof item === "object" && item !== null) {
          return (
            item.translated ||
            item.name ||
            item.label ||
            item.value ||
            item.title ||
            item.text ||
            item.instruction ||
            item.advice ||
            ""
          );
        }
        return String(item).trim();
      })
      .filter(Boolean)
      .map((str) => (language && language !== "en" ? translateClinicalText(str, language) : str))
      .filter(Boolean)
      .join(", ");
    return res;
  } else {
    res = String(data)
      .trim()
      .replace(/\s*;\s*$/, "");
  }
  if (language && language !== "en" && res) {
    return translateClinicalText(res, language);
  }
  return res;
};

const formatDuration = (rawNum, rawDur, language = "en") => {
  return formatDurationWithLanguage(rawNum, rawDur, language);
};

export const renderInstructionColumnContent = (med, language = "en") => {
  const instruction = getMedicineInstruction(med, language);
  const note = getMedicineNotes(med, language);
  const route = getMedicineRoute(med, language);

  const hasInstruction = instruction && instruction !== "—" && instruction.trim() !== "";
  const hasNote = note && note !== "—" && note.trim() !== "";
  const hasRoute = route && route !== "—" && route.trim() !== "";

  if (!hasInstruction && !hasNote && !hasRoute) {
    return <span style={{ color: "#9CA3AF" }}>—</span>;
  }

  const noteLabel = getNoteLabel(language);
  const routeLabel = getRouteLabel(language);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "3px", textAlign: "left" }}>
      {/* 1. Instruction */}
      {hasInstruction && (
        <div style={{ fontWeight: 500, color: "#111827", lineHeight: 1.35 }}>
          {instruction}
        </div>
      )}

      {/* 2. Internal Notes / Notes (below instruction) */}
      {hasNote && (
        <div
          style={{
            fontSize: "0.9em",
            color: "#475569",
            lineHeight: 1.3,
            display: "flex",
            alignItems: "baseline",
            gap: "4px",
          }}
        >
          <span style={{ fontWeight: 600, color: "#334155", flexShrink: 0 }}>
            {noteLabel}:
          </span>
          <span>{note}</span>
        </div>
      )}

      {/* 3. Route of administration (below note, normal color and cleanly aligned) */}
      {hasRoute && (
        <div
          style={{
            fontSize: "0.9em",
            color: "#475569",
            lineHeight: 1.3,
            display: "flex",
            alignItems: "baseline",
            gap: "4px",
          }}
        >
          <span style={{ fontWeight: 600, color: "#334155", flexShrink: 0 }}>
            {routeLabel}:
          </span>
          <span>{route}</span>
        </div>
      )}
    </div>
  );
};

function PrescriptionPreview({
  patient,
  appointment_number,
  doctor,
  vitalSigns: propVitalSigns,
  calculatorConfigs = null,
  vitalSettingRows = null,
  diagnosis: propDiagnosis,
  summary: propSummary,
  prescription: propPrescription,
  clinicDetails,
  format,
  revisit: propRevisit,
  tests: propTests,
  instruction: propInstruction,
  advice: propAdvice,
  customLayout,
  topMargin = 0,
  bottomMargin = 0,
  leftMargin = 1,
  rightMargin = 1,
  symptoms: propSymptoms,
  observations: propObservations,
  findings: propFindings,
  date,
  pageSize,
  fontSize,
  headerImage,
  footerImage,
  showBackground,
  backgroundGraphics,
  signature = null,
  followupNote: propFollowupNote,
  isPrint = false,
  medicinalNote,
  investigations: propInvestigations = [],
  medicalHistory: propMedicalHistory = [],
  headerHeight = 0,
  useHeaderHeight = false,
  footerHeight = 0,
  useFooterHeight = false,
  watermarkIntensity = 50,
  useCustomWatermark = true,
  isVaccination = false,
  secondDoctor = null,
  doctorsList = null,
  reasonForVisit = "",
  nextVaccine = "",
  dueDate = "",
  nextVisit = "",
  language = "en",
  translatedRx = null,
  translated_prescription = null,
  settings = null,
  showHeaderDetails = true,
  showFooterDetails = true,
  clinicNote: propClinicNote = "",
  footer_note: propFooterNote = "",
  barcodeDataUrl: propBarcodeDataUrl = "",
  emrSettings: propEmrSettings = null,
}) {
  const isNonEn = Boolean(language && language !== "en");
  const docId = doctor?._id || doctor?.id || "default";

  const effShowHeaderDetails = (showHeaderDetails !== undefined && showHeaderDetails !== null)
    ? Boolean(showHeaderDetails)
    : (settings?.showHeaderDetails !== undefined && settings?.showHeaderDetails !== null)
    ? Boolean(settings?.showHeaderDetails)
    : (settings?.show_header_details !== undefined && settings?.show_header_details !== null)
    ? Boolean(settings?.show_header_details)
    : true;

  const effShowFooterDetails = (showFooterDetails !== undefined && showFooterDetails !== null)
    ? Boolean(showFooterDetails)
    : (settings?.showFooterDetails !== undefined && settings?.showFooterDetails !== null)
    ? Boolean(settings?.showFooterDetails)
    : (settings?.show_footer_details !== undefined && settings?.show_footer_details !== null)
    ? Boolean(settings?.show_footer_details)
    : true;

  const effectiveEmrSettings = propEmrSettings || settings?.emrSettings || (() => {
    try {
      const saved = localStorage.getItem(`emr_settings_${docId}`) ||
                    localStorage.getItem('emr_settings_default') ||
                    localStorage.getItem('emr_settings');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return null;
  })();

  const isSectionEnabled = (sectionKey, aliasKey = null) => {
    if (!effectiveEmrSettings) return true;
    const sec = effectiveEmrSettings[sectionKey] ?? (aliasKey ? effectiveEmrSettings[aliasKey] : undefined);
    if (sec && typeof sec.show === 'boolean') {
      return sec.show;
    }
    return true;
  };

  const effectiveCalculatorConfigs = calculatorConfigs || (() => {
    try {
      const saved = localStorage.getItem(`emr_vital_calculator_configs_${docId}`) ||
                    localStorage.getItem(`calculator_configs_${docId}`) ||
                    localStorage.getItem("emr_vital_calculator_configs") ||
                    localStorage.getItem("calculator_configs_default") ||
                    localStorage.getItem("calculator_configs");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      { id: "bmi", visible: true },
      { id: "bsa", visible: true },
      { id: "edo", visible: true },
      { id: "lmp", visible: true },
      { id: "waist_hip", visible: false },
      { id: "quicki", visible: false },
      { id: "child", visible: false },
      { id: "meld", visible: false },
      { id: "egfr", visible: false },
    ];
  })();

  const effectiveVitalSettingRows = vitalSettingRows || (() => {
    try {
      const saved = localStorage.getItem(`vital_settings_config_${docId}`) ||
                    localStorage.getItem("vital_settings_config_default") ||
                    localStorage.getItem("vital_settings_config");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return null;
  })();

  const isCalcVisible = (calcId) => isVitalCalculatorEnabled(effectiveCalculatorConfigs, calcId);
  const isVitalVisible = (fieldId) => isVitalFieldVisible(effectiveVitalSettingRows, fieldId);
  const isLmpVisible = () => {
    if (typeof window !== "undefined") {
      const savedLmp = localStorage.getItem("vital_settings_lmp");
      if (savedLmp === "false") return false;
      if (savedLmp === "true") return true;
    }
    return (
      isVitalVisible("lmp") ||
      isCalcVisible("lmp") ||
      isCalcVisible("edo") ||
      isCalcVisible("lmp_edo")
    );
  };
  const isEdoVisible = () => isLmpVisible();
  const isWaistHipEnabled = () => {
    if (!isCalcVisible("waist_hip")) return false;
    if (!isVitalVisible("waist_hip")) return false;
    if (!isVitalVisible("waist") || !isVitalVisible("hip")) return false;
    return true;
  };

  // activeRx is used only by medicine-cell renderers that need to pick
  // translated instructions for a specific medicine object.
  // Section content (symptoms, diagnosis, findings, etc.) is already
  // pre-resolved by PrescriptionViewStep and passed as direct props.
  const activeRx =
    translatedRx?.translated_prescription ||
    translatedRx?.translated_data ||
    translated_prescription ||
    (typeof translatedRx === "object" && translatedRx !== null ? translatedRx : null);

  // Trust props that PrescriptionViewStep already resolved; activeRx is the
  // raw API response and may be missing some keys — so we only fall back to it
  // when the prop itself is empty.
  const _resolveSection = (propVal, rxKey1, rxKey2) => {
    let resolved = propVal;
    if (!(propVal && (typeof propVal === 'string' ? propVal.trim() : propVal.length > 0))) {
      if (isNonEn && activeRx) {
        const v = rxKey1 ? activeRx[rxKey1] : undefined;
        const v2 = rxKey2 ? activeRx[rxKey2] : undefined;
        resolved = v || v2 || propVal;
      }
    }
    return resolved;
  };

  const diagnosis = isSectionEnabled('diagnosis')
    ? _resolveSection(propDiagnosis, 'diagnosis', 'diagnosis_data')
    : [];
  const summary = isSectionEnabled('summary')
    ? _resolveSection(propSummary, 'summary', null)
    : "";
  const prescription = isSectionEnabled('medicines', 'prescription')
    ? _resolveSection(propPrescription, 'prescription', 'medicines')
    : [];
  const instruction = isSectionEnabled('instructions', 'instruction')
    ? _resolveSection(propInstruction, 'instruction', 'instructions')
    : [];
  const advice = isSectionEnabled('advice')
    ? (propAdvice || [])
    : [];
  const symptoms = isSectionEnabled('symptoms', 'complaints')
    ? _resolveSection(propSymptoms, 'symptoms', 'complaints')
    : [];
  const findings = isSectionEnabled('findings')
    ? _resolveSection(propFindings, 'findings', null)
    : [];
  const observations = isSectionEnabled('findings', 'observations')
    ? _resolveSection(propObservations, 'observations', null)
    : [];
  const medicalHistory = isSectionEnabled('medical_history', 'medicalHistory')
    ? _resolveSection(propMedicalHistory, 'medical_history', 'medicalHistory')
    : [];
  const investigations = isSectionEnabled('investigations')
    ? (Array.isArray(propInvestigations) ? propInvestigations : [])
    : [];
  const tests = isSectionEnabled('diagnostics', 'tests')
    ? (propTests || [])
    : [];
  const vitalSigns = isSectionEnabled('vitals', 'vitalSigns')
    ? propVitalSigns
    : null;
  const revisit = isSectionEnabled('next_follow_up', 'follow_up')
    ? (propRevisit || "")
    : "";
  const followupNote = isSectionEnabled('next_follow_up', 'followup_note')
    ? (propFollowupNote || "")
    : "";

  const rawMedicinalNote = isSectionEnabled('medicines', 'prescription')
    ? ((typeof medicinalNote === 'object' && medicinalNote !== null ? medicinalNote.note : medicinalNote) ||
       propPrescription?.medicinal_note ||
       propPrescription?.medicinalNote ||
       propPrescription?.medical_note ||
       propPrescription?.internal_notes ||
       propPrescription?.notes ||
       propPrescription?.medicine_json?.notes ||
       "")
    : "";
  const resolvedMedicinalNote = _resolveSection(rawMedicinalNote, 'medicinal_note', 'medical_note');
  const displayMedicinalNote = typeof resolvedMedicinalNote === 'string'
    ? resolvedMedicinalNote.trim()
    : (resolvedMedicinalNote?.note ? String(resolvedMedicinalNote.note).trim() : "");

  const isModern = format === "modern";
  const headerBg = isModern ? "#134E4A" : "#0F172A";
  const accentColor = isModern ? "#10B981" : "#E11D48";

  const capitalizeFirstLetter = (str) => {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const formatDateWithDay = (dateString, currentDate = new Date(), lang = "en") => {
    if (!dateString) return "";

    let revisitDate;

    if (dateString.includes("/")) {
      const parts = dateString.split("/");
      if (parts[2] && parts[2].length === 4) {
        revisitDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
      } else {
        revisitDate = new Date(dateString);
      }
    } else {
      revisitDate = new Date(dateString);
    }

    if (isNaN(revisitDate.getTime())) {
      const cleaned = dateString.replace(/(?:\s+at)?\s+\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]m)?(?=[,\s\)]|$)/gi, "").replace(/\s{2,}/g, " ").trim();
      return lang && lang !== "en" ? translateFollowupText(cleaned, lang) : cleaned;
    }

    const days = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const dayName = days[revisitDate.getDay()];

    const months = [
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
    const formattedDate = `${revisitDate.getDate().toString().padStart(2, "0")} ${months[revisitDate.getMonth()]} ${revisitDate.getFullYear()}`;

    const timeDiff = revisitDate.getTime() - currentDate.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    let result = "";
    if (daysDiff > 0) {
      result = `After ${daysDiff} day${daysDiff !== 1 ? "s" : ""} - ${formattedDate} (${dayName})`;
    } else if (daysDiff === 0) {
      result = `Today - ${formattedDate} (${dayName})`;
    } else {
      result = `${formattedDate} (${dayName})`;
    }

    if (lang && lang !== "en") {
      return translateFollowupText(result, lang);
    }
    return result;
  };

  let headingFont = (!isPrint && pageSize == "A5") ? `${fontSize - 6}px ` : `${fontSize}px `;
  let paraFont = (!isPrint && pageSize == "A5") ? `${fontSize - 4}px ` : `${fontSize}px `;
  let tableFont = (!isPrint && pageSize == "A5") ? `${fontSize - 6}px ` : `${fontSize}px `;
  let margins =
    (!isPrint && pageSize == "A5")
      ? `${fontSize > 14 ? 12 : fontSize - 4}px`
      : `${fontSize < 14 ? fontSize - 4 : 15}px`;
  let vitals = Object.keys(vitalSigns || {})?.map((key) => {
    if (
      key == "weight" ||
      key?.includes("bp") ||
      key?.includes("by") ||
      key?.includes("height") ||
      key?.includes("age") ||
      vitalSigns[key] === "" ||
      vitalSigns[key] === null ||
      vitalSigns[key] === undefined
    ) {
      return null;
    }

    if (key === "spo2") {
      if (!isVitalVisible("spo2")) return null;
      return `SpO2 : ${vitalSigns[key]}%`;
    }
    const tempMethodLabels = {
      oral: "Oral (Mouth)",
      axillary: "Axillary (Armpit)",
      tympanic: "Tympanic (Ear)",
      temporal: "Temporal (Forehead)",
      rectal: "Rectal",
    };

    if (key === "temperature") {
      if (!isVitalVisible("temperature") && !isVitalVisible("temperature_method")) return null;
      const tUnit = vitalSigns?.temperature_unit || "°F";
      const methodKey = vitalSigns?.temperature_method ? String(vitalSigns.temperature_method).toLowerCase() : "";
      const methodLabel = tempMethodLabels[methodKey] || vitalSigns?.temperature_method || "";
      return `Temperature : ${vitalSigns[key]}${tUnit}${methodLabel ? ` (${methodLabel})` : ""}`;
    }
    if (key === "temperature_method") {
      if ((!isVitalVisible("temperature_method") && !isVitalVisible("temperature")) || !vitalSigns?.temperature_method) return null;
      if (vitalSigns?.temperature) return null; // already formatted in Temperature
      const methodKey = String(vitalSigns[key] || "").toLowerCase();
      const methodLabel = tempMethodLabels[methodKey] || vitalSigns[key];
      return `Temperature Method : ${methodLabel}`;
    }
    if (key === "pulse") {
      if (!isVitalVisible("pulse")) return null;
      return `Pulse : ${vitalSigns[key]} bpm`;
    }
    if (key === "respiratory_rate") {
      if (!isVitalVisible("respiratory_rate") && !isVitalVisible("rr")) return null;
      return `Respiratory Rate : ${vitalSigns[key]} breaths/min`;
    }
    if (key === "glucose_level") {
      if (!isVitalVisible("glucose_level")) return null;
      return `Blood Glucose : ${vitalSigns[key]} mg/dL`;
    }
    if (key === "menstrual") {
      if (!isVitalVisible("menstrual")) return null;
      return `Menstrual Cycle : ${vitalSigns[key]} days`;
    }
    if (key === "blood_group") {
      if (!isVitalVisible("blood_group")) return null;
      return `Blood Group : ${vitalSigns[key]?.toUpperCase()}`;
    }
    if (key === "bsa") {
      if (!isCalcVisible("bsa")) return null;
      return `BSA : ${vitalSigns[key]} m²`;
    }
    if (key === "quicki") {
      if (!isCalcVisible("quicki")) return null;
      return `QUICKI : ${vitalSigns[key]}`;
    }
    if (key === "child" || key === "child_pugh") {
      if (!isCalcVisible("child") && !isCalcVisible("child_pugh")) return null;
      return `Child-Pugh : ${vitalSigns[key]}`;
    }
    if (key === "meld") {
      if (!isCalcVisible("meld")) return null;
      return `MELD : ${vitalSigns[key]}`;
    }
    if (key === "egfr") {
      if (!isCalcVisible("egfr")) return null;
      return `eGFR : ${vitalSigns[key]} mL/min/1.73m²`;
    }
    if (key === "waist_hip") {
      if (!isWaistHipEnabled() || !vitalSigns?.waist || !vitalSigns?.hip || !vitalSigns?.waist_hip) return null;
      return `Waist-to-Hip Ratio : ${vitalSigns[key]}`;
    }
    if (key === "hip") {
      if (!isVitalVisible("hip")) return null;
      return `Hip : ${vitalSigns[key]} cm`;
    }
    if (key === "waist") {
      if (!isVitalVisible("waist")) return null;
      return `Waist : ${vitalSigns[key]} cm`;
    }
    if (key === "lmp") {
      if (!isLmpVisible()) return null;
      const lmpVal = typeof vitalSigns.lmp === 'object' && vitalSigns.lmp?.value ? vitalSigns.lmp.value : vitalSigns.lmp;
      if (!lmpVal || lmpVal === 'Invalid Date') return null;
      const parsed = dayjs(lmpVal);
      if (!parsed.isValid() || parsed.isAfter(dayjs().endOf('day'))) return null;
      return `LMP : ${parsed.format('DD/MM/YYYY')}`;
    }
    if (key === "edo") {
      if (!isEdoVisible()) return null;
      const lmpVal = typeof vitalSigns?.lmp === 'object' && vitalSigns?.lmp?.value ? vitalSigns.lmp.value : vitalSigns?.lmp;
      if (!lmpVal || lmpVal === 'Invalid Date' || !dayjs(lmpVal).isValid()) return null;
      const edoVal = typeof vitalSigns.edo === 'object' && vitalSigns.edo?.value ? vitalSigns.edo.value : vitalSigns.edo;
      const formatted = edoVal && dayjs(edoVal).isValid() ? dayjs(edoVal).format('DD/MM/YYYY') : edoVal;
      const diff = calculateLmpEdoDiff(lmpVal, edoVal);
      return `EDO : ${formatted}${diff ? ` ${diff}` : ''}`;
    }

    if (!isVitalVisible(key)) return null;
    return `${key?.split("_")?.join(" ")} : ${vitalSigns[key]}`;
  });

  if (isVitalVisible("weight") && (vitalSigns?.weight || patient?.weight)) {
    const w = vitalSigns?.weight || patient?.weight;
    const wUnit = vitalSigns?.weight_unit || "kg";
    vitals.unshift(`Weight : ${w} ${wUnit}`);
  }
  const isValidBpNum = (val, min, max) => {
    if (val === undefined || val === null || val === "") return false;
    const num = parseFloat(val);
    return !isNaN(num) && num >= min && num <= max;
  };
  const hasLowBp = isValidBpNum(vitalSigns?.low_bp, 40, 200);
  const hasHighBp = isValidBpNum(vitalSigns?.high_bp, 40, 300);
  if (isVitalVisible("bp") && hasLowBp && hasHighBp && parseFloat(vitalSigns.high_bp) > parseFloat(vitalSigns.low_bp)) {
    const bpPos = vitalSigns?.bp_position
      ? ` (${vitalSigns.bp_position.charAt(0).toUpperCase() + vitalSigns.bp_position.slice(1)})`
      : "";
    vitals.push(
      `Blood Pressure : ${vitalSigns?.high_bp}/${vitalSigns?.low_bp} mm/Hg${bpPos}`,
    );
  }
  if (isVitalVisible("height") && vitalSigns?.height) {
    vitals.push(`Height : ${vitalSigns?.height} ${vitalSigns?.height_unit || "cm"}`);
  }

  const currentWeight = vitalSigns?.weight || patient?.weight;
  const currentHeight = vitalSigns?.height;
  const heightUnit = vitalSigns?.height_unit || "cm";

  if (currentWeight && currentHeight) {
    if (isCalcVisible("bmi")) {
      const bmiValue = calculateBMI(currentWeight, currentHeight, heightUnit);
      if (bmiValue && !vitalSigns?.bmi) {
        const classification = getBMIClassification(bmiValue);
        vitals.push(`BMI : ${bmiValue} kg/m² (${classification})`);
      }
    }
    if (isCalcVisible("bsa") && !vitalSigns?.bsa) {
      const bsaValue = calculateBSA(currentWeight, currentHeight, heightUnit);
      if (bsaValue) {
        vitals.push(`BSA : ${bsaValue} m²`);
      }
    }
  }

  vitals = vitals?.filter((vital) => vital);

  const watermarkStyle = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    fontSize: "5rem",
    whiteSpace: "nowrap",
    pointerEvents: "none",
    zIndex: 2,
    opacity: 0.2,
  };
  const contentStyle = {
    position: "relative",
    zIndex: 1,
  };
  const blackLineStyle = {
    marginTop: "7px",
    marginBottom: "7px",
    backgroundColor: "#ABABAB",
    height: "1px",
  };

  const medicineHasBaseData = (medicine) => {
    return medicine?.frequency || medicine?.Intake || medicine?.durationNumber;
  };

  const pickSecondaryDoctorForHeader = () => {
    const c = clinicDetails;
    if (!c) return null;
    const raw =
      c.prescription_secondary_doctor || c.secondary_doctor || c.co_doctor;
    if (raw) {
      const nm =
        raw.full_name ||
        raw.name ||
        [raw.first_name, raw.middle_name, raw.last_name]
          .filter(Boolean)
          .join(" ");
      if (nm) {
        return {
          displayName: /^dr\.?\s/i.test(String(nm).trim())
            ? String(nm).trim()
            : `Dr. ${String(nm).trim()}`,
          qualification: raw.qualification,
          registration_no: raw.registration_no,
        };
      }
    }
    return null;
  };

  const secondaryDoctorHeader = pickSecondaryDoctorForHeader();

  const formattedInvestigations = (investigations || [])
    .filter((inv) =>
      typeof inv === "string"
        ? inv.trim()
        : inv?.parameter && inv.parameter.trim(),
    )
    .map((inv) => {
      if (typeof inv === "string") return inv;
      let text = inv.parameter.trim();
      const valParts = [inv.result, inv.unit]
        .filter(
          (val) =>
            val !== undefined && val !== null && String(val).trim() !== "",
        )
        .map((val) => String(val).trim());
      let res = valParts.join(" ");

      // Past result
      const isDatePattern = (v) => /^\d{1,2}\s+[A-Za-z]{3}\s+\d{4}$/.test(String(v).trim()) || /^\d{4}-\d{2}-\d{2}$/.test(String(v).trim());
      let pastItems = [];
      if (Array.isArray(inv.past_results) && inv.past_results.length > 0) {
        pastItems = inv.past_results
          .filter((pr) => pr && pr.value && String(pr.value).trim() !== "" && !isDatePattern(pr.value))
          .map((pr) => {
            const d = pr.date && String(pr.date).trim() ? String(pr.date).trim() : "";
            const u = inv.unit && !String(pr.value).includes(inv.unit) ? ` ${inv.unit}` : "";
            const val = `${String(pr.value).trim()}${u}`;
            return d ? `${d} : ${val}` : val;
          });
      }

      if (pastItems.length === 0) {
        const pastKeys = Object.keys(inv).filter(
          (k) => k.startsWith("past_result_") && inv[k] && String(inv[k]).trim() !== "" && !isDatePattern(inv[k])
        );
        if (pastKeys.length > 0) {
          const u = inv.unit ? ` ${inv.unit}` : "";
          pastItems = pastKeys.map((k) => `${String(inv[k]).trim()}${u}`);
        }
      }

      if (pastItems.length === 0 && inv.past_result && String(inv.past_result).trim() !== "" && !isDatePattern(inv.past_result)) {
        const u = inv.unit && !String(inv.past_result).includes(inv.unit) ? ` ${inv.unit}` : "";
        const d = (inv.past_date || inv.date) && String(inv.past_date || inv.date).trim() ? String(inv.past_date || inv.date).trim() : "";
        const val = `${String(inv.past_result).trim()}${u}`;
        pastItems.push(d ? `${d} : ${val}` : val);
      }

      const pastStr = pastItems.join(", ");

      if (pastStr) {
        res = res ? `${res} (Past Results: ${pastStr})` : `(Past Results: ${pastStr})`;
      }

      if (res) {
        text += `: ${res}`;
      }
      return text;
    });

  const ageGenderLine = () => {
    const parts = [];
    if (patient?.age != null && String(patient.age).trim() !== "") {
      parts.push(`${patient.age} Years`);
    }
    if (patient?.gender) {
      parts.push(patient.gender.toUpperCase());
    }
    return parts.join(" / ") || "—";
  };

  const initialUhid =
    patient?.appointment__appointment_number ?? appointment_number ?? "";

  const vitalsBar = (() => {
    if (!isSectionEnabled('vitals', 'vitalSigns') || !vitalSigns) {
      return [];
    }
    const rows = [];
    const hasVal = (v) => v !== undefined && v !== null && String(v).trim() !== "";

    if (isVitalVisible("weight") && hasVal(vitalSigns?.weight)) {
      rows.push({
        label: "Weight",
        value: `${vitalSigns.weight} ${vitalSigns?.weight_unit || "kg"}`,
      });
    }
    if (isVitalVisible("height") && hasVal(vitalSigns?.height)) {
      rows.push({
        label: "Height",
        value: `${vitalSigns.height} ${vitalSigns?.height_unit || "cm"}`,
      });
    }
    const tempMethodLabels = {
      oral: "Oral (Mouth)",
      axillary: "Axillary (Armpit)",
      tympanic: "Tympanic (Ear)",
      temporal: "Temporal (Forehead)",
      rectal: "Rectal",
    };
    const tempMethodKey = vitalSigns?.temperature_method ? String(vitalSigns.temperature_method).toLowerCase() : "";
    const tempMethodLabel = tempMethodLabels[tempMethodKey] || vitalSigns?.temperature_method || "";

    if ((isVitalVisible("temperature") || isVitalVisible("temperature_method")) && hasVal(vitalSigns?.temperature)) {
      const tUnit = vitalSigns?.temperature_unit || "°F";
      rows.push({
        label: "Temp",
        value: `${vitalSigns.temperature}${tUnit}${tempMethodLabel ? ` (${tempMethodLabel})` : ""}`,
      });
    }
    if ((isVitalVisible("temperature_method") || isVitalVisible("temperature")) && hasVal(vitalSigns?.temperature_method) && !hasVal(vitalSigns?.temperature)) {
      rows.push({
        label: "Temp Method",
        value: tempMethodLabel,
      });
    }
    if (isVitalVisible("blood_group") && hasVal(vitalSigns?.blood_group)) {
      rows.push({
        label: "Blood Group",
        value: String(vitalSigns.blood_group).toUpperCase(),
      });
    }
    if ((isVitalVisible("respiratory_rate") || isVitalVisible("rr")) && hasVal(vitalSigns?.respiratory_rate)) {
      rows.push({ label: "RR", value: `${vitalSigns.respiratory_rate} bpm` });
    }
    if (isVitalVisible("pulse") && hasVal(vitalSigns?.pulse)) {
      rows.push({ label: "Pulse", value: `${vitalSigns.pulse} bpm` });
    }
    if (isVitalVisible("spo2") && hasVal(vitalSigns?.spo2)) {
      rows.push({ label: "SpO2", value: `${vitalSigns.spo2}%` });
    }
    if (isVitalVisible("bp") && (hasVal(vitalSigns?.high_bp) || hasVal(vitalSigns?.low_bp))) {
      const bpPos = vitalSigns?.bp_position
        ? ` (${vitalSigns.bp_position.charAt(0).toUpperCase() + vitalSigns.bp_position.slice(1)})`
        : "";
      const highStr = hasVal(vitalSigns?.high_bp) ? vitalSigns.high_bp : "-";
      const lowStr = hasVal(vitalSigns?.low_bp) ? vitalSigns.low_bp : "-";
      rows.push({
        label: "BP",
        value: `${highStr}/${lowStr} mmHg${bpPos}`,
      });
    }
    if ((isVitalVisible("glucose_level") || isVitalVisible("blood_glucose")) && hasVal(vitalSigns?.glucose_level)) {
      rows.push({
        label: "Blood Glucose",
        value: `${vitalSigns.glucose_level} mg/dL`,
      });
    }
    if (isVitalVisible("head_circumference") && hasVal(vitalSigns?.head_circumference)) {
      const unit = vitalSigns?.head_circumference_unit ? ` ${vitalSigns.head_circumference_unit}` : "";
      rows.push({
        label: "Head Circ",
        value: `${vitalSigns.head_circumference}${unit}`,
      });
    }
    if (isVitalVisible("waist") && hasVal(vitalSigns?.waist)) {
      const unit = vitalSigns?.waist_unit ? ` ${vitalSigns.waist_unit}` : " cm";
      rows.push({ label: "Waist", value: `${vitalSigns.waist}${unit}` });
    }
    if (isVitalVisible("hip") && hasVal(vitalSigns?.hip)) {
      const unit = vitalSigns?.hip_unit ? ` ${vitalSigns.hip_unit}` : " cm";
      rows.push({ label: "Hip", value: `${vitalSigns.hip}${unit}` });
    }
    if (isVitalVisible("menstrual") && hasVal(vitalSigns?.menstrual) && vitalSigns.menstrual !== 0 && vitalSigns.menstrual !== "0") {
      rows.push({ label: "Menstrual Cycle", value: `${vitalSigns.menstrual} days` });
    }
    if ((isVitalVisible("lmp") || isCalcVisible("lmp")) && vitalSigns?.lmp) {
      const lmpVal = typeof vitalSigns.lmp === 'object' && vitalSigns.lmp?.value ? vitalSigns.lmp.value : vitalSigns.lmp;
      if (lmpVal && lmpVal !== 'Invalid Date') {
        const parsed = dayjs(lmpVal);
        if (parsed.isValid() && !parsed.isAfter(dayjs().endOf('day'))) {
          rows.push({ label: "LMP", value: parsed.format('DD/MM/YYYY') });
        } else {
          rows.push({ label: "LMP", value: String(lmpVal) });
        }
      }
    }
    const lmpCheckVal = typeof vitalSigns?.lmp === 'object' && vitalSigns?.lmp?.value ? vitalSigns.lmp.value : vitalSigns?.lmp;
    if ((isEdoVisible() || isVitalVisible("edo")) && vitalSigns?.edo && lmpCheckVal && lmpCheckVal !== 'Invalid Date' && dayjs(lmpCheckVal).isValid()) {
      const edoVal = typeof vitalSigns.edo === 'object' && vitalSigns.edo?.value ? vitalSigns.edo.value : vitalSigns.edo;
      const diff = calculateLmpEdoDiff(lmpCheckVal, edoVal);
      if (edoVal && edoVal !== 'Invalid Date' && dayjs(edoVal).isValid()) {
        rows.push({ label: "EDO", value: `${dayjs(edoVal).format('DD/MM/YYYY')}${diff ? ` ${diff}` : ''}` });
      } else if (edoVal) {
        rows.push({ label: "EDO", value: `${String(edoVal)}${diff ? ` ${diff}` : ''}` });
      }
    }
    if (isCalcVisible("bmi")) {
      const cw = vitalSigns?.weight;
      const ch = vitalSigns?.height;
      const hu = vitalSigns?.height_unit || "cm";
      const bmiValue = (hasVal(vitalSigns?.bmi) && parseFloat(vitalSigns.bmi) > 0)
        ? vitalSigns.bmi
        : (cw && ch ? calculateBMI(cw, ch, hu) : null);
      if (hasVal(bmiValue) && parseFloat(bmiValue) > 0) {
        rows.push({ label: "BMI", value: String(bmiValue) });
      }
    }
    if (isCalcVisible("bsa")) {
      const cw = vitalSigns?.weight;
      const ch = vitalSigns?.height;
      const hu = vitalSigns?.height_unit || "cm";
      const bsaValue = (hasVal(vitalSigns?.bsa) && parseFloat(vitalSigns.bsa) > 0)
        ? vitalSigns.bsa
        : (cw && ch ? calculateBSA(cw, ch, hu) : null);
      if (hasVal(bsaValue) && parseFloat(bsaValue) > 0) {
        rows.push({ label: "BSA", value: String(bsaValue).includes("m²") ? String(bsaValue) : `${bsaValue} m²` });
      }
    }
    if (isCalcVisible("quicki") && hasVal(vitalSigns?.quicki) && parseFloat(vitalSigns?.quicki) > 0) {
      rows.push({ label: "QUICKI", value: String(vitalSigns.quicki) });
    }
    if (isCalcVisible("child")) {
      const childVal = vitalSigns?.child || vitalSigns?.child_pugh;
      if (hasVal(childVal)) {
        rows.push({ label: "Child-Pugh", value: String(childVal) });
      }
    }
    if (isCalcVisible("meld") && hasVal(vitalSigns?.meld)) {
      rows.push({ label: "MELD", value: String(vitalSigns.meld) });
    }
    if (isCalcVisible("egfr")) {
      if (hasVal(vitalSigns?.egfr) && parseFloat(vitalSigns?.egfr) > 0) {
        rows.push({ label: "eGFR", value: String(vitalSigns.egfr).includes("mL/min") ? String(vitalSigns.egfr) : `${vitalSigns.egfr} mL/min` });
      } else if (hasVal(vitalSigns?.creatinine)) {
        const cVal = parseFloat(vitalSigns.creatinine);
        const ageVal = parseFloat(patient?.age || vitalSigns?.age);
        const genderVal = patient?.gender || 'male';
        if (!isNaN(cVal) && !isNaN(ageVal) && cVal > 0 && ageVal > 0) {
          const calcVal = calculateEGFR(cVal, ageVal, genderVal);
          if (calcVal) {
            rows.push({ label: "eGFR", value: `${calcVal} mL/min` });
          }
        }
      }
    }
    if (isCalcVisible("waist_hip") && isVitalVisible("waist") && isVitalVisible("hip")) {
      const whrVal = vitalSigns?.waist_hip || (vitalSigns?.waist && vitalSigns?.hip ? calculateWaistHipRatio(vitalSigns.waist, vitalSigns.hip, vitalSigns.waist_unit, vitalSigns.hip_unit) : null);
      if (hasVal(whrVal) && parseFloat(whrVal) > 0 && vitalSigns?.waist && vitalSigns?.hip) {
        rows.push({
          label: "WHR",
          value: String(whrVal),
        });
      }
    }
    // Custom added vitals from settings
    (effectiveVitalSettingRows || [])
      .filter(r => (r.isCustom || r.id?.startsWith('custom')) && r.visible !== false)
      .forEach(customRow => {
        const customVal = vitalSigns?.[customRow.id];
        if (hasVal(customVal)) {
          const customUnit = customRow.unit && customRow.unit !== 'Unit' ? ` ${customRow.unit}` : '';
          rows.push({ label: customRow.label, value: `${customVal}${customUnit}` });
        }
      });
    return rows;
  })();

  const primaryDoctorLine = `Dr. ${[
    doctor?.first_name || "",
    doctor?.middle_name || "",
    doctor?.last_name || "",
  ]
    .filter(Boolean)
    .join(" ")}`;

  const clinicLogoUrl =
    clinicDetails?.page_logo ||
    clinicDetails?.logo ||
    clinicDetails?.establishment_logo;

  const vitalsInlineClassic =
    vitalsBar.length > 0
      ? vitalsBar.map((v) => `${v.label}: ${v.value}`).join("    ")
      : vitals?.length
        ? vitals.join(", ")
        : "";

  const parsedBaseFontSize = Number(fontSize);
  const normalizedBaseFontSize =
    Number.isFinite(parsedBaseFontSize) && parsedBaseFontSize > 0
      ? Math.min(25, Math.max(8, parsedBaseFontSize))
      : 14;
  const fontScale = normalizedBaseFontSize / 14;
  const isA5 = !isPrint && String(pageSize).toUpperCase() === "A5";
  const paperWidth = isA5 ? "148mm" : "210mm";
  const bodyMargins = {
    paddingTop: topMargin ? `${topMargin}cm` : 0,
    paddingBottom: bottomMargin ? `${bottomMargin}cm` : 0,
  };

  // QR value to encode in the prescription (must be a valid URL starting with http/https)
  const globalClinicName =
    clinicDetails?.establishment_name ||
    clinicDetails?.name ||
    clinicDetails?.clinic_name ||
    "";
  const qrValue = "https://welldonehealth.in";
  const formatAbhaForDisplay = (val) => {
    if (!val) return val;
    const str = String(val).trim();
    const digits = str.replace(/\D/g, "");
    // If purely 10 digits (Standardized UHID), keep uniform without dashes across the platform
    if (digits.length === 10) {
      return digits;
    }
    // If purely 14 digits (ABHA), format as 2-4-4-4
    if (digits.length === 14) {
      return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6, 10)}-${digits.slice(10, 14)}`;
    }
    if (/^[\d-]+$/.test(str)) {
      return str.replace(/-/g, "");
    }
    return str;
  };

  // Barcode value (UHID / ABHA) — reliably resolves actual patient UHID
  const barcodeRaw =
    resolvePatientBarcodeRaw(patient) ||
    patient?.uhid ||
    patient?.patient_uhid ||
    patient?.patient__uhid ||
    patient?.patient?.uhid ||
    patient?.details?.uhid ||
    patient?.appointment?.uhid ||
    patient?.appointment?.patient?.uhid ||
    patient?.abha_number ||
    patient?.abha ||
    "";
  
  const formattedUhid = formatAbhaForDisplay(barcodeRaw);
  const barcodeValue = formattedUhid || barcodeRaw;
  const barcodeDisplaySource = formattedUhid || barcodeRaw || "—";

  const generateBarcodeUrl = (val) => {
    if (typeof document !== "undefined" && val) {
      try {
        const barcodeFn =
          typeof JsBarcode === "function"
            ? JsBarcode
            : typeof JsBarcode?.default === "function"
            ? JsBarcode.default
            : typeof window !== "undefined" && typeof window.JsBarcode === "function"
            ? window.JsBarcode
            : null;

        if (barcodeFn) {
          const canvas = document.createElement("canvas");
          barcodeFn(canvas, String(val), {
            format: "CODE128",
            displayValue: false,
            width: 2.0,
            height: 60,
            margin: 0,
            lineColor: "#000000",
          });
          return canvas.toDataURL("image/png");
        }
      } catch (e) {
        console.error("JsBarcode error", e);
      }
    }
    return "";
  };

  const [barcodeDataUrl, setBarcodeDataUrl] = React.useState(() => {
    if (propBarcodeDataUrl) return propBarcodeDataUrl;
    return generateBarcodeUrl(barcodeValue);
  });

  useEffect(() => {
    if (propBarcodeDataUrl) {
      setBarcodeDataUrl(propBarcodeDataUrl);
    } else if (barcodeValue) {
      const url = generateBarcodeUrl(barcodeValue);
      if (url) setBarcodeDataUrl(url);
    } else {
      setBarcodeDataUrl("");
    }
  }, [barcodeValue, propBarcodeDataUrl, isModern, pageSize, fontScale, format]);
  const resolvedFormat =
    format ||
    settings?.format ||
    settings?.prescription_format ||
    settings?.presciption_formate ||
    "template1";
  const activeFormat = normalizeRxFormat(resolvedFormat);

  // -------------------------------------------------------------------------
  // FIGMA REDESIGNED LAYOUT (Pediatric & Vaccination Template)
  // -------------------------------------------------------------------------
  if (format === 'figma' || format === 'pediatric' || isVaccination) {
    const fFs = (n) => `${n * fontScale}px`;

    // 0. Rx Settings Resolution (automatic header/footer images, letterhead, watermark, signature, margins)
    const effHeaderImage = headerImage || settings?.headerImage || null;
    const effFooterImage = footerImage || settings?.footerImage || null;
    const effCustomLayout = (customLayout !== undefined && customLayout !== null)
      ? Boolean(customLayout)
      : Boolean(settings?.customLayout);
    const effTopMargin = topMargin !== undefined && topMargin !== 0 ? Number(topMargin) : Number(settings?.topMargin ?? 0);
    const effBottomMargin = bottomMargin !== undefined && bottomMargin !== 0 ? Number(bottomMargin) : Number(settings?.bottomMargin ?? 0);
    const effLeftMargin = leftMargin !== undefined && leftMargin !== 1.5 ? Number(leftMargin) : Number(settings?.leftMargin ?? 0);
    const effRightMargin = rightMargin !== undefined && rightMargin !== 1.5 ? Number(rightMargin) : Number(settings?.rightMargin ?? 0);
    const effHeaderHeight = headerHeight ?? settings?.headerHeight ?? 0;
    const effUseHeaderHeight = useHeaderHeight ?? settings?.useHeaderHeight ?? false;
    const effFooterHeight = footerHeight ?? settings?.footerHeight ?? 0;
    const effUseFooterHeight = useFooterHeight ?? settings?.useFooterHeight ?? false;
    const effShowBackground = (showBackground !== undefined && showBackground !== null)
      ? Boolean(showBackground)
      : (settings?.showBackground !== undefined ? Boolean(settings?.showBackground) : true);
    const effUseCustomWatermark = (useCustomWatermark !== undefined && useCustomWatermark !== null)
      ? Boolean(useCustomWatermark)
      : (settings?.useCustomWatermark !== undefined ? Boolean(settings?.useCustomWatermark) : true);
    const effWatermarkSrc = (backgroundGraphics || settings?.backgroundGraphics) && effUseCustomWatermark
      ? (backgroundGraphics || settings?.backgroundGraphics)
      : defaultWatermark;
    const effWatermarkIntensity = watermarkIntensity !== undefined && watermarkIntensity !== null
      ? Number(watermarkIntensity)
      : Number(settings?.watermarkIntensity ?? 50);
    const effSignature = signature || settings?.signature || doctor?.signature || null;

    // 0.1 Figma Translation Dictionary supporting selected language
    const tFigma = (text) => {
      const lang = String(language || "en").toLowerCase();
      if (!lang || lang === "en" || !text) return text;
      const dict = {
        mr: {
          "PATIENT NAME": "रुग्णाचे नाव",
          "AGE / GENDER": "वय / लिंग",
          "ADDRESS": "पत्ता",
          "Date": "तारीख",
          "NO.": "क्र.",
          "Vaccination name": "लसीचे नाव",
          "Dosage": "डोस",
          "Date Administered": "दिलेली तारीख",
          "Site": "जागा",
          "Batch no": "बॅच क्र.",
          "NEXT VACCINE": "पुढील लस",
          "NEXT VISIT": "पुढील भेट",
          "DUE DATE": "देय तारीख",
          "DOCTOR SIGNATURE": "डॉक्टरांची स्वाक्षरी",
          "Scheduled vaccination": "नियोजित लसीकरण",
          "REASON FOR VISIT": "भेटीचे कारण",
          "DIAGNOSIS": "निदान",
          "SUMMARY": "सारांश",
          "Reg No": "नोंदणी क्र.",
          "REFERRED BY": "रेफरल",
          "Routine Immunization": "नियमित लसीकरण",
          "Immunization record updated": "लसीकरण नोंद अद्यतनित",
          "No administered vaccines recorded on chart for this patient": "या रुग्णासाठी चार्टवर कोणत्याही दिलेल्या लस नोंदवलेल्या नाहीत",
          "Next Due": "पुढील देय",
        },
        hi: {
          "PATIENT NAME": "मरीज का नाम",
          "AGE / GENDER": "उम्र / लिंग",
          "ADDRESS": "पता",
          "Date": "दिनांक",
          "NO.": "क्र.",
          "Vaccination name": "टीके का नाम",
          "Dosage": "खुराक",
          "Date Administered": "दी गई तिथि",
          "Site": "स्थान",
          "Batch no": "बैच नं.",
          "NEXT VACCINE": "अगला टीका",
          "NEXT VISIT": "अगली मुलाकात",
          "DUE DATE": "अपेक्षित तिथि",
          "DOCTOR SIGNATURE": "डॉक्टर के हस्ताक्षर",
          "Scheduled vaccination": "अनुसूचित टीकाकरण",
          "REASON FOR VISIT": "परामर्श का कारण",
          "DIAGNOSIS": "निदान",
          "SUMMARY": "सारांश",
          "Reg No": "पंजीकरण नं.",
          "REFERRED BY": "रेफरल",
          "Routine Immunization": "नियमित टीकाकरण",
          "Immunization record updated": "टीकाकरण रिकॉर्ड अपडेट किया गया",
          "No administered vaccines recorded on chart for this patient": "इस मरीज के चार्ट पर कोई दी गई वैक्सीन दर्ज नहीं है",
          "Next Due": "अगला देय",
        },
        gu: {
          "PATIENT NAME": "દર્દીનું નામ",
          "AGE / GENDER": "ઉંમર / જાતિ",
          "ADDRESS": "સરનામું",
          "Date": "તારીખ",
          "NO.": "ક્ર.",
          "Vaccination name": "રસીનું નામ",
          "Dosage": "ડોઝ",
          "Date Administered": "આપેલ તારીખ",
          "Site": "જગ્યા",
          "Batch no": "બેચ નં.",
          "NEXT VACCINE": "આગામી રસી",
          "NEXT VISIT": "આગામી મુલાકાત",
          "DUE DATE": "નિયત તારીખ",
          "DOCTOR SIGNATURE": "ડોક્ટરની સહી",
          "Scheduled vaccination": "નિયત રસીકરણ",
          "REASON FOR VISIT": "મુલાકાતનું કારણ",
          "DIAGNOSIS": "નિદાન",
          "SUMMARY": "સારાંશ",
          "Reg No": "નોંધણી નં.",
          "REFERRED BY": "રેફરલ",
          "Routine Immunization": "નિયમિત રસીકરણ",
          "Immunization record updated": "રસીકરણ રેકોર્ડ અપડેટ થયેલ",
          "No administered vaccines recorded on chart for this patient": "આ દર્દી માટે ચાર્ટ પર કોઈ આપેલ રસી નોંધાયેલ નથી",
          "Next Due": "આગામી બાકી",
        },
      };
      return dict[lang]?.[text] || text;
    };

    // 1. Dual Doctors Resolution matching clinic doctors
    const primaryDoc = (doctorsList && doctorsList.length > 0) ? doctorsList[0] : doctor;
    const secondaryDoc = (doctorsList && doctorsList.length > 1)
      ? doctorsList[1]
      : (secondDoctor || clinicDetails?.second_doctor || clinicDetails?.partner_doctor || null);

    const pDocName = primaryDoc?.name
      ? (String(primaryDoc.name).trim().startsWith("Dr.") ? String(primaryDoc.name).trim() : `Dr. ${String(primaryDoc.name).trim()}`)
      : ([primaryDoc?.first_name, primaryDoc?.middle_name, primaryDoc?.last_name].filter(Boolean).length > 0
          ? `Dr. ${[primaryDoc?.first_name, primaryDoc?.middle_name, primaryDoc?.last_name].filter(Boolean).join(" ")}`
          : (doctor?.name ? (doctor.name.startsWith("Dr.") ? doctor.name : `Dr. ${doctor.name}`) : "Doctor"));

    const pDocQual = primaryDoc?.qualifications || primaryDoc?.qualification || doctor?.qualifications || doctor?.qualification || "";
    const pDocReg = primaryDoc?.registration_number || primaryDoc?.reg_no || doctor?.registration_number || doctor?.reg_no
      ? `Reg. No. ${primaryDoc?.registration_number || primaryDoc?.reg_no || doctor?.registration_number || doctor?.reg_no}`
      : "";
    const pDocSpec = primaryDoc?.specialization || doctor?.specialization
      ? String(primaryDoc?.specialization || doctor?.specialization).toUpperCase()
      : (isVaccination ? "IMMUNIZATION & PEDIATRICS" : "");

    // Secondary doctor only if explicitly configured in clinic branch
    const hasSecondaryDoc = Boolean(
      secondaryDoc &&
      (secondaryDoc.name || secondaryDoc.first_name) &&
      !String(secondaryDoc.name || "").includes("Abhinay Bhaskar Darvade")
    );
    const sDocName = hasSecondaryDoc
      ? (secondaryDoc?.name
          ? (String(secondaryDoc.name).trim().startsWith("Dr.") ? String(secondaryDoc.name).trim() : `Dr. ${String(secondaryDoc.name).trim()}`)
          : `Dr. ${[secondaryDoc?.first_name, secondaryDoc?.middle_name, secondaryDoc?.last_name].filter(Boolean).join(" ")}`)
      : null;
    const sDocQual1 = secondaryDoc?.qualifications || secondaryDoc?.qualification || "";
    const sDocReg = secondaryDoc?.registration_number || secondaryDoc?.reg_no
      ? `Reg. No. ${secondaryDoc.registration_number || secondaryDoc.reg_no}`
      : "";

    // 2. Patient Details
    const fPatientName = [
      patient?.prefix ? mapPatientPrefix[patient?.prefix] || patient.prefix : '',
      patient?.first_name || patient?.patient__first_name || '',
      patient?.middle_name || patient?.patient__middle_name || '',
      patient?.last_name || patient?.patient__last_name || ''
    ].filter(Boolean).join(' ').trim() || patient?.name || patient?.patient_name || (isVaccination ? 'Patient' : '');

    const ageVal = (() => {
      if (patient?.dob && dayjs(patient.dob).isValid()) {
        return calculateAge(patient.dob);
      }
      if (patient?.age != null && String(patient?.age).trim() !== '') {
        const num = parseFloat(patient.age);
        if (!isNaN(num) && num < 1) {
          const months = Math.round(num * 12);
          return `${months} ${months === 1 ? 'Month' : 'Months'}`;
        }
        return `${String(patient.age).split('.')[0]} Years`;
      }
      if (patient?.patient__age != null && String(patient?.patient__age).trim() !== '') {
        const num = parseFloat(patient.patient__age);
        if (!isNaN(num) && num < 1) {
          const months = Math.round(num * 12);
          return `${months} ${months === 1 ? 'Month' : 'Months'}`;
        }
        return `${String(patient.patient__age).split('.')[0]} Years`;
      }
      if (patient?.age_months) return `${patient.age_months} Months`;
      return '-';
    })();

    const rawGenderVal = patient?.gender || patient?.patient__gender || '';
    const genderVal = rawGenderVal ? (String(rawGenderVal).charAt(0).toUpperCase() + String(rawGenderVal).slice(1).toLowerCase()) : '';
    const ageGenderDisplay = [ageVal !== '-' ? ageVal : '', genderVal].filter(Boolean).join(' / ') || '-';
    const addressDisplay = patient?.address || patient?.patient__address || [patient?.area, patient?.city, patient?.state, patient?.pincode].filter(Boolean).join(", ") || '-';
    const referredByDisplay = vitalSigns?.referred_by || patient?.referred_by || '';

    // 3. Date & Barcode
    const dateDisplay = date || dayjs().format("DD/MM/YYYY");
    const barcodeText = formatAbhaForDisplay(barcodeDisplaySource) || '20 -2677- 4646 - 4428';

    // 4. Vitals 8-Column Values
    const vWeight = vitalSigns?.weight ? `${vitalSigns.weight} ${vitalSigns.weight_unit || 'kg'}` : (patient?.weight ? `${patient.weight} kg` : '65 kg');
    const vHeight = vitalSigns?.height ? `${vitalSigns.height} ${vitalSigns.height_unit || 'ft'}` : '5.9 ft';
    const vTemp = vitalSigns?.temperature ? `${vitalSigns.temperature}*F` : '98*F';
    const vPulse = vitalSigns?.pulse ? `${vitalSigns.pulse} bpm` : '72 bpm';
    const vBp = (vitalSigns?.high_bp && vitalSigns?.low_bp) ? `${vitalSigns.high_bp}/${vitalSigns.low_bp}` : (vitalSigns?.low_bp && vitalSigns?.high_bp ? `${vitalSigns.low_bp}/${vitalSigns.high_bp}` : '80/120');
    const vSpo2 = vitalSigns?.spo2 ? `${vitalSigns.spo2}%` : '98%';
    const vBloodGrp = vitalSigns?.blood_group || patient?.blood_group ? String(vitalSigns?.blood_group || patient?.blood_group).toUpperCase() : 'AB-';
    const vBmi = (() => {
      const cw = vitalSigns?.weight || patient?.weight;
      const ch = vitalSigns?.height;
      const hu = vitalSigns?.height_unit || 'cm';
      return cw && ch ? calculateBMI(cw, ch, hu) : '19.79';
    })();

    // 5. Clinical Context
    const fReason = reasonForVisit || (symptoms?.length > 0 ? symptoms.map(s => s.symptom_name || s.symptoms || s).join(', ') : (isVaccination ? "Scheduled vaccination" : ""));
    const diagStr = (Array.isArray(diagnosis) ? diagnosis : [diagnosis])
      .map(d => typeof d === "object" && d !== null ? (d.diagnosis || d.symptomes || d.name || d.label || d.value || d.diagnosis_name || "") : String(d || "").trim())
      .filter(Boolean)
      .join(", ");
    const fDiagnosis = diagStr || (isVaccination && prescription?.length > 0 ? `${prescription[0].vaccineName || prescription[0].drug_name} Immunization (${prescription[0].doseName || prescription[0].durationNumber || 'Dose'})` : (isVaccination ? "Routine Immunization" : ""));
    const fSummary = summary || (isVaccination && prescription?.length > 0 ? `Administration of ${prescription[0].vaccineName || prescription[0].drug_name} (${prescription[0].doseName || prescription[0].durationNumber || 'Dose'})` : (isVaccination ? "Immunization record updated" : ""));

    // 6. Signoff doctor info
    const resolvedDocFullName = doctor?.name
      ? (doctor.name.toUpperCase().startsWith("DR.") ? doctor.name.toUpperCase() : `DR. ${doctor.name.toUpperCase()}`)
      : ([doctor?.first_name, doctor?.middle_name, doctor?.last_name].filter(Boolean).length > 0
        ? `DR. ${[doctor?.first_name, doctor?.middle_name, doctor?.last_name].filter(Boolean).join(" ").toUpperCase()}`
        : (pDocName ? pDocName.toUpperCase() : "DOCTOR"));
    const signoffDocName = resolvedDocFullName || "DOCTOR";
    const signoffDocReg = doctor?.registration_number || doctor?.reg_no || pDocReg || "";

    // 7. Clinic Address & Contact
    const cAddress = clinicDetails?.owner_details_address?.address || clinicDetails?.address || "";
    const cPhone = clinicDetails?.owner_details_address?.public_contact || clinicDetails?.contact || "";

    return (
      <>
        <style>{`
          @media print {
            @page {
              size: ${isA5 ? 'A5' : 'A4'} portrait;
              margin: 0;
            }
            .figma-rx-container {
              width: 100% !important;
              min-height: ${isA5 ? '210mm' : '297mm'} !important;
              margin: 0 !important;
              box-shadow: none !important;
              border: none !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
          }
        `}</style>
        <div
          className="figma-rx-container"
          id="prescription"
          style={{
            '--rx-font-scale': fontScale,
            width: isA5 ? '148mm' : '210mm',
            minHeight: isA5 ? '210mm' : '297mm',
            maxWidth: '100%',
            backgroundColor: '#FFFFFF',
            marginLeft: 'auto',
            marginRight: 'auto',
            padding: 0,
            fontFamily: "'Roboto', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
            color: '#0F172A',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxSizing: 'border-box',
            boxShadow: isPrint ? 'none' : '0 4px 20px rgba(0,0,0,0.06)',
            border: isPrint ? 'none' : '1px solid #E2E8F0',
          }}
        >
          {/* Top Header: Custom Uploaded Image OR Letterhead Spacer OR Dark Navy Dual Doctor Banner */}
          {effHeaderImage ? (
            <img
              src={effHeaderImage}
              alt="Clinic Header"
              style={{
                width: '100%',
                height: effUseHeaderHeight && effHeaderHeight > 0 ? `${effHeaderHeight}cm` : 'auto',
                maxHeight: effUseHeaderHeight && effHeaderHeight > 0 ? `${effHeaderHeight}cm` : '120px',
                objectFit: 'fill',
                display: 'block',
              }}
            />
          ) : effCustomLayout ? (
            <div
              style={{
                height: effUseHeaderHeight && effHeaderHeight > 0 ? `${effHeaderHeight}cm` : `${effTopMargin || 0}cm`,
                minHeight: effTopMargin > 0 ? `${effTopMargin}cm` : '0px',
                width: '100%',
              }}
            />
          ) : (
            <div
              style={{
                background: '#0A1E3F',
                color: '#FFFFFF',
                padding: '16px 24px 14px 24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                boxSizing: 'border-box',
              }}
            >
              {/* Left Doctor */}
              <div style={{ flex: 1, maxWidth: hasSecondaryDoc ? '48%' : '100%' }}>
                <div style={{ fontWeight: 700, fontSize: fFs(15.5), letterSpacing: '0.2px', color: '#FFFFFF' }}>
                  {pDocName}
                </div>
                {pDocQual && (
                  <div style={{ fontSize: fFs(11), color: '#CBD5E1', marginTop: '3px', fontWeight: 500, lineHeight: 1.3 }}>
                    {pDocQual}
                  </div>
                )}
                {pDocReg && (
                  <div style={{ fontSize: fFs(10.5), color: '#94A3B8', marginTop: '2px', lineHeight: 1.3 }}>
                    {pDocReg}
                  </div>
                )}
                {pDocSpec && (
                  <div
                    style={{
                      display: 'inline-block',
                      marginTop: '8px',
                      background: '#FF2D20',
                      color: '#FFFFFF',
                      fontSize: fFs(9.5),
                      fontWeight: 700,
                      letterSpacing: '0.6px',
                      padding: '3px 12px',
                      borderRadius: '12px',
                      textTransform: 'uppercase',
                    }}
                  >
                    {pDocSpec}
                  </div>
                )}
              </div>

              {/* Right Doctor */}
              {hasSecondaryDoc && sDocName && (
                <div style={{ flex: 1, maxWidth: '48%', textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: fFs(15.5), letterSpacing: '0.2px', color: '#FFFFFF' }}>
                    {sDocName}
                  </div>
                  {sDocQual1 && (
                    <div style={{ fontSize: fFs(11), color: '#CBD5E1', marginTop: '3px', fontWeight: 500, lineHeight: 1.3 }}>
                      {sDocQual1}
                    </div>
                  )}
                  {sDocReg && (
                    <div style={{ fontSize: fFs(10.5), color: '#94A3B8', marginTop: '2px', lineHeight: 1.3 }}>
                      {sDocReg}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Sub-Header: Date + Barcode (Left) & 2x2 Patient Grid Card (Right) */}
          <div
            style={{
              padding: '14px 24px 8px 24px',
              display: 'flex',
              gap: '24px',
              alignItems: 'stretch',
            }}
          >
            {/* Left: Date + Barcode */}
            <div
              style={{
                width: '32%',
                minWidth: '200px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: fFs(15), color: '#0F172A', marginBottom: '6px' }}>
                {tFigma("Date")} - {dateDisplay}
              </div>
              <div style={{ margin: '4px 0', minHeight: '36px', display: 'flex', alignItems: 'center' }}>
                {barcodeDataUrl ? (
                  <img
                    src={barcodeDataUrl}
                    className="barcode-img"
                    alt="Barcode"
                    style={{ width: '100%', maxHeight: '38px', objectFit: 'contain' }}
                  />
                ) : (
                  <div style={{ height: '36px', background: '#F1F5F9', border: '1px dashed #CBD5E1', borderRadius: '4px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: '#94A3B8' }}>
                    BARCODE
                  </div>
                )}
              </div>
              <div style={{ fontSize: fFs(11.5), fontWeight: 600, color: '#334155', letterSpacing: '0.3px', marginTop: '2px' }}>
                ABHA/UHID - {barcodeText}
              </div>
            </div>

            {/* Right: Patient Grid Card */}
            <div
              style={{
                flex: 1,
                border: '1px solid #DCE3EB',
                borderRadius: '4px',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                background: '#FFFFFF',
                color: '#0F172A',
              }}
            >
              <div style={{ padding: '8px 14px', borderRight: '1px solid #DCE3EB', borderBottom: '1px solid #DCE3EB' }}>
                <div style={{ fontWeight: 700, color: '#64748B', fontSize: fFs(10), letterSpacing: '0.5px' }}>{tFigma("PATIENT NAME")}</div>
                <div style={{ fontWeight: 700, color: '#0F172A', fontSize: fFs(13), marginTop: '3px' }}>{fPatientName}</div>
              </div>
              <div style={{ padding: '8px 14px', borderBottom: '1px solid #DCE3EB' }}>
                <div style={{ fontWeight: 700, color: '#64748B', fontSize: fFs(10), letterSpacing: '0.5px' }}>{tFigma("AGE / GENDER")}</div>
                <div style={{ fontWeight: 600, color: '#0F172A', fontSize: fFs(13), marginTop: '3px' }}>{ageGenderDisplay}</div>
              </div>
              {isVaccination ? (
                <div style={{ padding: '8px 14px', gridColumn: 'span 2' }}>
                  <div style={{ fontWeight: 700, color: '#64748B', fontSize: fFs(10), letterSpacing: '0.5px' }}>{tFigma("ADDRESS")}</div>
                  <div style={{ fontWeight: 500, color: '#0F172A', fontSize: fFs(12), marginTop: '3px' }}>{addressDisplay}</div>
                </div>
              ) : (
                <>
                  <div style={{ padding: '8px 14px', borderRight: '1px solid #DCE3EB' }}>
                    <div style={{ fontWeight: 700, color: '#64748B', fontSize: fFs(10), letterSpacing: '0.5px' }}>{tFigma("ADDRESS")}</div>
                    <div style={{ fontWeight: 500, color: '#0F172A', fontSize: fFs(12), marginTop: '3px' }}>{addressDisplay}</div>
                  </div>
                  <div style={{ padding: '8px 14px' }}>
                    <div style={{ fontWeight: 700, color: '#64748B', fontSize: fFs(10), letterSpacing: '0.5px' }}>{tFigma("REFERRED BY")}</div>
                    <div style={{ fontWeight: 600, color: '#0F172A', fontSize: fFs(12.5), marginTop: '3px' }}>{referredByDisplay || '—'}</div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Vitals 8-Column Strip (Omitted for vaccination) */}
          {!isVaccination && (
            <div style={{ padding: '0 24px', margin: '6px 0 8px 0' }}>
              <div
                style={{
                  background: '#F1F5F9',
                  borderTop: '1px solid #E2E8F0',
                  borderBottom: '1px solid #E2E8F0',
                  padding: '8px 12px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(8, 1fr)',
                  textAlign: 'center',
                  gap: '4px',
                }}
              >
                {[
                  { label: 'WEIGHT', value: vWeight },
                  { label: 'HEIGHT', value: vHeight },
                  { label: 'Temp', value: vTemp },
                  { label: 'Pulse', value: vPulse },
                  { label: 'BP', value: vBp },
                  { label: 'SPO2', value: vSpo2 },
                  { label: 'BLOOD GRP', value: vBloodGrp },
                  { label: 'BMI', value: vBmi },
                ].map((item, i) => (
                  <div key={i} style={{ padding: '0 2px' }}>
                    <div style={{ fontSize: fFs(10), fontWeight: 700, color: '#64748B', letterSpacing: '0.4px', textTransform: 'uppercase' }}>
                      {item.label}
                    </div>
                    <div style={{ fontSize: fFs(13), fontWeight: 700, color: '#0F172A', marginTop: '3px' }}>
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Visit Context: Reason for Visit, Diagnosis, Summary (Only Reason for Visit for vaccination) */}
          {isVaccination ? (
            fReason ? (
              <div
                style={{
                  padding: '8px 24px 10px 24px',
                  borderBottom: '1px solid #E2E8F0',
                }}
              >
                <div>
                  <div style={{ fontSize: fFs(10), fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                    {tFigma('REASON FOR VISIT')}
                  </div>
                  <div style={{ fontSize: fFs(12.5), color: '#0F172A', fontWeight: 600, marginTop: '3px' }}>
                    {tFigma(fReason)}
                  </div>
                </div>
              </div>
            ) : null
          ) : (
            <div
              style={{
                padding: '8px 24px 12px 24px',
                display: 'grid',
                gridTemplateColumns: '1.3fr 1.5fr 1.8fr',
                gap: '24px',
                borderBottom: '1px solid #E2E8F0',
              }}
            >
              <div>
                <div style={{ fontSize: fFs(10), fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                  {tFigma('REASON FOR VISIT')}
                </div>
                <div style={{ fontSize: fFs(12.5), color: '#0F172A', fontWeight: 600, marginTop: '3px' }}>
                  {tFigma(fReason)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: fFs(10), fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                  {tFigma('DIAGNOSIS')}
                </div>
                <div style={{ fontSize: fFs(12.5), color: '#0F172A', fontWeight: 600, marginTop: '3px' }}>
                  {tFigma(fDiagnosis)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: fFs(10), fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                  {tFigma('SUMMARY')}
                </div>
                <div style={{ fontSize: fFs(12.5), color: '#0F172A', fontWeight: 500, marginTop: '3px' }}>
                  {tFigma(fSummary)}
                </div>
              </div>
            </div>
          )}

          {/* Table Section with Rx and Central Watermark */}
          <div
            style={{
              padding: '6px 24px',
              position: 'relative',
              flex: 1,
              minHeight: '220px',
            }}
          >
            {/* Rx Symbol */}
            <div style={{ fontSize: '28px', fontFamily: 'Georgia, serif', fontWeight: 700, color: '#0F172A', lineHeight: 1, margin: '8px 0 6px 0' }}>
              ℞
            </div>

            {/* Faint Medical Watermark */}
            {effShowBackground && (
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '320px',
                  opacity: Math.max(0.04, Math.min(0.35, (effWatermarkIntensity / 100) * 0.22)),
                  pointerEvents: 'none',
                  zIndex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <img src={effWatermarkSrc} style={{ width: '100%', height: 'auto' }} alt="" />
              </div>
            )}

            <div style={{ position: 'relative', zIndex: 2 }}>
              {isVaccination ? (
                <>
                  {/* Table Header for Vaccination matching Figma */}
                  <div
                    style={{
                      background: '#EAF2FB',
                      borderRadius: '4px 4px 0 0',
                      padding: '10px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      color: '#0F172A',
                      fontWeight: 700,
                      fontSize: fFs(12),
                      letterSpacing: '0.2px',
                    }}
                  >
                    <div style={{ width: '45px' }}>{tFigma('NO.')}</div>
                    <div style={{ flex: 2.2 }}>{tFigma('Vaccination name')}</div>
                    <div style={{ flex: 1.2 }}>{tFigma('Dosage')}</div>
                    <div style={{ flex: 1.5 }}>{tFigma('Date Administered')}</div>
                    <div style={{ flex: 1.2 }}>{tFigma('Site')}</div>
                    <div style={{ flex: 1.2, textAlign: 'right' }}>{tFigma('Batch no')}</div>
                  </div>

                  {/* Rows */}
                  {prescription && prescription.length > 0 ? (
                    prescription.map((item, idx) => {
                      const isNext = Boolean(item.isNextScheduled || item.status === 'scheduled');
                      return (
                        <div
                          key={idx}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '12px 16px',
                            borderBottom: '1px solid #E2E8F0',
                            fontSize: fFs(12.5),
                            color: '#0F172A',
                            background: isNext ? '#F8FAFC' : 'transparent',
                          }}
                        >
                          <div style={{ width: '45px', fontWeight: 700, color: '#0F172A' }}>
                            {idx + 1}
                          </div>
                          <div style={{ flex: 2.2, fontWeight: 600, color: isNext ? '#1E293B' : '#0F172A' }}>
                            {item.drug_name || item.vaccineName || item.product_name || '-'}
                            {isNext && (
                              <span
                                style={{
                                  marginLeft: '8px',
                                  fontSize: fFs(10),
                                  color: '#2563EB',
                                  fontWeight: 700,
                                  background: '#EFF6FF',
                                  border: '1px solid #BFDBFE',
                                  padding: '1px 6px',
                                  borderRadius: '3px',
                                  verticalAlign: 'middle',
                                }}
                              >
                                {tFigma('Next Scheduled')}
                              </span>
                            )}
                          </div>
                          <div style={{ flex: 1.2, color: '#0F172A', fontWeight: 500 }}>
                            {item.durationNumber || item.doseName || item.dosage || '-'}
                          </div>
                          <div style={{ flex: 1.5, color: isNext ? '#2563EB' : '#0F172A', fontWeight: isNext ? 600 : 500 }}>
                            {item.administeredOn || item.date || item.administered_on || '-'}
                          </div>
                          <div style={{ flex: 1.2, color: isNext ? '#94A3B8' : '#0F172A' }}>
                            {item.siteFormatted || item.Intake || item.site || '-'}
                          </div>
                          <div style={{ flex: 1.2, textAlign: 'right', color: '#0F172A', fontWeight: 500 }}>
                            {isNext ? (
                              <span
                                style={{
                                  background: '#EFF6FF',
                                  color: '#2563EB',
                                  padding: '2px 8px',
                                  borderRadius: '4px',
                                  fontSize: fFs(11),
                                  fontWeight: 700,
                                  border: '1px solid #BFDBFE',
                                  display: 'inline-block',
                                }}
                              >
                                {tFigma('Next Due')}
                              </span>
                            ) : (
                              item.frequency || item.batch || item.batch_number || '-'
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '24px 16px',
                        borderBottom: '1px solid #E2E8F0',
                        fontSize: fFs(12),
                        color: '#64748B',
                        fontStyle: 'italic',
                      }}
                    >
                      {tFigma('No administered vaccines recorded on chart for this patient')}
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* General Medicine Table Header */}
                  <div
                    style={{
                      background: '#EAF2FB',
                      borderRadius: '4px 4px 0 0',
                      padding: '10px 16px',
                      display: 'flex',
                      color: '#0F172A',
                      fontWeight: 700,
                      fontSize: fFs(12),
                      letterSpacing: '0.2px',
                    }}
                  >
                    <div style={{ width: '50px' }}>NO.</div>
                    <div style={{ flex: 2.5 }}>Drug name</div>
                    <div style={{ flex: 1.2 }}>Dosage</div>
                    <div style={{ flex: 1.2 }}>Duration</div>
                    <div style={{ flex: 1.5, textAlign: 'right' }}>Timing / Frequency</div>
                  </div>

                  {/* Rows */}
                  {prescription && prescription.length > 0 ? (
                    prescription.map((item, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          padding: '12px 16px',
                          borderBottom: '1px solid #E2E8F0',
                          fontSize: fFs(12.5),
                          color: '#0F172A',
                        }}
                      >
                        <div style={{ width: '50px', fontWeight: 700, color: '#0F172A' }}>
                          {idx + 1}
                        </div>
                        <div style={{ flex: 2.5, fontWeight: 600, color: '#0F172A' }}>
                          {item.drug_name || item.name || '—'}
                        </div>
                        <div style={{ flex: 1.2, color: '#0F172A', fontWeight: 500 }}>
                          {item.dosage || '1 Tablet'}
                        </div>
                        <div style={{ flex: 1.2, color: '#0F172A' }}>
                          {formatDuration(item.durationNumber, item.durationUnit)}
                        </div>
                        <div style={{ flex: 1.5, textAlign: 'right', color: '#0F172A', fontWeight: 600 }}>
                          {formatFrequency(item.frequency) || '1-0-1'}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8', border: '1px solid #E2E8F0', borderTop: 'none' }}>
                      No prescription items
                    </div>
                  )}
                </>
              )}

              {/* General Medicine Note (from Add Notes button) */}
              {displayMedicinalNote && (
                <div
                  style={{
                    marginTop: '10px',
                    padding: '8px 12px',
                    background: '#F8FAFC',
                    borderRadius: '6px',
                    border: '1px solid #E2E8F0',
                    fontSize: fFs(12),
                    color: '#334155',
                    display: 'flex',
                    gap: '6px',
                    alignItems: 'baseline',
                  }}
                >
                  <span style={{ fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap' }}>
                    {getRxHeader("Medicine Note:", "Medicine Note:", language)}
                  </span>
                  <span style={{ fontWeight: 500, color: '#334155', wordBreak: 'break-word' }}>
                    {displayMedicinalNote}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Follow-Up Block & Doctor Signoff */}
          <div
            style={{
              padding: '24px 24px 12px 24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginTop: 'auto',
              gap: '24px',
            }}
          >
            {/* Next Visit / Due Date / Next Vaccine */}
            <div>
              <div style={{ width: '120px', height: '1.5px', background: '#CBD5E1', marginBottom: '10px' }} />
              <div style={{ display: 'flex', gap: '10px', fontSize: fFs(12), marginBottom: '6px' }}>
                <span style={{ fontWeight: 700, color: '#64748B', minWidth: '105px' }}>{tFigma('NEXT VISIT')}</span>
                <span style={{ color: '#0F172A', fontWeight: 700 }}>
                  {nextVisit || revisit || (isVaccination ? (dueDate ? `${dueDate}` : "As advised") : "Sunday, 12 May 2026")}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '10px', fontSize: fFs(12), marginBottom: '6px' }}>
                <span style={{ fontWeight: 700, color: '#64748B', minWidth: '105px' }}>{tFigma('DUE DATE')}</span>
                <span style={{ color: '#0F172A', fontWeight: 700 }}>
                  {dueDate || (isVaccination ? "—" : "01 August 2026")}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '10px', fontSize: fFs(12) }}>
                <span style={{ fontWeight: 700, color: '#64748B', minWidth: '105px' }}>{tFigma('NEXT VACCINE')}</span>
                <span style={{ color: '#0F172A', fontWeight: 700 }}>
                  {nextVaccine || (isVaccination ? "All scheduled vaccines complete" : "HB-3 (3rd Dose)")}
                </span>
              </div>
            </div>

            {/* Signoff & QR Code */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div style={{ textAlign: 'right' }}>
                {effSignature && (
                  <div style={{ marginBottom: '4px' }}>
                    <img src={effSignature} alt="Signature" style={{ maxHeight: '38px', maxWidth: '120px', objectFit: 'contain' }} />
                  </div>
                )}
                <div style={{ fontWeight: 700, color: '#0F172A', fontSize: fFs(15), textTransform: 'uppercase' }}>
                  {signoffDocName}
                </div>
                {signoffDocReg && (
                  <div style={{ fontSize: fFs(12), color: '#64748B', marginTop: '2px' }}>
                    ({tFigma('Reg No')} : {signoffDocReg})
                  </div>
                )}
              </div>
              <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', padding: '4px', background: '#FFFFFF', display: 'flex' }}>
                <QRCodeSVG value={qrValue || "https://welldonehealth.in"} size={76} level="M" />
              </div>
            </div>
          </div>

          {/* Marathi Callout Banner (Omitted for vaccination chart) */}
          {!isVaccination && (
            <div
              style={{
                textAlign: 'center',
                color: '#003893',
                fontWeight: 700,
                fontSize: fFs(16),
                letterSpacing: '0.5px',
                margin: '14px 0 10px 0',
                fontFamily: "'Noto Sans Devanagari', system-ui, -apple-system, sans-serif",
              }}
            >
              ★ परत येतांना हा कागद सोबत आणावा. ★
            </div>
          )}

          {/* Footer: Custom Uploaded Image OR Letterhead Spacer OR Clinic Address & Phone */}
          {effFooterImage ? (
            <img
              src={effFooterImage}
              alt="Clinic Footer"
              style={{
                width: '100%',
                height: effUseFooterHeight && effFooterHeight > 0 ? `${effFooterHeight}cm` : 'auto',
                maxHeight: effUseFooterHeight && effFooterHeight > 0 ? `${effFooterHeight}cm` : '90px',
                objectFit: 'fill',
                display: 'block',
                marginTop: 'auto',
              }}
            />
          ) : effCustomLayout ? (
            <div
              style={{
                height: effUseFooterHeight && effFooterHeight > 0 ? `${effFooterHeight}cm` : `${effBottomMargin || 0}cm`,
                minHeight: effBottomMargin > 0 ? `${effBottomMargin}cm` : '0px',
                width: '100%',
                marginTop: 'auto',
              }}
            />
          ) : (
            <div
              style={{
                textAlign: 'center',
                fontSize: fFs(13.5),
                fontWeight: 600,
                color: '#0F172A',
                paddingBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '24px',
                flexWrap: 'wrap',
                fontFamily: "'Noto Sans Devanagari', system-ui, -apple-system, sans-serif",
              }}
            >
              <span>{cAddress}</span>
              <span>☎ : {cPhone}</span>
            </div>
          )}
        </div>
      </>
    );
  }

  const resolvedTopMargin = topMargin !== undefined && topMargin !== 0 ? topMargin : (settings?.topMargin ?? topMargin);
  const resolvedBottomMargin = bottomMargin !== undefined && bottomMargin !== 0 ? bottomMargin : (settings?.bottomMargin ?? bottomMargin);
  const resolvedLeftMargin = leftMargin !== undefined && leftMargin !== 1 ? leftMargin : (settings?.leftMargin ?? (leftMargin ?? 1));
  const resolvedRightMargin = rightMargin !== undefined && rightMargin !== 1 ? rightMargin : (settings?.rightMargin ?? (rightMargin ?? 1));

  const fs = (n) => `${n * fontScale}px`;

  const doctorFullName = [
    doctor?.first_name,
    doctor?.middle_name,
    doctor?.last_name,
  ]
    .filter(Boolean)
    .join(" ")
    .trim() ||
    doctor?.name ||
    doctor?.doctor_name ||
    doctor?.full_name ||
    doctor?.user?.name ||
    [doctor?.user?.first_name, doctor?.user?.last_name].filter(Boolean).join(" ").trim() ||
    "";
  const doctorDisplayName = doctorFullName
    ? /^dr\.?\s/i.test(doctorFullName)
      ? doctorFullName
      : `Dr. ${doctorFullName}`
    : "";
  const doctorDisplayNameUpper = doctorDisplayName ? doctorDisplayName.toUpperCase() : "";

  const secondaryDoctor = (() => {
    const c = clinicDetails;
    if (!c) return null;
    const raw = c.prescription_secondary_doctor || c.secondary_doctor || c.co_doctor;
    if (!raw) return null;
    const nm =
      raw.full_name ||
      raw.name ||
      [raw.first_name, raw.middle_name, raw.last_name].filter(Boolean).join(" ");
    if (!nm) return null;
    return {
      name: /^dr\.?\s/i.test(nm.trim()) ? nm.trim() : `Dr. ${nm.trim()}`,
      qualification: raw.qualification,
      registration_no: raw.registration_no,
      designation: raw.designation,
    };
  })();

  const patientPrefix = patient?.prefix
    ? mapPatientPrefix[patient?.prefix] || patient.prefix
    : "";
  const patientFullName =
    [
      patientPrefix,
      patient?.first_name || patient?.patient__first_name || "",
      patient?.middle_name || patient?.patient__middle_name || "",
      patient?.last_name || patient?.patient__last_name || "",
    ]
      .filter(Boolean)
      .join(" ")
      .trim() || (patient?.name || patient?.patient_name || (isVaccination ? "Patient" : ""));

  const patientAgeNum =
    patient?.age != null && String(patient.age).trim() !== ""
      ? String(patient.age).split(".")[0]
      : (patient?.patient__age != null && String(patient.patient__age).trim() !== "" ? String(patient.patient__age).split(".")[0] : "");
  const rawGender = patient?.gender || patient?.patient__gender || "";
  const patientGenderStr = rawGender
    ? String(rawGender).charAt(0).toUpperCase() +
      String(rawGender).slice(1).toLowerCase()
    : "";
  const patientAgeGender = [
    patientAgeNum ? `${patientAgeNum}y` : "",
    patientGenderStr,
  ]
    .filter(Boolean)
    .join(", ");
  const patientAgeGenderSlash = [patientAgeNum, patientGenderStr]
    .filter(Boolean)
    .join(" / ");
  const patientAgeGenderYears = [
    patientAgeNum ? `${patientAgeNum} yrs` : "",
    patientGenderStr,
  ]
    .filter(Boolean)
    .join(" / ");

  const patientAddress = patient?.address || "";
  const patientPhone =
    patient?.contact ||
    patient?.mobile ||
    patient?.phone ||
    patient?.phone_number ||
    patient?.mobile_number ||
    patient?.contact_no ||
    patient?.additional_contact ||
    "";
  const patientReferral =
    vitalSigns?.referred_by ||
    patient?.referred_by ||
    patient?.referral ||
    "—";

  const prescriptionDateTime = (() => {
    if (date && dayjs(date).isValid()) {
      const d = dayjs(date);
      const dStr = String(date);
      const hasTime = dStr.includes(":") || dStr.includes("T");
      if (hasTime) {
        return `${d.format("DD-MMM-YYYY")} ${d.format("hh:mm A")}`;
      }
      return d.format("DD-MMM-YYYY");
    }
    if (date) return String(date);
    const now = new Date();
    const d = now
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
      .replace(/ /g, "-");
    const t = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    return `${d} ${t}`;
  })();

  const prescriptionDateOnly = (() => {
    if (date && dayjs(date).isValid()) {
      return dayjs(date).format("DD/MM/YYYY");
    }
    if (date) {
      const parts = String(date).split(" ");
      return parts[0];
    }
    const now = new Date();
    return `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
  })();

  const prescriptionTimeOnly = (() => {
    if (date && dayjs(date).isValid()) {
      const dStr = String(date);
      if (dStr.includes(":") || dStr.includes("T")) {
        return dayjs(date).format("hh:mm a");
      }
    }
    if (date && String(date).includes(":")) {
      const match = String(date).match(/\b\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AaPp][Mm])?\b/);
      if (match) return match[0].toLowerCase();
    }
    if (date) return "";
    const now = new Date();
    return now
      .toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
      .toLowerCase();
  })();

  const uhidDisplay =
    formattedUhid ||
    formatAbhaForDisplay(
      String(
        patient?.uhid ||
          patient?.patient_uhid ||
          patient?.patient__uhid ||
          patient?.patient?.uhid ||
          barcodeValue ||
          patient?.appointment_number ||
          ""
      )
    );

  // Vitals representations
  const vitalsLine = vitalsBar
    .map((v) => `${v.label} ${v.value}`)
    .join("  |  ");
  const vitalsGrid = vitalsBar.map((v) => ({
    label: v.label
      .toUpperCase()
      .replace("BLOOD GROUP", "BLOOD GRP")
      .replace("BLOOD GLUCOSE", "GLUCOSE"),
    value: v.value,
  }));
  const vitalsSpacedLine = vitalsBar
    .map((v) => `${v.label} ${v.value}`)
    .join("   ");
  const vitalsLineWithPipes = vitalsBar
    .map(
      (v) =>
        `${v.label.toUpperCase().replace("BLOOD GROUP", "BLOOD GRP")} ${v.value}`
    )
    .join("  |  ");

  // Clinical information
  const symptomsText = (Array.isArray(symptoms) ? symptoms : [symptoms])
    .map((s) =>
      typeof s === "object" && s !== null
        ? s.symptom_name || s.symptoms || s.name || s.label || ""
        : String(s || "").trim()
    )
    .filter(Boolean)
    .join(", ");

  const diagnosisText = (Array.isArray(diagnosis) ? diagnosis : [diagnosis])
    .map((d) =>
      typeof d === "object" && d !== null
        ? d.diagnosis || d.symptomes || d.name || d.label || d.value || d.diagnosis_name || ""
        : String(d || "").trim()
    )
    .filter(Boolean)
    .join(", ");

  const summaryText = Array.isArray(summary)
    ? summary.filter(Boolean).join(", ")
    : summary
    ? String(summary).trim()
    : "";
  const findingsText = (Array.isArray(findings) ? findings : [findings])
    .map((f) =>
      typeof f === "object" && f !== null
        ? f.label || f.name || f.value || f.finding || ""
        : String(f || "").trim()
    )
    .filter(Boolean)
    .join(", ");
  const observationsText = (
    Array.isArray(observations) ? observations : [observations]
  )
    .map((o) =>
      typeof o === "object" && o !== null
        ? o.name || o.observation || o.label || o.text || ""
        : String(o || "").trim()
    )
    .filter(Boolean)
    .join(", ");
  const medicalHistoryText = isSectionEnabled('medical_history', 'medicalHistory') && medicalHistory?.length > 0
    ? formatMedicalHistoryList(medicalHistory, language)
    : "";

  // Medicines parsing
  const parsedMedicines = (prescription || []).map((med) => {
    const type = med.type ? `${med.type.toUpperCase()}. ` : "";
    const name = (
      med.drug_name ||
      med.name ||
      med.product_name ||
      ""
    ).toUpperCase();
    const rawComp = String(
      extractMedicineComposition(med) ||
      med.composition_name ||
      med.composition ||
      med.data?.composition_name ||
      ""
    ).trim();
    const composition = rawComp.length > 70 ? rawComp.slice(0, 70) + '....' : rawComp;

    const resolvedRawFreq = resolveDosageFrequency(
      med.frequency ||
      med.frequency_obj?.title ||
      med.dosage_frequency ||
      med.dosage ||
      med.dose ||
      med.amount ||
      "",
      med
    );

    const rawFreq = String(resolvedRawFreq || "").trim();

    let dosagePart = "";
    let schedulePart = "";

    const leadingParen = parseLeadingParentheses(rawFreq);
    if (leadingParen) {
      dosagePart = leadingParen.dosagePart;
      schedulePart = leadingParen.schedulePart;
    } else {
      dosagePart = rawFreq || getMedicineDosage(med, language);
    }
    if (dosagePart) {
      dosagePart = String(dosagePart).replace(/(\d+)\s*[-–—]\s*(?=\d+)/g, "$1 \u2014 ");
      if (language && language !== "en") {
        dosagePart = translateDosageText(dosagePart, language) || translateClinicalText(dosagePart, language);
      }
    }

    const rawTiming = (
      safeExtractString(med.Intake) ||
      safeExtractString(med.Intake_obj) ||
      safeExtractString(med.instructions) ||
      safeExtractString(med.intake) ||
      safeExtractString(med.timing) ||
      ""
    );
    const timing = rawTiming ? translateClinicalText(rawTiming, language) : "";

    let instruction = "";
    const scheduleTrans = schedulePart ? (translateClinicalText(schedulePart, language) || schedulePart) : "";
    const medInst = getMedicineInstruction(med, language) || timing || "";
    const medInstTrans = medInst && medInst !== "—" ? (translateClinicalText(medInst, language) || medInst) : "";

    if (scheduleTrans && medInstTrans && scheduleTrans.toLowerCase() !== medInstTrans.toLowerCase()) {
      instruction = `${scheduleTrans} ${medInstTrans}`;
    } else {
      instruction = scheduleTrans || medInstTrans;
    }
    if (instruction && language && language !== "en") {
      instruction = translateClinicalText(instruction, language);
    }

    const notes = getMedicineNotes(med, language);
    const route = getMedicineRoute(med, language);
    const duration = formatDuration(med.durationNumber, med.duration, language);

    return {
      type,
      name,
      composition,
      dosagePart: (dosagePart && dosagePart !== "—") ? dosagePart : "",
      schedulePart,
      instruction: instruction && instruction !== "—" ? instruction : "",
      timing: (timing && timing !== "—") ? timing : "",
      notes,
      route,
      duration: (duration && duration !== "—") ? duration : "",
      unit: med.unit || "",
      quantity: med.quantity || "",
      date_range: med.date_range || "",
      isTapering: Boolean(
        med.isTapering ||
          med.is_tapering ||
          med.taperingSteps?.length ||
          med.taper_schedule?.length ||
          med.steps?.length
      ),
      steps: (Array.isArray(med.taperingSteps || med.taper_schedule || med.steps)
        ? (med.taperingSteps || med.taper_schedule || med.steps)
        : []
      ).map((step, sIdx) => {
        const resolvedStepFreq = resolveDosageFrequency(
          step.frequency ||
          step.frequency_obj?.title ||
          step.dosage_frequency ||
          step.dosage ||
          step.dose ||
          step.amount ||
          "",
          step
        );

        const rawStepFreq = String(resolvedStepFreq || "").trim();

        let stepDosagePart = "";
        let stepSchedulePart = "";
        const stepLeadingParen = parseLeadingParentheses(rawStepFreq);
        if (stepLeadingParen) {
          stepDosagePart = stepLeadingParen.dosagePart;
          stepSchedulePart = stepLeadingParen.schedulePart;
        } else {
          stepDosagePart = rawStepFreq || getMedicineDosage(step, language);
        }
        if (stepDosagePart) {
          stepDosagePart = String(stepDosagePart).replace(/(\d+)\s*[-–—]\s*(?=\d+)/g, "$1 \u2014 ");
          if (language && language !== "en") {
            stepDosagePart = translateDosageText(stepDosagePart, language) || translateClinicalText(stepDosagePart, language);
          }
        }

        const rawStepTiming = String(
          step.Intake ||
          step.Intake_obj?.title ||
          step.instructions ||
          step.intake ||
          step.timing ||
          ""
        ).trim();
        const stepTiming = rawStepTiming ? translateClinicalText(rawStepTiming, language) : "";

        let stepInstruction = "";
        const stepScheduleTrans = stepSchedulePart ? (translateClinicalText(stepSchedulePart, language) || stepSchedulePart) : "";
        const stepInst = getMedicineInstruction(step, language) || stepTiming || "";
        const stepInstTrans = stepInst && stepInst !== "—" ? (translateClinicalText(stepInst, language) || stepInst) : "";

        if (stepScheduleTrans && stepInstTrans && stepScheduleTrans.toLowerCase() !== stepInstTrans.toLowerCase()) {
          stepInstruction = `${stepScheduleTrans} ${stepInstTrans}`;
        } else {
          stepInstruction = stepScheduleTrans || stepInstTrans;
        }
        if (stepInstruction && language && language !== "en") {
          stepInstruction = translateClinicalText(stepInstruction, language);
        }

        const stepNotes = getMedicineNotes(step, language);
        const stepRoute = getMedicineRoute(step, language);
        const stepDuration = formatDuration(
          step.durationNumber ?? step.duration_number,
          step.duration ?? step.duration_display,
          language
        );

        return {
          ...step,
          doseLabel: `Dose ${sIdx + 2}`,
          dosagePart: (stepDosagePart && stepDosagePart !== "—") ? stepDosagePart : "",
          schedulePart: stepSchedulePart,
          instruction: stepInstruction && stepInstruction !== "—" ? stepInstruction : "",
          timing: (stepTiming && stepTiming !== "—") ? stepTiming : "",
          notes: stepNotes,
          route: stepRoute,
          duration: (stepDuration && stepDuration !== "—") ? stepDuration : "",
          unit: step.unit || med.unit || "",
          quantity: step.quantity || "",
          date_range: step.date_range || "",
        };
      }),
    };
  });

  const revisitText =
    revisit && revisit !== "No Follow Up" && revisit !== "—" && revisit !== "Not set" && revisit !== "null"
      ? formatDateWithDay(revisit, new Date(), language)
      : "";
  const investigationsText = isSectionEnabled('investigations') && investigations?.length
    ? investigations
        .filter((inv) => {
          if (!inv) return false;
          const hasResult = inv.result !== undefined && inv.result !== null && String(inv.result).trim() !== '';
          const hasPastResult = (Array.isArray(inv.past_results) && inv.past_results.some(pr => pr?.value && String(pr.value).trim() !== '')) || (inv.past_result && String(inv.past_result).trim() !== '');
          return hasResult || hasPastResult;
        })
        .map(formatInvestigation)
        .filter(Boolean)
        .join(", ")
    : "";
  const diagnosticTestsText = isSectionEnabled('diagnostics', 'tests')
    ? formatDiagnosticTests(tests)
    : "";
  const testsText = investigationsText || diagnosticTestsText;
  const adviceText = formatText(advice, "en");
  const instructionText = formatText(instruction, language);

  let followupDisplay = "";
  if (revisitText && followupNote) {
    followupDisplay = `${revisitText} (Note: ${followupNote})`;
  } else if (revisitText) {
    followupDisplay = revisitText;
  } else if (followupNote) {
    followupDisplay = `Note: ${followupNote}`;
  }

  const watermarkSrc = backgroundGraphics
    ? typeof backgroundGraphics === "object"
      ? URL.createObjectURL(backgroundGraphics)
      : backgroundGraphics
    : defaultWatermark;
  const watermarkOpacity = ((watermarkIntensity ?? 50) / 100) * 0.15;

  const hasUploadedHeader = Boolean(headerImage);
  const hasUploadedFooter = Boolean(footerImage);
  const resolvedHeaderH = Math.max(0, Number(headerHeight) || 0);
  const resolvedFooterH = Math.max(0, Number(footerHeight) || 0);

  const clinicAddress =
    clinicDetails?.owner_details_address?.address ||
    clinicDetails?.address ||
    clinicDetails?.clinic_address ||
    "";
  const clinicPhone =
    clinicDetails?.owner_details_address?.public_contact ||
    clinicDetails?.contact ||
    clinicDetails?.contact_number ||
    clinicDetails?.phone ||
    clinicDetails?.telephone ||
    "";
  const clinicNote =
    clinicDetails?.note ||
    clinicDetails?.clinic_note ||
    clinicDetails?.footer_note ||
    clinicDetails?.settings?.clinicNote ||
    clinicDetails?.settings?.footer_note ||
    propClinicNote ||
    propFooterNote ||
    (settings ? (settings.clinicNote || settings.footer_note) : "") ||
    "";

  const commonTemplateProps = {
    isPrint,
    fs,
    fontScale,
    isA5,
    topMargin: resolvedTopMargin,
    bottomMargin: resolvedBottomMargin,
    leftMargin: resolvedLeftMargin,
    rightMargin: resolvedRightMargin,
    showBackground,
    watermarkSrc,
    watermarkOpacity,
    hasUploadedHeader,
    headerImage,
    useHeaderHeight,
    resolvedHeaderH,
    hasUploadedFooter,
    footerImage,
    useFooterHeight,
    resolvedFooterH,
    doctorDisplayName,
    doctorDisplayNameUpper,
    doctor,
    secondaryDoctor,
    clinicDetails,
    signature,
    patientFullName,
    patientPhone,
    patientAgeGender,
    patientAgeGenderSlash,
    patientAgeGenderYears,
    patientAddress,
    patientReferral,
    prescriptionDateTime,
    prescriptionDateOnly,
    prescriptionTimeOnly,
    barcodeDataUrl,
    uhidDisplay,
    qrValue,
    vitalsLine,
    vitalsGrid,
    vitalsSpacedLine,
    vitalsLineWithPipes,
    symptomsText,
    diagnosisText,
    summaryText,
    findingsText,
    observationsText,
    findingsAndObservationsText: [findingsText, observationsText].filter(Boolean).join(", "),
    medicalHistoryText,
    parsedMedicines,
    medicinalNote: displayMedicinalNote,
    investigationsText,
    revisitText,
    followupNote,
    followupDisplay,
    testsText,
    diagnosticTestsText,
    adviceText,
    instructionText,
    clinicAddress,
    clinicPhone,
    clinicNote,
    language,
    getRxHeader,
    showHeaderDetails: effShowHeaderDetails,
    showFooterDetails: effShowFooterDetails,
  };

  const renderActiveTemplate = () => {
    switch (activeFormat) {
      case "template2":
        return <Template2 {...commonTemplateProps} />;
      case "template3":
        return <Template3 {...commonTemplateProps} />;
      case "template4":
        return <Template4 {...commonTemplateProps} />;
      case "template1":
      default:
        return <Template1 {...commonTemplateProps} />;
    }
  };

  return (
    <>
      <style>{`
        @page {
          size: ${isA5 ? "A5" : "A4"} portrait;
          margin: 0;
        }
        @page :first {
          margin: 0;
        }
        @page :left {
          margin: 0;
        }
        @page :right {
          margin: 0;
        }
        @media print {
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            margin: 0 !important;
            padding: 0 !important;
            display: block !important;
            width: 100% !important;
          }
          .template1-rx-container,
          .template2-rx-container,
          .template3-rx-container,
          .template4-rx-container,
          .rx-container,
          .classic-rx-container,
          .clinical-rx-container,
          .premium-rx-container,
          .minimal-rx-container,
          .modern-rx-container {
            width: 100% !important;
            max-width: 100% !important;
            min-width: 100% !important;
            min-height: ${isA5 ? "210mm" : "297mm"} !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: none !important;
            box-sizing: border-box !important;
          }
        }
      `}</style>
      {renderActiveTemplate()}

    </>
  );
}
// UNIFIED LAYOUT COMPONENTS
const UnifiedPatientHeader = ({
  fs,
  date,
  patientName,
  patient,
  vitalSigns,
  uhidDisplay,
  vitals,
  medicalHistory,
  symptoms,
  findings,
  observations,
  diagnosis,
  summary,
  language = "en",
}) => {
  const getMedicalHistoryStr = () => {
    if (!medicalHistory || medicalHistory.length === 0) return "";
    return formatMedicalHistoryList(medicalHistory);
  };

  const getVitalsStr = () => {
    if (!vitals || vitals.length === 0) return "";
    return vitals.map((v) => `${v.label} : ${v.value}`).join(", ");
  };

  const getSymptomsStr = () => {
    if (!symptoms || (Array.isArray(symptoms) && symptoms.length === 0)) return "";
    return (Array.isArray(symptoms) ? symptoms : [symptoms])
      .map((s) => typeof s === "object" && s !== null ? (s.symptom_name || s.symptoms || s.name || s.label || "") : String(s || "").trim())
      .filter(Boolean)
      .join(", ");
  };

  const getFindingsStr = () => {
    if (!findings || (Array.isArray(findings) && findings.length === 0)) return "";
    return (Array.isArray(findings) ? findings : [findings])
      .map((f) => typeof f === "object" && f !== null ? (f.label || f.name || f.value || f.finding || "") : String(f || "").trim())
      .filter(Boolean)
      .join(", ");
  };

  const getObservationsStr = () => {
    if (!observations || (Array.isArray(observations) && observations.length === 0)) return "";
    return (Array.isArray(observations) ? observations : [observations])
      .map((o) => typeof o === "object" && o !== null ? (o.name || o.observation || o.label || o.text || "") : String(o || "").trim())
      .filter(Boolean)
      .join(", ");
  };

  const getDiagnosisStr = () => {
    if (!diagnosis || (Array.isArray(diagnosis) && diagnosis.length === 0)) return "";
    return (Array.isArray(diagnosis) ? diagnosis : [diagnosis])
      .map((d) => typeof d === "object" && d !== null ? (d.diagnosis || d.symptomes || d.name || d.label || d.value || d.diagnosis_name || "") : String(d || "").trim())
      .filter(Boolean)
      .join(", ");
  };

  const getSummaryStr = () => {
    if (!summary) return "";
    return Array.isArray(summary) ? summary.filter(Boolean).join(", ") : String(summary).trim();
  };

  const ageGender =
    [
      patient?.age != null
        ? `${String(patient.age).split(".")[0]} Years`
        : null,
      patient?.gender
        ? String(patient.gender).charAt(0).toUpperCase() +
          String(patient.gender).slice(1).toLowerCase()
        : null,
    ]
      .filter(Boolean)
      .join(" / ") || "—";

  const referredBy = vitalSigns?.referred_by || "—";
  const weightStr = vitalSigns?.weight
    ? `${vitalSigns.weight} ${vitalSigns.weight_unit || "kg"}`
    : patient?.weight
      ? `${patient.weight} kg`
      : "—";

  return (
    <div style={{ paddingBottom: "10px" }}>
      <div
        style={{
          position: "relative",
          zIndex: 1,
          border: "1px solid #C3D4EA",
          borderBottom: "none",
          display: "flex",
          backgroundColor: "#fff",
          fontSize: fs(12),
          color: "#111827",
        }}
      >
        <div
          style={{
            flex: 1,
            padding: "8px",
            borderRight: "1px solid #C3D4EA",
            borderBottom: "1px solid #C3D4EA",
          }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              <tr>
                <td
                  style={{
                    width: "120px",
                    paddingBottom: "4px",
                    fontWeight: 600,
                  }}
                >
                  {getRxHeader("Reg No.", "Reg No.", language)}
                </td>
                <td style={{ width: "20px" }}>:</td>
                <td>{uhidDisplay || "—"}</td>
              </tr>
              <tr>
                <td style={{ paddingBottom: "4px", fontWeight: 600 }}>{getRxHeader("Name", "Name", language)}</td>
                <td>:</td>
                <td>
                  <strong style={{ textTransform: "uppercase" }}>
                    {patientName || "—"}
                  </strong>
                  {(patient?.contact || patient?.mobile || patient?.phone) && (
                    <span style={{ marginLeft: "8px", fontWeight: 600, color: "#334155" }}>
                      | Mob: {patient?.contact || patient?.mobile || patient?.phone}
                    </span>
                  )}
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: 600 }}>{getRxHeader("Age / Gender", "Age / Gender", language)}</td>
                <td>:</td>
                <td>{ageGender}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div
          style={{ flex: 1, padding: "8px", borderBottom: "1px solid #C3D4EA" }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              <tr>
                <td
                  style={{
                    width: "120px",
                    paddingBottom: "4px",
                    fontWeight: 600,
                  }}
                >
                  {getRxHeader("Date", "Date", language)}
                </td>
                <td style={{ width: "20px" }}>:</td>
                <td>{date || "—"}</td>
              </tr>
              <tr>
                <td style={{ paddingBottom: "4px", fontWeight: 600 }}>
                  {getRxHeader("Referred By", "Referred By", language)}
                </td>
                <td>:</td>
                <td>{referredBy}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 600 }}>{getRxHeader("Weight", "Weight", language)}</td>
                <td>:</td>
                <td>{weightStr}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 1,
          border: "1px solid #C3D4EA",
          borderTop: "none",
          padding: "6px 8px",
          fontSize: fs(11),
          backgroundColor: "#fff",
          color: "#111827",
        }}
      >
        {getMedicalHistoryStr() && (
          <div style={{ display: "flex", gap: 8, marginBottom: 4, alignItems: "baseline" }}>
            <span style={{ fontWeight: 700, textTransform: "uppercase", width: "175px", flexShrink: 0, color: "#475569" }}>
              {getRxHeader("MEDICAL HISTORY", "MEDICAL HISTORY", language)}
            </span>
            <span style={{ fontWeight: 700, color: "#475569" }}>:</span>
            <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>{renderMedicalHistory(getMedicalHistoryStr())}</span>
          </div>
        )}

        {getVitalsStr() && (
          <div style={{ display: "flex", gap: 8, marginBottom: 4, alignItems: "baseline" }}>
            
            <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>{getVitalsStr()}</span>
          </div>
        )}

        {getSymptomsStr() && (
          <div style={{ display: "flex", gap: 8, marginBottom: 4, alignItems: "baseline" }}>
            <span style={{ fontWeight: 700, textTransform: "uppercase", width: "175px", flexShrink: 0, color: "#475569" }}>
              {getRxHeader("COMPLAINTS / SYMPTOMS", "COMPLAINTS / SYMPTOMS", language)}
            </span>
            <span style={{ fontWeight: 700, color: "#475569" }}>:</span>
            <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>{getSymptomsStr()}</span>
          </div>
        )}

        {getFindingsStr() && (
          <div style={{ display: "flex", gap: 8, marginBottom: 4, alignItems: "baseline" }}>
            <span style={{ fontWeight: 700, textTransform: "uppercase", width: "175px", flexShrink: 0, color: "#475569" }}>
              {getRxHeader("FINDINGS", "FINDINGS", language)}
            </span>
            <span style={{ fontWeight: 700, color: "#475569" }}>:</span>
            <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>{getFindingsStr()}</span>
          </div>
        )}

        {getObservationsStr() && (
          <div style={{ display: "flex", gap: 8, marginBottom: 4, alignItems: "baseline" }}>
            <span style={{ fontWeight: 700, textTransform: "uppercase", width: "175px", flexShrink: 0, color: "#475569" }}>
              {getRxHeader("OBSERVATIONS", "OBSERVATIONS", language)}
            </span>
            <span style={{ fontWeight: 700, color: "#475569" }}>:</span>
            <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>{getObservationsStr()}</span>
          </div>
        )}

        {getDiagnosisStr() && (
          <div style={{ display: "flex", gap: 8, marginBottom: 4, alignItems: "baseline" }}>
            <span style={{ fontWeight: 700, textTransform: "uppercase", width: "175px", flexShrink: 0, color: "#475569" }}>
              {getRxHeader("DIAGNOSIS", "DIAGNOSIS", language)}
            </span>
            <span style={{ fontWeight: 700, color: "#475569" }}>:</span>
            <span style={{ fontWeight: 400, color: "#111827", flex: 1 }}>{getDiagnosisStr()}</span>
          </div>
        )}

        {getSummaryStr() && (
          <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
            <span style={{ fontWeight: 700, textTransform: "uppercase", width: "175px", flexShrink: 0, color: "#475569" }}>
              {getRxHeader("SUMMARY", "SUMMARY", language)}
            </span>
            <span style={{ fontWeight: 700, color: "#475569" }}>:</span>
            <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>{getSummaryStr()}</span>
          </div>
        )}
      </div>
    </div>
  );
};

const UnifiedFooter = ({ fs, clinicDetails, customFooter }) => {
  if (customFooter) return customFooter;

  const cName =
    clinicDetails?.establishment_name ||
    clinicDetails?.name ||
    clinicDetails?.clinic_name ||
    "";
  const cAddress =
    clinicDetails?.owner_details_address?.address ||
    clinicDetails?.address ||
    "";
  const cPhone =
    clinicDetails?.owner_details_address?.public_contact ||
    clinicDetails?.contact ||
    clinicDetails?.phone_no ||
    "";

  return (
    <div style={{ position: "relative", zIndex: 1, marginTop: "20px" }}>
      <div
        style={{
          backgroundColor: "#fff",
          padding: "12px 24px",
          textAlign: "center",
          fontSize: fs(11),
          color: "#666",
          borderTop: "2px solid #C3D4EA",
        }}
      >
        {cName && (
          <div
            style={{
              fontSize: fs(13),
              fontWeight: 700,
              color: "#333",
              textTransform: "uppercase",
              marginBottom: 2,
            }}
          >
            {cName}
          </div>
        )}
        {cAddress && <div style={{ marginBottom: 2 }}>{cAddress}</div>}
        {cPhone && <div>{cPhone}</div>}
      </div>
    </div>
  );
};

export default PrescriptionPreview;
