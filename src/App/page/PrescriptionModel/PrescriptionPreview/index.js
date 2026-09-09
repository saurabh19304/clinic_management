import React from "react";
import "./index.css";
import QRCode, { QRCodeSVG } from "qrcode.react";
import JsBarcode from "jsbarcode";
import { useRef, useEffect } from "react";
import dayjs from "dayjs";
import logo from "../../../assest/images/welldone.png";
import defaultWatermark from "../../../assest/images/default_watermark.svg";
import { mapPatientPrefix } from "../../../utils/constants";
import {
  getBMIClassification,
  calculateBMI,
} from "../../../utils/calculateBMI";
import { calculateBSA } from "../../../utils/calculateBSA";
import { isVitalCalculatorEnabled, isVitalFieldVisible } from "../../../utils/vitalCalculatorVisibility";
import { pageSizeMarginPresets } from "../../Config/PrescriptionNew/constants";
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
  translateClinicalText,
  translateFollowupText,
} from "../../../utils/rxDynamicTranslations";
import { cleanMedicalHistoryLabel } from "../../../utils/cleanMedicalHistory";
import { formatMedicalHistoryItemLabel } from "../../../components/EMR/MedicalHistory";

const formatFrequency = (freq) => {
  if (!freq) return "";
  const str = String(freq).trim();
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

export const getRxHeader = (key, defaultText, lang = "en") => {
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
    const categoryName = colonMatch ? colonMatch[1].trim() : "Medical Problem";
    const categoryKey = categoryName.toLowerCase();
    const issueName = colonMatch ? colonMatch[2].trim() : cleanMedicalHistoryLabel(raw).trim();
    if (!issueName) return;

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

  const formattedGroups = [];
  categoryMap.forEach((group) => {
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

  // Past Result(s)
  let pastStr = "";
  if (Array.isArray(inv.past_results) && inv.past_results.length > 0) {
    const validPasts = inv.past_results.filter((pr) => pr && pr.value && String(pr.value).trim() !== "");
    if (validPasts.length > 0) {
      pastStr = validPasts
        .map((pr) => {
          const d = pr.date ? ` (${pr.date})` : "";
          const u = inv.unit && !String(pr.value).includes(inv.unit) ? ` ${inv.unit}` : "";
          return `${pr.value}${u}${d}`;
        })
        .join(", ");
    }
  } else if (inv.past_result && String(inv.past_result).trim() !== "") {
    const u = inv.unit && !String(inv.past_result).includes(inv.unit) ? ` ${inv.unit}` : "";
    pastStr = `${String(inv.past_result).trim()}${u}`;
  } else {
    const pastKeys = Object.keys(inv).filter(
      (k) => k.startsWith("past_result_") && inv[k] && String(inv[k]).trim() !== ""
    );
    if (pastKeys.length > 0) {
      const u = inv.unit ? ` ${inv.unit}` : "";
      pastStr = pastKeys.map((k) => `${String(inv[k]).trim()}${u}`).join(", ");
    }
  }

  let finalRes = currentStr;
  if (pastStr) {
    finalRes = finalRes ? `${finalRes} (Past: ${pastStr})` : `(Past: ${pastStr})`;
  }

  return finalRes ? `${name} - ${finalRes}` : name;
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

  const hasInstruction = instruction && instruction !== "—";

  if (!hasInstruction && !note && !route) {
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
      {note && (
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
      {route && (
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
  vitalSigns,
  calculatorConfigs = null,
  vitalSettingRows = null,
  diagnosis: propDiagnosis,
  summary: propSummary,
  prescription: propPrescription,
  clinicDetails,
  format,
  revisit,
  tests,
  instruction: propInstruction,
  advice: propAdvice,
  customLayout,
  topMargin = 0,
  bottomMargin = 0,
  leftMargin = 1.5,
  rightMargin = 1.5,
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
  followupNote,
  isPrint = false,
  medicinalNote,
  investigations = [],
  medicalHistory: propMedicalHistory = [],
  headerHeight = 0,
  useHeaderHeight = false,
  footerHeight = 0,
  useFooterHeight = false,
  watermarkIntensity = 50,
  useCustomWatermark = true,
  language = "en",
  translatedRx = null,
  translated_prescription = null,
}) {
  const isNonEn = Boolean(language && language !== "en");
  const docId = doctor?._id || doctor?.id || "default";

  const effectiveCalculatorConfigs = calculatorConfigs || (() => {
    try {
      const saved = localStorage.getItem(`calculator_configs_${docId}`) ||
                    localStorage.getItem("calculator_configs_default") ||
                    localStorage.getItem("calculator_configs");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      { id: "bmi", visible: true },
      { id: "bsa", visible: true },
      { id: "edo", visible: true },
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

  const diagnosis = _resolveSection(propDiagnosis, 'diagnosis', 'diagnosis_data');
  const summary = _resolveSection(propSummary, 'summary', null);
  const prescription = _resolveSection(propPrescription, 'prescription', 'medicines');
  const instruction = _resolveSection(propInstruction, 'instruction', 'instructions');
  const advice = propAdvice;
  const symptoms = _resolveSection(propSymptoms, 'symptoms', 'complaints');
  const findings = _resolveSection(propFindings, 'findings', null);
  const observations = _resolveSection(propObservations, 'observations', null);
  const medicalHistory = _resolveSection(propMedicalHistory, 'medical_history', 'medicalHistory');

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
      return lang && lang !== "en" ? translateFollowupText(dateString, lang) : dateString;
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
      return `SpO2 : ${vitalSigns[key]}%`;
    }
    if (key === "temperature") {
      return `Temperature : ${vitalSigns[key]}°F`;
    }
    if (key === "pulse") {
      return `Pulse : ${vitalSigns[key]} bpm`;
    }
    if (key === "respiratory_rate") {
      return `Respiratory Rate : ${vitalSigns[key]} breaths/min`;
    }
    if (key === "glucose_level") {
      return `Blood Glucose : ${vitalSigns[key]} mg/dL`;
    }
    if (key === "menstrual") {
      return `Menstrual Cycle : ${vitalSigns[key]}`;
    }
    if (key === "blood_group") {
      return `Blood Group : ${vitalSigns[key]?.toUpperCase()}`;
    }
    if (key === "bsa") {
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
      return `Hip : ${vitalSigns[key]} cm`;
    }
    if (key === "waist") {
      return `Waist : ${vitalSigns[key]} cm`;
    }

    return `${key?.split("_")?.join(" ")} : ${vitalSigns[key]}`;
  });

  if (vitalSigns?.weight || patient?.weight) {
    const w = vitalSigns?.weight || patient?.weight;
    const wUnit = vitalSigns?.weight_unit || "kg";
    vitals.unshift(`Weight : ${w} ${wUnit}`);
  }
  const hasLowBp = vitalSigns?.low_bp !== undefined && vitalSigns?.low_bp !== null && vitalSigns?.low_bp !== "";
  const hasHighBp = vitalSigns?.high_bp !== undefined && vitalSigns?.high_bp !== null && vitalSigns?.high_bp !== "";
  if (hasLowBp && hasHighBp) {
    const bpPos = vitalSigns?.bp_position
      ? ` (${vitalSigns.bp_position.charAt(0).toUpperCase() + vitalSigns.bp_position.slice(1)})`
      : "";
    vitals.push(
      `Blood Pressure : ${vitalSigns?.high_bp}/${vitalSigns?.low_bp} mm/Hg${bpPos}`,
    );
  }
  if (vitalSigns?.height) {
    vitals.push(`Height : ${vitalSigns?.height} ${vitalSigns?.height_unit || "cm"}`);
  }

  const currentWeight = vitalSigns?.weight || patient?.weight;
  const currentHeight = vitalSigns?.height;
  const heightUnit = vitalSigns?.height_unit || "cm";

  if (currentWeight && currentHeight) {
    const bmiValue = calculateBMI(currentWeight, currentHeight, heightUnit);
    if (bmiValue && !vitalSigns?.bmi) {
      const classification = getBMIClassification(bmiValue);
      vitals.push(`BMI : ${bmiValue} kg/m² (${classification})`);
    }
    if (!vitalSigns?.bsa) {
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
      let pastStr = "";
      if (Array.isArray(inv.past_results) && inv.past_results.length > 0) {
        const validPasts = inv.past_results.filter((pr) => pr && pr.value && String(pr.value).trim() !== "");
        if (validPasts.length > 0) {
          pastStr = validPasts
            .map((pr) => {
              const d = pr.date ? ` (${pr.date})` : "";
              const u = inv.unit && !String(pr.value).includes(inv.unit) ? ` ${inv.unit}` : "";
              return `${pr.value}${u}${d}`;
            })
            .join(", ");
        }
      } else if (inv.past_result && String(inv.past_result).trim() !== "") {
        const u = inv.unit && !String(inv.past_result).includes(inv.unit) ? ` ${inv.unit}` : "";
        pastStr = `${String(inv.past_result).trim()}${u}`;
      } else {
        const pastKeys = Object.keys(inv).filter(
          (k) => k.startsWith("past_result_") && inv[k] && String(inv[k]).trim() !== ""
        );
        if (pastKeys.length > 0) {
          const u = inv.unit ? ` ${inv.unit}` : "";
          pastStr = pastKeys.map((k) => `${String(inv[k]).trim()}${u}`).join(", ");
        }
      }

      if (pastStr) {
        res = res ? `${res} (Past: ${pastStr})` : `(Past: ${pastStr})`;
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

  const uhidDisplay =
    patient?.appointment__appointment_number ?? appointment_number ?? "";

  const vitalsBar = (() => {
    const rows = [];
    const w = vitalSigns?.weight ?? patient?.weight;
    if (w != null && String(w).trim() !== "") {
      rows.push({
        label: "Weight",
        value: `${w} ${vitalSigns?.weight_unit || "kg"}`,
      });
    }
    const h = vitalSigns?.height;
    if (h != null && String(h).trim() !== "") {
      rows.push({
        label: "Height",
        value: `${h} ${vitalSigns?.height_unit || "cm"}`,
      });
    }
    if (vitalSigns?.temperature) {
      rows.push({ label: "Temp", value: `${vitalSigns.temperature}°F` });
    }
    if (vitalSigns?.blood_group) {
      rows.push({
        label: "Blood Group",
        value: String(vitalSigns.blood_group).toUpperCase(),
      });
    }
    const hasVal = (v) => v !== undefined && v !== null && String(v).trim() !== "";
    if (hasVal(vitalSigns?.respiratory_rate)) {
      rows.push({ label: "RR", value: `${vitalSigns.respiratory_rate} bpm` });
    }
    if (hasVal(vitalSigns?.pulse)) {
      rows.push({ label: "Pulse", value: `${vitalSigns.pulse} bpm` });
    }
    if (hasVal(vitalSigns?.spo2)) {
      rows.push({ label: "SpO2", value: `${vitalSigns.spo2}%` });
    }
    if (hasVal(vitalSigns?.high_bp) && hasVal(vitalSigns?.low_bp)) {
      const bpPos = vitalSigns?.bp_position
        ? ` (${vitalSigns.bp_position.charAt(0).toUpperCase() + vitalSigns.bp_position.slice(1)})`
        : "";
      rows.push({
        label: "BP",
        value: `${vitalSigns.high_bp}/${vitalSigns.low_bp} mmHg${bpPos}`,
      });
    }
    if (vitalSigns?.glucose_level) {
      rows.push({
        label: "Blood Glucose",
        value: `${vitalSigns.glucose_level} mg/dL`,
      });
    }
    if (vitalSigns?.head_circumference) {
      rows.push({
        label: "Head Circ",
        value: `${vitalSigns.head_circumference}`,
      });
    }
    if (vitalSigns?.lmp) {
      rows.push({ label: "LMP", value: `${vitalSigns.lmp}` });
    }
    if (vitalSigns?.edo) {
      rows.push({ label: "EDO", value: `${vitalSigns.edo}` });
    }
    const cw = vitalSigns?.weight || patient?.weight;
    const ch = vitalSigns?.height;
    const hu = vitalSigns?.height_unit || "cm";
    if (cw && ch) {
      const bmiValue = calculateBMI(cw, ch, hu);
      if (bmiValue) {
        rows.push({ label: "BMI", value: bmiValue });
      }
      if (!vitalSigns?.bsa) {
        const bsaValue = calculateBSA(cw, ch, hu);
        if (bsaValue) {
          rows.push({ label: "BSA", value: `${bsaValue} m²` });
        }
      }
    }
    if (isCalcVisible("bsa") && vitalSigns?.bsa) {
      rows.push({ label: "BSA", value: `${vitalSigns.bsa} m²` });
    }
    if (isCalcVisible("quicki") && vitalSigns?.quicki) {
      rows.push({ label: "QUICKI", value: String(vitalSigns.quicki) });
    }
    if ((isCalcVisible("child") || isCalcVisible("child_pugh")) && (vitalSigns?.child || vitalSigns?.child_pugh)) {
      rows.push({ label: "Child-Pugh", value: String(vitalSigns.child || vitalSigns.child_pugh) });
    }
    if (isCalcVisible("meld") && vitalSigns?.meld) {
      rows.push({ label: "MELD", value: String(vitalSigns.meld) });
    }
    if (isCalcVisible("egfr") && vitalSigns?.egfr) {
      rows.push({ label: "eGFR", value: `${vitalSigns.egfr} mL/min/1.73m²` });
    }
    if (isWaistHipEnabled() && vitalSigns?.waist && vitalSigns?.hip && vitalSigns?.waist_hip) {
      rows.push({ label: "Waist-Hip", value: String(vitalSigns.waist_hip) });
    }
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
      ? Math.min(18, Math.max(8, parsedBaseFontSize))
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
  const qrValue =
    patient?.public_url && String(patient.public_url).startsWith("http")
      ? patient.public_url
      : patient?.id
        ? `https://welldonehealth.in/patient/${patient?.id}`
        : null;
  // Barcode value (UHID / ABHA) — raw digits for CODE128 encoding
  const barcodeRaw = resolvePatientBarcodeRaw(patient);
  const barcodeValue = hasPatientBarcode(patient) ? barcodeRaw : "0000000000";
  const barcodeDisplaySource =
    patient?.uhid ||
    patient?.patient__uhid ||
    patient?.abha_number ||
    patient?.abha ||
    barcodeRaw ||
    "0000000000";

  const [barcodeDataUrl, setBarcodeDataUrl] = React.useState("");

  useEffect(() => {
    if (barcodeValue) {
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
          barcodeFn(canvas, String(barcodeValue), {
            format: "CODE128",
            displayValue: false,
            width: 2.0,
            height: 60,
            margin: 0,
            lineColor: "#000",
          });
          setBarcodeDataUrl(canvas.toDataURL("image/png"));
        }
      } catch (e) {
        console.error("JsBarcode error", e);
      }
    } else {
      setBarcodeDataUrl("");
    }
  }, [barcodeValue, isModern, pageSize, fontScale, format]);

  const formatAbhaForDisplay = (val) => {
    if (!val) return val;
    // If already contains dashes, leave as-is
    if (val.includes("-")) return val;

    const digits = val.replace(/\D/g, "");
    // If purely 14 digits (ABHA), format as 2-4-4-4
    if (digits.length === 14) {
      return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6, 10)}-${digits.slice(10, 14)}`;
    }
    // If purely 10 digits (Standardized UHID), format as 4-3-3 (e.g. 0212030196 -> 0212-030-196)
    if (digits.length === 10) {
      return `${digits.slice(0, 4)}-${digits.slice(4, 7)}-${digits.slice(7, 10)}`;
    }
    return val;
  };

  if (format === "classic") {
    const clFs = (n) => `${n * fontScale}px`;
    const clDoctorName =
      `Dr. ${[doctor?.first_name, doctor?.middle_name, doctor?.last_name].filter(Boolean).join(" ")}`.trim();
    const clDoctorNameUpper = clDoctorName.toUpperCase();
    const clPatientName =
      [
        patient?.prefix ? mapPatientPrefix[patient?.prefix] : "",
        patient?.first_name ?? "",
        patient?.middle_name ?? "",
        patient?.last_name ?? "",
      ]
        .filter(Boolean)
        .join(" ")
        .trim() || "—";
    const clQrValue =
      patient?.public_url && String(patient.public_url).startsWith("http")
        ? patient.public_url
        : patient?.id
          ? `https://welldonehealth.in/patient/${patient.id}`
          : null;
    const clBarcodeValue = barcodeValue;
    const clResolvedHeaderH = Math.max(0, Number(headerHeight) || 0);
    const clResolvedFooterH = Math.max(0, Number(footerHeight) || 0);
    const clHasUploadedHeader = Boolean(headerImage);
    const clHasUploadedFooter = Boolean(footerImage);
    const clWatermarkSrc =
      backgroundGraphics && useCustomWatermark
        ? typeof backgroundGraphics === "object"
          ? URL.createObjectURL(backgroundGraphics)
          : backgroundGraphics
        : defaultWatermark;
    const clWatermarkOpacity = (watermarkIntensity ?? 50) / 100;
    const clClinicAddress =
      clinicDetails?.owner_details_address?.address ||
      clinicDetails?.address ||
      "";
    const clClinicPhone =
      clinicDetails?.owner_details_address?.public_contact ||
      clinicDetails?.contact ||
      "";
    const clSecondary = (() => {
      const c = clinicDetails;
      if (!c) return null;
      const raw =
        c.prescription_secondary_doctor || c.secondary_doctor || c.co_doctor;
      if (!raw) return null;
      const nm =
        raw.full_name ||
        raw.name ||
        [raw.first_name, raw.middle_name, raw.last_name]
          .filter(Boolean)
          .join(" ");
      if (!nm) return null;
      return {
        name: /^dr\.?\s/i.test(nm.trim()) ? nm.trim() : `Dr. ${nm.trim()}`,
        qualification: raw.qualification,
        registration_no: raw.registration_no,
        designation: raw.designation,
      };
    })();

    const clVitals = [
      {
        label: "WEIGHT",
        value: (vitalSigns?.weight || patient?.weight)
          ? `${vitalSigns?.weight || patient?.weight} ${vitalSigns?.weight_unit || "kg"}`
          : null,
      },
      {
        label: "HEIGHT",
        value: vitalSigns?.height
          ? `${vitalSigns.height} ${vitalSigns.height_unit || "cm"}`
          : null,
      },
      {
        label: "TEMP",
        value: vitalSigns?.temperature ? `${vitalSigns.temperature}°F` : null,
      },
      {
        label: "PULSE",
        value: vitalSigns?.pulse ? `${vitalSigns.pulse} bpm` : null,
      },
      {
        label: "RR",
        value: vitalSigns?.respiratory_rate
          ? `${vitalSigns.respiratory_rate} bpm`
          : null,
      },
      {
        label: "BP",
        value:
          vitalSigns?.low_bp && vitalSigns?.high_bp
            ? `${vitalSigns.high_bp}/${vitalSigns.low_bp}${vitalSigns?.bp_position ? ` (${vitalSigns.bp_position.charAt(0).toUpperCase() + vitalSigns.bp_position.slice(1)})` : ""}`
            : null,
      },
      { label: "SPO2", value: vitalSigns?.spo2 ? `${vitalSigns.spo2}%` : null },
      {
        label: "BLOOD GRP",
        value: vitalSigns?.blood_group
          ? String(vitalSigns.blood_group).toUpperCase()
          : null,
      },
      {
        label: "HEAD CIRC",
        value: vitalSigns?.head_circumference
          ? `${vitalSigns.head_circumference}`
          : null,
      },
      { label: "LMP", value: vitalSigns?.lmp ? `${vitalSigns.lmp}` : null },
      {
        label: "EDO",
        value: (() => {
          if (!vitalSigns?.edo) return null;
          if (typeof vitalSigns.edo === 'object') {
            return vitalSigns.edo.date || vitalSigns.edo.formatted || vitalSigns.edo.delivery_date || (vitalSigns.edo.$d ? dayjs(vitalSigns.edo).format('YYYY-MM-DD') : null);
          }
          return String(vitalSigns.edo);
        })(),
      },
      {
        label: "BMI",
        value: (() => {
          const cw = vitalSigns?.weight || patient?.weight;
          const ch = vitalSigns?.height;
          const hu = vitalSigns?.height_unit || "cm";
          return cw && ch ? calculateBMI(cw, ch, hu) : null;
        })(),
      },
      {
        label: "BSA",
        value: (() => {
          if (vitalSigns?.bsa) return `${vitalSigns.bsa} m²`;
          const cw = vitalSigns?.weight || patient?.weight;
          const ch = vitalSigns?.height;
          const hu = vitalSigns?.height_unit || "cm";
          const val = cw && ch ? calculateBSA(cw, ch, hu) : null;
          return val ? `${val} m²` : null;
        })(),
      },
      {
        label: "QUICKI",
        value: (isCalcVisible("quicki") && vitalSigns?.quicki) ? String(vitalSigns.quicki) : null,
      },
      {
        label: "CHILD-PUGH",
        value: ((isCalcVisible("child") || isCalcVisible("child_pugh")) && (vitalSigns?.child || vitalSigns?.child_pugh)) ? String(vitalSigns.child || vitalSigns.child_pugh) : null,
      },
      {
        label: "MELD",
        value: (isCalcVisible("meld") && vitalSigns?.meld) ? String(vitalSigns.meld) : null,
      },
      {
        label: "EGFR",
        value: (isCalcVisible("egfr") && vitalSigns?.egfr) ? `${vitalSigns.egfr} mL/min/1.73m²` : null,
      },
      {
        label: "WAIST-HIP",
        value: (isWaistHipEnabled() && vitalSigns?.waist && vitalSigns?.hip && Number(vitalSigns?.waist) > 0 && Number(vitalSigns?.hip) > 0 && vitalSigns?.waist_hip) ? String(vitalSigns.waist_hip) : null,
      },
    ].filter((v) => v.value !== null);

    const clFormatRevisit = (val) => {
      if (!val) return "—";
      const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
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
      let d = String(val).includes("/")
        ? (() => {
            const p = String(val).split("/");
            return p[2]?.length === 4
              ? new Date(`${p[2]}-${p[1]}-${p[0]}`)
              : new Date(val);
          })()
        : new Date(val);
      if (isNaN(d.getTime())) {
        return language && language !== "en" ? translateFollowupText(String(val), language) : String(val);
      }
      const res = `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
      return language && language !== "en" ? translateFollowupText(res, language) : res;
    };

    const containerHeightCm = isA5 ? 21.0 : 29.7;
    const headerHeightCm = clHasUploadedHeader
      ? useHeaderHeight && clResolvedHeaderH > 0
        ? clResolvedHeaderH
        : 2.3
      : 2.3;
    const footerHeightCm = clHasUploadedFooter
      ? useFooterHeight && clResolvedFooterH > 0
        ? clResolvedFooterH
        : 2.3
      : 2.3;
    const patientHeightCm = 2.0;
    const vitalsHeightCm = clVitals.length > 0 ? 1.2 : 0;
    const clinicalHeightCm =
      (symptoms?.length > 0 ? 1.5 : 0) +
      (diagnosis?.length > 0 ? 1.0 : 0) +
      (summary ? 1.5 : 0);
    const findingsHeightCm =
      hasValidData(findings) || hasValidData(medicalHistory) ? 1.0 : 0;

    // Added a 1.2cm safety buffer for table headers and paddings
    const page1FixedCm =
      (topMargin || 0) +
      (bottomMargin || 0) +
      headerHeightCm +
      footerHeightCm +
      patientHeightCm +
      vitalsHeightCm +
      clinicalHeightCm +
      findingsHeightCm +
      1.2;
    const availableMedsHeightCm = containerHeightCm - page1FixedCm;

    const renderClassicPage = (medsList, showVitals, showBottom) => {
      return (
        <div
          className="classic-rx-container"
          style={{
            "--rx-font-scale": fontScale,
            width: isA5 ? "148mm" : "210mm",
            minHeight: isA5 ? "210mm" : "297mm",
            maxWidth: "100%",
            backgroundColor: "#fff",
            marginLeft: "auto",
            marginRight: "auto",
            marginBottom: "0",
            padding: 0,
            fontFamily: "'Roboto', 'Arial', sans-serif",
            color: "#000",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            boxSizing: "border-box",
          }}
        >
          {/* Watermark */}
          {showBackground && (
            <div
              className="classic-rx-watermark"
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: isA5 ? "350px" : "650px",
                zIndex: 10,
                pointerEvents: "none",
                opacity: clWatermarkOpacity,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img
                src={clWatermarkSrc}
                style={{ width: "100%", height: "auto" }}
                alt=""
              />
            </div>
          )}

          {/* HEADER — always flush to page edges (0 margin), independent of content margins */}
          {clHasUploadedHeader ? (
            <img
              src={headerImage}
              alt="Header"
              style={{
                width: "100%",
                height:
                  useHeaderHeight && clResolvedHeaderH > 0
                    ? `${clResolvedHeaderH}cm`
                    : "86px",
                objectFit: "fill",
                display: "block",
              }}
            />
          ) : (
            <div
              style={{
                background: "#0F2547",
                padding: "16px 24px",
                position: "relative",
                zIndex: 1,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: clFs(16),
                      lineHeight: 1.2,
                    }}
                  >
                    {clDoctorName}
                  </div>
                  <div
                    style={{
                      color: "#cbd5e1",
                      fontSize: clFs(10.5),
                      marginTop: 4,
                      lineHeight: 1.4,
                    }}
                  >
                    {[
                      doctor?.qualification,
                      doctor?.registration_no
                        ? `Reg. No. ${doctor.registration_no}`
                        : null,
                    ]
                      .filter(Boolean)
                      .join("  ·  ")}
                  </div>
                  {(doctor?.designation || doctor?.specialty) && (
                    <div
                      style={{
                        marginTop: 6,
                        display: "inline-block",
                        background: "#FE0000",
                        color: "#fff",
                        fontSize: clFs(9),
                        fontWeight: 700,
                        padding: "3px 8px",
                        borderRadius: 4,
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                      }}
                    >
                      {doctor?.designation || doctor?.specialty}
                    </div>
                  )}
                </div>
                <div style={{ textAlign: "right", flex: 1 }}>
                  {globalClinicName && (
                    <div
                      style={{
                        color: "#fff",
                        fontSize: clFs(18),
                        fontWeight: 800,
                        textTransform: "uppercase",
                        marginBottom: clSecondary ? 8 : 0,
                      }}
                    >
                      {globalClinicName}
                    </div>
                  )}
                  {clSecondary && (
                    <>
                      <div
                        style={{
                          color: "#fff",
                          fontWeight: 700,
                          fontSize: clFs(15),
                          lineHeight: 1.2,
                        }}
                      >
                        {clSecondary.name}
                      </div>
                      <div
                        style={{
                          color: "#cbd5e1",
                          fontSize: clFs(10.5),
                          marginTop: 4,
                          lineHeight: 1.4,
                        }}
                      >
                        {[
                          clSecondary.qualification,
                          clSecondary.registration_no
                            ? `Reg. No. ${clSecondary.registration_no}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join("  ·  ")}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* CONTENT WRAPPER — only this area respects the adjustable top/bottom/left/right margins */}
          <div
            className="classic-rx-content"
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              paddingTop: `${topMargin ?? 0}cm`,
              paddingBottom: `${bottomMargin ?? 0}cm`,
              paddingLeft: `${leftMargin ?? 0}cm`,
              paddingRight: `${rightMargin ?? 0}cm`,
              boxSizing: "border-box",
            }}
          >
            {/* PATIENT DETAILS & BARCODE PANEL */}
            <UnifiedPatientHeader
              fs={clFs}
              date={date}
              patientName={clPatientName}
              patient={patient}
              vitalSigns={vitalSigns}
              uhidDisplay={uhidDisplay}
              vitals={clVitals}
              medicalHistory={medicalHistory}
              symptoms={symptoms}
              findings={findings}
              observations={observations}
              diagnosis={diagnosis}
              summary={summary}
              language={language}
            />

            {/* Rx MEDICINES TABLE */}
            {medsList.length > 0 && (
              <div
                className="classic-rx-medicines"
                style={{
                  position: "relative",
                  zIndex: 1,
                  margin: "14px 0 0",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    width: "30px",
                    fontSize: clFs(26),
                    fontWeight: 700,
                    color: "#0F2547",
                    fontFamily: "serif",
                    marginTop: "4px",
                    textAlign: "center",
                  }}
                >
                  ℞
                </div>
                <div
                  style={{ flex: 1, display: "flex", flexDirection: "column" }}
                >
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ backgroundColor: "#EEF3FA" }}>
                        <th
                          style={{
                            padding: "8px 10px",
                            textAlign: "left",
                            fontSize: clFs(10.5),
                            fontWeight: 700,
                            color: "#4b5563",
                            width: "38%",
                          }}
                        >
                          {getRxHeader("Drug name", "Drug name", language)}
                        </th>
                        <th
                          style={{
                            padding: "8px 10px",
                            textAlign: "left",
                            fontSize: clFs(10.5),
                            fontWeight: 700,
                            color: "#4b5563",
                            width: "16%",
                          }}
                        >
                          {getRxHeader("Dosage", "Dosage", language)}
                        </th>
                        <th
                          style={{
                            padding: "8px 10px",
                            textAlign: "left",
                            fontSize: clFs(10.5),
                            fontWeight: 700,
                            color: "#4b5563",
                            width: "32%",
                          }}
                        >
                          {getRxHeader("Instructions", "Instructions", language)}
                        </th>
                        <th
                          style={{
                            padding: "8px 10px",
                            textAlign: "right",
                            fontSize: clFs(10.5),
                            fontWeight: 700,
                            color: "#4b5563",
                            width: "14%",
                          }}
                        >
                          {getRxHeader("Duration", "Duration", language)}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {medsList.map((med, idx) => {
                        const absoluteIndex = prescription.indexOf(med) + 1;
                        const dd = formatDuration(
                          med.durationNumber,
                          med.duration,
                          language
                        );
                        const isTapering = Boolean(med.isTapering || med.is_tapering || med.taperingSteps?.length || med.taper_schedule?.length || med.steps?.length);
                        const steps = med.taperingSteps || med.taper_schedule || med.steps || [];

                        return (
                          <React.Fragment key={idx}>
                            <tr
                              style={{ borderBottom: "1px solid #e2e8f0" }}
                            >
                              <td
                                style={{
                                  padding: "6px 10px",
                                  verticalAlign: "top",
                                }}
                              >
                                <div style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
                                  <span
                                    style={{
                                      fontSize: clFs(11.5),
                                      color: "#64748b",
                                      fontWeight: 600,
                                      minWidth: "16px",
                                      lineHeight: 1.35,
                                    }}
                                  >
                                    {absoluteIndex}.
                                  </span>
                                  <div>
                                    <div
                                      style={{
                                        fontWeight: 700,
                                        fontSize: clFs(12),
                                        color: "#0F2547",
                                        lineHeight: 1.3,
                                      }}
                                    >
                                      {med.type ? `${med.type.toUpperCase()}. ` : ""}
                                      {med.drug_name?.toUpperCase()}
                                      {isTapering && steps.length > 0 && (
                                        <span
                                          style={{
                                            fontSize: clFs(9.5),
                                            background: "#FFFBEB",
                                            color: "#B45309",
                                            border: "1px solid #FDE68A",
                                            padding: "1px 5px",
                                            borderRadius: "3px",
                                            marginLeft: "6px",
                                            fontWeight: 600,
                                          }}
                                        >
                                          Dose 1
                                        </span>
                                      )}
                                    </div>
                                    {med.composition_name && (
                                      <div
                                        style={{
                                          fontSize: clFs(9.5),
                                          color: "#6b7280",
                                          marginTop: 2,
                                          lineHeight: 1.25,
                                        }}
                                      >
                                        {med.composition_name}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td
                                style={{
                                  padding: "6px 10px",
                                  verticalAlign: "top",
                                  fontSize: clFs(11.5),
                                  fontWeight: 600,
                                  color: "#1e293b",
                                }}
                              >
                                {getMedicineDosage(med, language)}
                              </td>
                              <td
                                style={{
                                  padding: "6px 10px",
                                  verticalAlign: "top",
                                  fontSize: clFs(11.5),
                                }}
                              >
                                {renderInstructionColumnContent(med, language)}
                              </td>
                              <td
                                style={{
                                  padding: "6px 10px",
                                  verticalAlign: "top",
                                  fontSize: clFs(12),
                                  fontWeight: 600,
                                  color: "#111827",
                                  textAlign: "right",
                                }}
                              >
                                {dd}
                              </td>
                            </tr>
                            {isTapering &&
                              steps.map((step, stepIdx) => {
                                const stepDd = formatDuration(
                                  step.durationNumber || step.duration_number || step.duration,
                                  step.duration || step.durationType || step.duration_type,
                                  language
                                );
                                return (
                                  <tr
                                    key={`step-${idx}-${stepIdx}`}
                                    style={{
                                      borderBottom: "1px solid #e2e8f0",
                                      backgroundColor: "#F8FAFC",
                                    }}
                                  >
                                    <td
                                      style={{
                                        padding: "5px 10px 5px 32px",
                                        verticalAlign: "top",
                                      }}
                                    >
                                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                        <span style={{ color: "#0284C7", fontWeight: 700, fontSize: clFs(12) }}>↳</span>
                                        <span
                                          style={{
                                            fontSize: clFs(10),
                                            background: "#E0F2FE",
                                            color: "#0369A1",
                                            border: "1px solid #BAE6FD",
                                            padding: "1px 6px",
                                            borderRadius: "3px",
                                            fontWeight: 600,
                                          }}
                                        >
                                          Dose {stepIdx + 2}
                                        </span>
                                      </div>
                                    </td>
                                    <td
                                      style={{
                                        padding: "5px 10px",
                                        verticalAlign: "top",
                                        fontSize: clFs(11.5),
                                        fontWeight: 600,
                                        color: "#1e293b",
                                      }}
                                    >
                                      {getMedicineDosage(step, language)}
                                    </td>
                                    <td
                                      style={{
                                        padding: "5px 10px",
                                        verticalAlign: "top",
                                        fontSize: clFs(11.5),
                                      }}
                                    >
                                      {renderInstructionColumnContent(step, language)}
                                    </td>
                                    <td
                                      style={{
                                        padding: "5px 10px",
                                        verticalAlign: "top",
                                        fontSize: clFs(12),
                                        fontWeight: 600,
                                        color: "#111827",
                                        textAlign: "right",
                                      }}
                                    >
                                      {stepDd}
                                    </td>
                                  </tr>
                                );
                              })}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                  {medicinalNote && (
                    <div style={{ marginTop: 8, fontSize: clFs(11), color: "#475569" }}>
                      <span style={{ fontWeight: 700, color: "#0F2547" }}>{getRxHeader("Medicine Note:", "Medicine Note:", language)} </span>
                      {translateClinicalText(typeof medicinalNote === "object" ? (medicinalNote.note || "") : medicinalNote, language)}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* CLINICAL BOTTOM BLOCK */}
            {showBottom && (
              <div
                style={{
                  position: "relative",
                  zIndex: 1,
                  marginTop: "auto",
                  paddingTop: 16,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                    marginTop: "16px",
                    marginBottom: "20px",
                  }}
                >
                  {hasValidData(investigations) && (
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        fontSize: clFs(11),
                        alignItems: "baseline",
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 700,
                          color: "#64748B",
                          minWidth: "175px",
                          textTransform: "uppercase",
                          flexShrink: 0,
                        }}
                      >
                        {getRxHeader("INVESTIGATIONS", "INVESTIGATIONS", language)}
                      </span>
                      <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                      <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                        {investigations.map(formatInvestigation).join(", ")}
                      </span>
                    </div>
                  )}
                  {((revisit && revisit !== "No Follow Up" && revisit !== "—") || followupNote) && (
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        fontSize: clFs(11),
                        alignItems: "baseline",
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 700,
                          color: "#64748B",
                          minWidth: "175px",
                          textTransform: "uppercase",
                          flexShrink: 0,
                        }}
                      >
                        {getRxHeader("NEXT VISIT", "NEXT VISIT", language)}
                      </span>
                      <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                      <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                        {revisit && revisit !== "No Follow Up" && revisit !== "—" ? clFormatRevisit(revisit) : ""}
                        {followupNote ? (revisit && revisit !== "No Follow Up" && revisit !== "—" ? ` (${translateClinicalText(followupNote, language)})` : translateClinicalText(followupNote, language)) : ""}
                      </span>
                    </div>
                  )}
                  {hasValidData(advice) && (
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        fontSize: clFs(11),
                        alignItems: "baseline",
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 700,
                          color: "#64748B",
                          minWidth: "175px",
                          textTransform: "uppercase",
                          flexShrink: 0,
                        }}
                      >
                        {getRxHeader("ADVICE", "ADVICE", language)}
                      </span>
                      <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                      <span
                        style={{
                          fontWeight: 600,
                          color: "#111827",
                          whiteSpace: "pre-wrap",
                          flex: 1,
                        }}
                      >
                        {formatText(advice, "en")}
                      </span>
                    </div>
                  )}
                  {hasValidData(instruction) && (
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        fontSize: clFs(11),
                        alignItems: "baseline",
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 700,
                          color: "#64748B",
                          minWidth: "175px",
                          textTransform: "uppercase",
                          flexShrink: 0,
                        }}
                      >
                        {getRxHeader("INSTRUCTIONS", "INSTRUCTIONS", language)}
                      </span>
                      <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                      <span
                        style={{
                          fontWeight: 600,
                          color: "#111827",
                          whiteSpace: "pre-wrap",
                          flex: 1,
                        }}
                      >
                        {formatText(instruction, language)}
                      </span>
                    </div>
                  )}
                  {hasValidData(tests) && (
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        fontSize: clFs(11),
                        alignItems: "baseline",
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 700,
                          color: "#64748B",
                          minWidth: "175px",
                          textTransform: "uppercase",
                          flexShrink: 0,
                        }}
                      >
                        LAB TESTS
                      </span>
                      <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                      <span
                        style={{
                          fontWeight: 600,
                          color: "#111827",
                          whiteSpace: "pre-wrap",
                          flex: 1,
                        }}
                      >
                        {formatText(tests)}
                      </span>
                    </div>
                  )}
                </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-end",
                      width: "100%",
                    }}
                  >
                    {clQrValue && (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                        }}
                      >
                        <div
                          style={{
                            padding: 2,
                            border: "1px solid #cbd5e1",
                            borderRadius: 4,
                            backgroundColor: "#fff",
                          }}
                        >
                          <QRCodeSVG
                            value={String(clQrValue)}
                            size={64}
                            level="L"
                            includeMargin={false}
                          />
                        </div>
                        <div
                          style={{
                            fontSize: "10px",
                            color: "#6b7280",
                            lineHeight: 1.4,
                          }}
                        >
                          <div style={{ fontWeight: 600, color: "#475569" }}>
                            Scan the QR every time
                          </div>
                          <div style={{ fontWeight: 600, color: "#475569" }}>
                            you visit your doctor.
                          </div>
                          <div
                            style={{
                              fontWeight: 700,
                              marginTop: 3,
                              color: "#2563eb",
                            }}
                          >
                            welldonehealth.in
                          </div>
                        </div>
                      </div>
                    )}
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-end",
                        gap: 4,
                      }}
                    >
                      {signature && (
                        <img
                          src={signature}
                          style={{
                            width: 60,
                            height: 45,
                            objectFit: "contain",
                            marginBottom: 2,
                          }}
                          alt="Signature"
                        />
                      )}
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: clFs(14),
                          color: "#111827",
                        }}
                      >
                        {clDoctorNameUpper}
                      </div>
                      {doctor?.registration_no && (
                        <div style={{ fontSize: clFs(10.5), color: "#6b7280" }}>
                          (Reg No : {doctor.registration_no})
                        </div>
                      )}
                    </div>
                  </div>
                </div>
            )}
          </div>

          {/* FOOTER — always flush to the page edges (0 margin), independent of content margins */}
          <div
            className="classic-rx-footer"
            style={{ position: "relative", zIndex: 1, marginTop: "auto" }}
          >
            {clHasUploadedFooter ? (
              <img
                src={footerImage}
                alt="Footer"
                style={{
                  width: "100%",
                  height:
                    useFooterHeight && clResolvedFooterH > 0
                      ? `${clResolvedFooterH}cm`
                      : "86px",
                  objectFit: "fill",
                  display: "block",
                }}
              />
            ) : (
              <div
                style={{
                  borderTop: "1px solid #e2e8f0",
                  paddingTop: 8,
                  paddingBottom: 8,
                  textAlign: "center",
                  backgroundColor: "#fff",
                }}
              >
                <div
                  style={{
                    fontSize: clFs(12),
                    fontWeight: 700,
                    color: "#01549A",
                    marginBottom: 4,
                  }}
                >
                  ★ Please bring this prescription during your next visit. ★
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: 20,
                    fontSize: clFs(11),
                    fontWeight: 600,
                    color: "#1f2937",
                  }}
                >
                  <span>
                    {clClinicAddress ||
                      "Ashok Nagar, In front of Water Tank, Fashipul, Dhule - 424001"}
                  </span>
                  <span>☎ : {clClinicPhone || "(02562) 235007"}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      );
    };

    return (
      <>
        <style>{`
          @media print {
            @page {
              size: ${isA5 ? "A5" : "A4"} portrait;
              margin: 0;
            }
            .classic-rx-container {
              width: ${isA5 ? "148mm" : "210mm"} !important;
              max-width: ${isA5 ? "148mm" : "210mm"} !important;
              min-height: ${isA5 ? "210mm" : "297mm"} !important;
              margin: 0 auto !important;
              box-shadow: none !important;
            }
            .classic-rx-watermark {
              position: absolute !important;
              top: 50% !important;
              left: 50% !important;
              transform: translate(-50%, -50%) !important;
            }
          }
        `}</style>

        {renderClassicPage(prescription, true, true)}
      </>
    );
  }

  if (format === "clinical") {
    const cFs = (n) => `${n * fontScale}px`;
    const cDoctorName =
      `Dr. ${[doctor?.first_name, doctor?.middle_name, doctor?.last_name].filter(Boolean).join(" ")}`.trim();
    const cDoctorNameUpper =
      `DR. ${[doctor?.first_name, doctor?.middle_name, doctor?.last_name].filter(Boolean).join(" ")}`.trim();
    const cPatientName =
      [
        patient?.prefix ? mapPatientPrefix[patient?.prefix] : "",
        patient?.first_name ?? "",
        patient?.middle_name ?? "",
        patient?.last_name ?? "",
      ]
        .filter(Boolean)
        .join(" ")
        .trim() || "—";
    const cQrValue =
      patient?.public_url && String(patient.public_url).startsWith("http")
        ? patient.public_url
        : patient?.id
          ? `https://welldonehealth.in/patient/${patient.id}`
          : null;
    const cBarcodeValue = barcodeValue;
    const cResolvedHeaderH = Math.max(0, Number(headerHeight) || 0);
    const cResolvedFooterH = Math.max(0, Number(footerHeight) || 0);
    const cHasUploadedHeader = Boolean(headerImage);
    const cHasUploadedFooter = Boolean(footerImage);
    const cWatermarkSrc =
      backgroundGraphics && useCustomWatermark
        ? typeof backgroundGraphics === "object"
          ? URL.createObjectURL(backgroundGraphics)
          : backgroundGraphics
        : defaultWatermark;
    const cWatermarkOpacity = (watermarkIntensity ?? 50) / 100;
    const cClinicAddress =
      clinicDetails?.owner_details_address?.address ||
      clinicDetails?.address ||
      "";
    const cClinicPhone =
      clinicDetails?.owner_details_address?.public_contact ||
      clinicDetails?.contact ||
      "";
    const cSecondary = (() => {
      const c = clinicDetails;
      if (!c) return null;
      const raw =
        c.prescription_secondary_doctor || c.secondary_doctor || c.co_doctor;
      if (!raw) return null;
      const nm =
        raw.full_name ||
        raw.name ||
        [raw.first_name, raw.middle_name, raw.last_name]
          .filter(Boolean)
          .join(" ");
      if (!nm) return null;
      return {
        name: /^dr\.?\s/i.test(nm.trim()) ? nm.trim() : `Dr. ${nm.trim()}`,
        qualification: raw.qualification,
        registration_no: raw.registration_no,
        designation: raw.designation,
      };
    })();

    const cVitals = [
      {
        label: "WEIGHT",
        value: (vitalSigns?.weight || patient?.weight)
          ? `${vitalSigns?.weight || patient?.weight} ${vitalSigns?.weight_unit || "kg"}`
          : null,
      },
      {
        label: "TEMP",
        value: vitalSigns?.temperature ? `${vitalSigns.temperature}°F` : null,
      },
      {
        label: "PULSE",
        value: vitalSigns?.pulse ? `${vitalSigns.pulse} bpm` : null,
      },
      {
        label: "RR",
        value: vitalSigns?.respiratory_rate
          ? `${vitalSigns.respiratory_rate} bpm`
          : null,
      },
      {
        label: "BP",
        value:
          vitalSigns?.low_bp && vitalSigns?.high_bp
            ? `${vitalSigns.high_bp}/${vitalSigns.low_bp}${vitalSigns?.bp_position ? ` (${vitalSigns.bp_position.charAt(0).toUpperCase() + vitalSigns.bp_position.slice(1)})` : ""}`
            : null,
      },
      { label: "SPO2", value: vitalSigns?.spo2 ? `${vitalSigns.spo2}%` : null },
      {
        label: "GLUCOSE",
        value: vitalSigns?.glucose_level
          ? `${vitalSigns.glucose_level} mg/dl`
          : null,
      },
      {
        label: "BLOOD GRP",
        value: vitalSigns?.blood_group
          ? String(vitalSigns.blood_group).toUpperCase()
          : null,
      },
      {
        label: "HEAD CIRC",
        value: vitalSigns?.head_circumference
          ? `${vitalSigns.head_circumference}`
          : null,
      },
      { label: "LMP", value: vitalSigns?.lmp ? `${vitalSigns.lmp}` : null },
      { label: "EDO", value: vitalSigns?.edo ? `${vitalSigns.edo}` : null },
      {
        label: "HEIGHT",
        value: vitalSigns?.height
          ? `${vitalSigns.height} ${vitalSigns.height_unit || "ft"}`
          : null,
      },
      {
        label: "BMI",
        value: (() => {
          const cw = vitalSigns?.weight || patient?.weight;
          const ch = vitalSigns?.height;
          const hu = vitalSigns?.height_unit || "cm";
          return cw && ch ? calculateBMI(cw, ch, hu) : null;
        })(),
      },
      {
        label: "BSA",
        value: (() => {
          if (vitalSigns?.bsa) return `${vitalSigns.bsa} m²`;
          const cw = vitalSigns?.weight || patient?.weight;
          const ch = vitalSigns?.height;
          const hu = vitalSigns?.height_unit || "cm";
          const val = cw && ch ? calculateBSA(cw, ch, hu) : null;
          return val ? `${val} m²` : null;
        })(),
      },
      {
        label: "QUICKI",
        value: vitalSigns?.quicki ? String(vitalSigns.quicki) : null,
      },
      {
        label: "CHILD-PUGH",
        value: (vitalSigns?.child || vitalSigns?.child_pugh) ? String(vitalSigns.child || vitalSigns.child_pugh) : null,
      },
      {
        label: "MELD",
        value: vitalSigns?.meld ? String(vitalSigns.meld) : null,
      },
      {
        label: "EGFR",
        value: vitalSigns?.egfr ? `${vitalSigns.egfr} mL/min/1.73m²` : null,
      },
      {
        label: "WAIST-HIP",
        value: (isWaistHipEnabled() && vitalSigns?.waist && vitalSigns?.hip && vitalSigns?.waist_hip) ? String(vitalSigns.waist_hip) : null,
      },
    ].filter((v) => v.value !== null);

    const cFormatRevisit = (val) => {
      if (!val) return "—";
      const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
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
      let d = String(val).includes("/")
        ? (() => {
            const p = String(val).split("/");
            return p[2]?.length === 4
              ? new Date(`${p[2]}-${p[1]}-${p[0]}`)
              : new Date(val);
          })()
        : new Date(val);
      if (isNaN(d.getTime())) return String(val);
      return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    };

    return (
      <>
        <style>{`
          @media print {
            @page { size: ${isA5 ? "A5" : "A4"} portrait; margin: 0; }
            .clinical-rx-container { width: 100% !important; margin: 0 !important; box-shadow: none !important; }
          }
        `}</style>
        <div
          className="clinical-rx-container"
          id="prescription"
          style={{
            "--rx-font-scale": fontScale,
            width: isA5 ? "148mm" : "210mm",
            minHeight: isA5 ? "210mm" : "297mm",
            maxWidth: "100%",
            backgroundColor: "#fff",
            marginLeft: "auto",
            marginRight: "auto",
            padding: 0,
            fontFamily: "'Roboto', 'Arial', sans-serif",
            color: "#000",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            boxSizing: "border-box",
          }}
        >
          {/* Watermark */}
          {showBackground && (
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: isA5 ? "280px" : "360px",
                height: isA5 ? "280px" : "360px",
                zIndex: 10,
                pointerEvents: "none",
                opacity: cWatermarkOpacity,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img
                src={cWatermarkSrc}
                style={{ width: "100%", height: "auto" }}
                alt=""
              />
            </div>
          )}

          {/* HEADER — white bg, blue doctor name, orange tag, orange bottom line. Always flush (0 margin). */}
          {cHasUploadedHeader ? (
            <img
              src={headerImage}
              alt="Header"
              style={{
                width: "100%",
                height:
                  useHeaderHeight && cResolvedHeaderH > 0
                    ? `${cResolvedHeaderH}cm`
                    : "86px",
                objectFit: "fill",
                display: "block",
              }}
            />
          ) : (
            <div
              style={{
                padding: "10px 14px 0 14px",
                position: "relative",
                zIndex: 1,
                borderBottom: "3px solid #e07820",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      color: "#1a1a6e",
                      fontWeight: 800,
                      fontSize: cFs(15),
                      lineHeight: 1.2,
                    }}
                  >
                    {cDoctorName}
                  </div>
                  <div
                    style={{
                      color: "#777",
                      fontSize: cFs(8.5),
                      marginTop: 2,
                      lineHeight: 1.5,
                    }}
                  >
                    {[
                      doctor?.qualification,
                      doctor?.registration_no
                        ? `Reg. No. ${doctor.registration_no}`
                        : null,
                    ]
                      .filter(Boolean)
                      .join("  ·  ")}
                  </div>
                  {(doctor?.designation || doctor?.specialty) && (
                    <div
                      style={{
                        marginTop: 5,
                        display: "inline-block",
                        background: "#e07820",
                        color: "#fff",
                        fontSize: cFs(7.5),
                        fontWeight: 700,
                        padding: "2px 8px",
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                      }}
                    >
                      {doctor?.designation || doctor?.specialty}
                    </div>
                  )}
                </div>
                {cSecondary && (
                  <div style={{ textAlign: "right", flex: 1 }}>
                    <div
                      style={{
                        color: "#1a1a6e",
                        fontWeight: 800,
                        fontSize: cFs(14),
                        lineHeight: 1.2,
                      }}
                    >
                      {cSecondary.name}
                    </div>
                    <div
                      style={{
                        color: "#777",
                        fontSize: cFs(8.5),
                        marginTop: 2,
                        lineHeight: 1.5,
                      }}
                    >
                      {[
                        cSecondary.qualification,
                        cSecondary.registration_no
                          ? `Reg. No. ${cSecondary.registration_no}`
                          : null,
                      ]
                        .filter(Boolean)
                        .join("  ·  ")}
                    </div>
                    {cSecondary.designation && (
                      <div
                        style={{
                          color: "#777",
                          fontSize: cFs(8.5),
                          marginTop: 1,
                        }}
                      >
                        {cSecondary.designation}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div style={{ height: 6 }} />
            </div>
          )}

          {/* CONTENT WRAPPER — only this area respects the adjustable top/bottom/left/right margins */}
          <div
            className="clinical-rx-content"
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              paddingTop: `${topMargin ?? 0}cm`,
              paddingBottom: `${bottomMargin ?? 0}cm`,
              paddingLeft: `${leftMargin ?? 0}cm`,
              paddingRight: `${rightMargin ?? 0}cm`,
              boxSizing: "border-box",
            }}
          >
            {/* PATIENT DETAILS */}
            <UnifiedPatientHeader
              fs={cFs}
              date={date}
              patientName={cPatientName}
              patient={patient}
              vitalSigns={vitalSigns}
              uhidDisplay={uhidDisplay}
              vitals={cVitals}
              medicalHistory={medicalHistory}
              symptoms={symptoms}
              findings={findings}
              observations={observations}
              diagnosis={diagnosis}
              summary={summary}
              language={language}
            />

            {/* Rx MEDICINES TAB + TABLE */}
            <div
              style={{ position: "relative", zIndex: 1, margin: "16px 0 0" }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginBottom: 12,
                }}
              >
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    border: "1px solid #CBD5E1",
                    borderRadius: 20,
                    padding: "4px 16px",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "Times New Roman, serif",
                      fontSize: cFs(22),
                      fontWeight: 700,
                      lineHeight: 1,
                      color: "#111827",
                    }}
                  >
                    ℞
                  </span>
                  <span
                    style={{
                      fontSize: cFs(11.5),
                      fontWeight: 500,
                      color: "#111827",
                    }}
                  >
                    Medicines
                  </span>
                </div>
                <div
                  style={{
                    flex: 1,
                    height: "1px",
                    background: "#CBD5E1",
                    marginLeft: -1,
                    zIndex: -1,
                  }}
                ></div>
              </div>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid #CBD5E1" }}>
                    <th
                      style={{
                        padding: "6px 8px",
                        textAlign: "left",
                        fontSize: cFs(10.5),
                        fontWeight: 700,
                        color: "#475569",
                        width: "38%",
                      }}
                    >
                      {getRxHeader("Drug name", "Drug name", language)}
                    </th>
                    <th
                      style={{
                        padding: "6px 8px",
                        textAlign: "left",
                        fontSize: cFs(10.5),
                        fontWeight: 700,
                        color: "#475569",
                        width: "16%",
                      }}
                    >
                      {getRxHeader("Dosage", "Dosage", language)}
                    </th>
                    <th
                      style={{
                        padding: "6px 8px",
                        textAlign: "left",
                        fontSize: cFs(10.5),
                        fontWeight: 700,
                        color: "#475569",
                        width: "32%",
                      }}
                    >
                      {getRxHeader("Instructions", "Instructions", language)}
                    </th>
                    <th
                      style={{
                        padding: "6px 8px",
                        textAlign: "right",
                        fontSize: cFs(10.5),
                        fontWeight: 700,
                        color: "#475569",
                        width: "14%",
                      }}
                    >
                      {getRxHeader("Duration", "Duration", language)}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {prescription?.map((med, i) => {
                    const dd = formatDuration(med.durationNumber, med.duration, language);
                    return (
                      <tr key={i} style={{ borderBottom: "1px solid #E2E8F0" }}>
                        <td
                          style={{
                            padding: "6px 8px",
                            verticalAlign: "top",
                          }}
                        >
                          <div style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                            <div
                              style={{
                                width: 22,
                                height: 22,
                                borderRadius: "50%",
                                border: "1px solid #CBD5E1",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: cFs(10),
                                fontWeight: 600,
                                color: "#4B5563",
                                flexShrink: 0,
                                marginTop: "1px",
                              }}
                            >
                              {i + 1}
                            </div>
                            <div>
                              <div
                                style={{
                                  fontWeight: 700,
                                  fontSize: cFs(11.5),
                                  color: "#111827",
                                  lineHeight: 1.3,
                                }}
                              >
                                {med.type ? `${med.type.toUpperCase()}. ` : ""}
                                {med.drug_name?.toUpperCase()}
                              </div>
                              {med.composition_name && (
                                <div
                                  style={{
                                    fontSize: cFs(10),
                                    color: "#64748B",
                                    marginTop: 2,
                                    lineHeight: 1.25,
                                  }}
                                >
                                  {med.composition_name}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td
                          style={{
                            padding: "6px 8px",
                            verticalAlign: "top",
                            fontSize: cFs(11.5),
                            fontWeight: 600,
                            color: "#1e293b",
                          }}
                        >
                          {getMedicineDosage(med, language)}
                        </td>
                        <td
                          style={{
                            padding: "6px 8px",
                            verticalAlign: "top",
                            fontSize: cFs(11.5),
                          }}
                        >
                          {renderInstructionColumnContent(med, language)}
                        </td>
                        <td
                          style={{
                            padding: "6px 8px",
                            verticalAlign: "top",
                            fontSize: cFs(11.5),
                            textAlign: "right",
                            fontWeight: 600,
                            color: "#111827",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {dd}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {medicinalNote && (
                <div style={{ marginTop: 8, fontSize: cFs(11), color: "#475569" }}>
                  <span style={{ fontWeight: 700, color: "#111827" }}>Medicine Note: </span>
                  {translateClinicalText(typeof medicinalNote === "object" ? (medicinalNote.note || "") : medicinalNote, language)}
                </div>
              )}
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                fontSize: 12,
                marginTop: "24px",
                marginBottom: "20px",
              }}
            >
              {hasValidData(investigations) && (
                <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    INVESTIGATIONS
                  </span>
                  <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                  <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                    {investigations.map(formatInvestigation).join(", ")}
                  </span>
                </div>
              )}
              {((revisit && revisit !== "No Follow Up" && revisit !== "—") || followupNote) && (
                <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    NEXT VISIT
                  </span>
                  <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                  <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                    {revisit && revisit !== "No Follow Up" && revisit !== "—" ? formatDateWithDay(revisit, new Date(), language) : ""}
                    {followupNote ? (revisit && revisit !== "No Follow Up" && revisit !== "—" ? ` (${translateClinicalText(followupNote, language)})` : translateClinicalText(followupNote, language)) : ""}
                  </span>
                </div>
              )}
              {hasValidData(advice) && (
                <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    ADVICE
                  </span>
                  <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: "#111827",
                      whiteSpace: "pre-wrap",
                      flex: 1,
                    }}
                  >
                    {formatText(advice, "en")}
                  </span>
                </div>
              )}
              {hasValidData(instruction) && (
                <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    INSTRUCTIONS
                  </span>
                  <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: "#111827",
                      whiteSpace: "pre-wrap",
                      flex: 1,
                    }}
                  >
                    {formatText(instruction, language)}
                  </span>
                </div>
              )}
              {hasValidData(tests) && (
                <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    LAB TESTS
                  </span>
                  <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: "#111827",
                      whiteSpace: "pre-wrap",
                      flex: 1,
                    }}
                  >
                    {formatText(tests)}
                  </span>
                </div>
              )}
            </div>

            {/* BOTTOM SECTION */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                marginTop: "auto",
              }}
            >
              {cQrValue ? (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      padding: 2,
                      border: "1px solid #cbd5e1",
                      borderRadius: 4,
                      backgroundColor: "#fff",
                    }}
                  >
                    <QRCodeSVG
                      value={String(cQrValue)}
                      size={64}
                      level="L"
                      includeMargin={false}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: "10px",
                      color: "#6b7280",
                      lineHeight: 1.4,
                    }}
                  >
                    <div style={{ fontWeight: 600, color: "#475569" }}>
                      Scan the QR every time
                    </div>
                    <div style={{ fontWeight: 600, color: "#475569" }}>
                      you visit your doctor.
                    </div>
                    <div
                      style={{
                        fontWeight: 700,
                        marginTop: 3,
                        color: "#2563eb",
                      }}
                    >
                      welldonehealth.in
                    </div>
                  </div>
                </div>
              ) : (
                <div />
              )}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: 4,
                }}
              >
                {signature && (
                  <img
                    src={signature}
                    style={{
                      width: 60,
                      height: 45,
                      objectFit: "contain",
                      marginBottom: 2,
                    }}
                    alt="Signature"
                  />
                )}
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: cFs(14),
                    color: "#111827",
                  }}
                >
                  {cDoctorNameUpper}
                </div>
                {doctor?.registration_no && (
                  <div style={{ fontSize: cFs(10.5), color: "#6b7280" }}>
                    (Reg No : {doctor.registration_no})
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <UnifiedFooter
            fs={cFs}
            clinicDetails={clinicDetails}
            customFooter={
              cHasUploadedFooter ? (
                <img
                  src={footerImage}
                  alt="Footer"
                  style={{
                    width: "100%",
                    height:
                      useFooterHeight && cResolvedFooterH > 0
                        ? `${cResolvedFooterH}cm`
                        : "80px",
                    objectFit: "fill",
                    display: "block",
                  }}
                />
              ) : null
            }
          />
        </div>
      </>
    );
  }

  if (format === "premium") {
    const pFs = (n) => `${n * fontScale}px`;
    const pDoctorName =
      `Dr. ${[doctor?.first_name, doctor?.middle_name, doctor?.last_name].filter(Boolean).join(" ")}`.trim();
    const pDoctorNameUpper = pDoctorName.toUpperCase();
    const pPatientName =
      [
        patient?.prefix ? mapPatientPrefix[patient?.prefix] : "",
        patient?.first_name ?? "",
        patient?.middle_name ?? "",
        patient?.last_name ?? "",
      ]
        .filter(Boolean)
        .join(" ")
        .trim() || "—";
    const pQrValue =
      patient?.public_url && String(patient.public_url).startsWith("http")
        ? patient.public_url
        : patient?.id
          ? `https://welldonehealth.in/patient/${patient.id}`
          : null;
    const pBarcodeValue = barcodeValue;
    const pResolvedHeaderH = Math.max(0, Number(headerHeight) || 0);
    const pResolvedFooterH = Math.max(0, Number(footerHeight) || 0);
    const pHasUploadedHeader = Boolean(headerImage);
    const pHasUploadedFooter = Boolean(footerImage);
    const pWatermarkSrc =
      backgroundGraphics && useCustomWatermark
        ? typeof backgroundGraphics === "object"
          ? URL.createObjectURL(backgroundGraphics)
          : backgroundGraphics
        : defaultWatermark;
    const pWatermarkOpacity = (watermarkIntensity ?? 50) / 100;
    const pClinicName =
      clinicDetails?.establishment_name ||
      clinicDetails?.name ||
      clinicDetails?.clinic_name ||
      "";
    const pClinicAddress =
      clinicDetails?.owner_details_address?.address ||
      clinicDetails?.address ||
      "";
    const pClinicPhone =
      clinicDetails?.owner_details_address?.public_contact ||
      clinicDetails?.contact ||
      "";
    const pSecondary = (() => {
      const c = clinicDetails;
      if (!c) return null;
      const raw =
        c.prescription_secondary_doctor || c.secondary_doctor || c.co_doctor;
      if (!raw) return null;
      const nm =
        raw.full_name ||
        raw.name ||
        [raw.first_name, raw.middle_name, raw.last_name]
          .filter(Boolean)
          .join(" ");
      if (!nm) return null;
      return {
        name: /^dr\.?\s/i.test(nm.trim()) ? nm.trim() : `Dr. ${nm.trim()}`,
        qualification: raw.qualification,
        registration_no: raw.registration_no,
        designation: raw.designation,
      };
    })();

    const pVitals = [
      (vitalSigns?.weight || patient?.weight) && {
        label: "Weight",
        value: `${vitalSigns?.weight || patient?.weight} ${vitalSigns?.weight_unit || "kg"}`,
      },
      vitalSigns?.temperature && {
        label: "TEMP",
        value: `${vitalSigns.temperature}°F`,
      },
      vitalSigns?.height && {
        label: "Height",
        value: `${vitalSigns.height} ${vitalSigns.height_unit || "ft"}`,
      },
      vitalSigns?.pulse && {
        label: "Pulse",
        value: `${vitalSigns.pulse} bpm`,
      },
      vitalSigns?.respiratory_rate && {
        label: "RR",
        value: `${vitalSigns.respiratory_rate} bpm`,
      },
      vitalSigns?.low_bp &&
        vitalSigns?.high_bp && {
          label: "BP",
          value: `${vitalSigns.high_bp}/${vitalSigns.low_bp}${
            vitalSigns.bp_position
              ? ` (${vitalSigns.bp_position.charAt(0).toUpperCase() + vitalSigns.bp_position.slice(1)})`
              : ""
          }`,
        },
      vitalSigns?.spo2 && {
        label: "SpO2",
        value: `${vitalSigns.spo2}%`,
      },
      vitalSigns?.glucose_level && {
        label: "Glucose",
        value: `${vitalSigns.glucose_level} mg/dl`,
      },
      vitalSigns?.blood_group && {
        label: "Blood Group",
        value: String(vitalSigns.blood_group).toUpperCase(),
      },
      vitalSigns?.head_circumference && {
        label: "Head Circ",
        value: `${vitalSigns.head_circumference}`,
      },
      vitalSigns?.lmp && {
        label: "LMP",
        value: `${vitalSigns.lmp}`,
      },
      vitalSigns?.edo && {
        label: "EDO",
        value: `${vitalSigns.edo}`,
      },
    ].filter(Boolean);

    const pBmi = (() => {
      const cw = vitalSigns?.weight || patient?.weight;
      const ch = vitalSigns?.height;
      const hu = vitalSigns?.height_unit || "cm";
      return cw && ch ? calculateBMI(cw, ch, hu) : null;
    })();
    if (pBmi) pVitals.push({ label: "BMI", value: pBmi });

    const pBsa = (() => {
      if (vitalSigns?.bsa) return `${vitalSigns.bsa} m²`;
      const cw = vitalSigns?.weight || patient?.weight;
      const ch = vitalSigns?.height;
      const hu = vitalSigns?.height_unit || "cm";
      const val = cw && ch ? calculateBSA(cw, ch, hu) : null;
      return val ? `${val} m²` : null;
    })();
    if (pBsa) pVitals.push({ label: "BSA", value: pBsa });

    if (vitalSigns?.quicki) {
      pVitals.push({ label: "QUICKI", value: String(vitalSigns.quicki) });
    }
    if (vitalSigns?.child || vitalSigns?.child_pugh) {
      pVitals.push({ label: "Child-Pugh", value: String(vitalSigns.child || vitalSigns.child_pugh) });
    }
    if (vitalSigns?.meld) {
      pVitals.push({ label: "MELD", value: String(vitalSigns.meld) });
    }
    if (vitalSigns?.egfr) {
      pVitals.push({ label: "eGFR", value: `${vitalSigns.egfr} mL/min/1.73m²` });
    }
    if (isWaistHipEnabled() && vitalSigns?.waist && vitalSigns?.hip && vitalSigns?.waist_hip) {
      pVitals.push({ label: "Waist-Hip", value: String(vitalSigns.waist_hip) });
    }

    const pFormatRevisit = (val) => {
      if (!val) return "—";
      const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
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
      let d = String(val).includes("/")
        ? (() => {
            const p = String(val).split("/");
            return p[2]?.length === 4
              ? new Date(`${p[2]}-${p[1]}-${p[0]}`)
              : new Date(val);
          })()
        : new Date(val);
      if (isNaN(d.getTime())) return String(val);
      return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    };

    const pAgeGender = [
      patient?.age != null ? `${String(patient.age).split(".")[0]}y` : null,
      patient?.gender,
    ]
      .filter(Boolean)
      .join(", ");
    const pPatientDisplay = pAgeGender
      ? `${pPatientName} (${pAgeGender})`
      : pPatientName;

    return (
      <>
        <style>{`
          @media print {
            @page { size: ${isA5 ? "A5" : "A4"} portrait; margin: 0; }
            .premium-rx-container { width: 100% !important; margin: 0 !important; box-shadow: none !important; }
          }
        `}</style>
        <div
          className="premium-rx-container"
          id="prescription"
          style={{
            "--rx-font-scale": fontScale,
            width: isA5 ? "148mm" : "210mm",
            minHeight: isA5 ? "210mm" : "297mm",
            maxWidth: "100%",
            backgroundColor: "#fff",
            marginLeft: "auto",
            marginRight: "auto",
            padding: 0,
            fontFamily: "'Roboto', 'Arial', sans-serif",
            color: "#000",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            boxSizing: "border-box",
          }}
        >
          {/* Watermark */}
          {showBackground && (
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: isA5 ? "300px" : "380px",
                height: isA5 ? "300px" : "380px",
                zIndex: 10,
                pointerEvents: "none",
                opacity: pWatermarkOpacity,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img
                src={pWatermarkSrc}
                style={{ width: "100%", height: "auto" }}
                alt=""
              />
            </div>
          )}

          {/* HEADER — always flush (0 margin) */}
          {pHasUploadedHeader ? (
            <img
              src={headerImage}
              alt="Header"
              style={{
                width: "100%",
                height:
                  useHeaderHeight && pResolvedHeaderH > 0
                    ? `${pResolvedHeaderH}cm`
                    : "86px",
                objectFit: "fill",
                display: "block",
              }}
            />
          ) : (
            <div
              style={{
                background: "#1a1a2e",
                padding: "10px 16px 0 16px",
                position: "relative",
                zIndex: 1,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                {/* Left doctor */}
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: pFs(15),
                    }}
                  >
                    {pDoctorName}
                  </div>
                  <div
                    style={{
                      color: "#aaa",
                      fontSize: pFs(9),
                      marginTop: 2,
                      lineHeight: 1.4,
                    }}
                  >
                    {[
                      doctor?.qualification,
                      doctor?.registration_no
                        ? `Reg. No. ${doctor.registration_no}`
                        : null,
                    ]
                      .filter(Boolean)
                      .join("  ·  ")}
                  </div>
                  {(doctor?.designation || doctor?.specialty) && (
                    <div
                      style={{
                        marginTop: 6,
                        display: "inline-block",
                        background: "#e07820",
                        color: "#fff",
                        fontSize: pFs(8),
                        fontWeight: 700,
                        padding: "2px 8px",
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                      }}
                    >
                      {doctor?.designation || doctor?.specialty}
                    </div>
                  )}
                </div>
                {/* Right secondary doctor */}
                {pSecondary && (
                  <div style={{ textAlign: "right", flex: 1 }}>
                    <div
                      style={{
                        color: "#fff",
                        fontWeight: 700,
                        fontSize: pFs(14),
                      }}
                    >
                      {pSecondary.name}
                    </div>
                    <div
                      style={{
                        color: "#aaa",
                        fontSize: pFs(9),
                        marginTop: 2,
                        lineHeight: 1.4,
                      }}
                    >
                      {[
                        pSecondary.qualification,
                        pSecondary.registration_no
                          ? `Reg. No. ${pSecondary.registration_no}`
                          : null,
                      ]
                        .filter(Boolean)
                        .join("  ·  ")}
                    </div>
                    {pSecondary.designation && (
                      <div
                        style={{
                          marginTop: 6,
                          color: "#aaa",
                          fontSize: pFs(9),
                        }}
                      >
                        {pSecondary.designation}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div style={{ height: 3, background: "#e07820", marginTop: 8 }} />
            </div>
          )}

          {/* CONTENT WRAPPER — only this area respects the adjustable top/bottom/left/right margins */}
          <div
            className="premium-rx-content"
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              paddingTop: `${topMargin ?? 0}cm`,
              paddingBottom: `${bottomMargin ?? 0}cm`,
              paddingLeft: `${leftMargin ?? 0}cm`,
              paddingRight: `${rightMargin ?? 0}cm`,
              boxSizing: "border-box",
            }}
          >
            {/* PATIENT SECTION */}
            <div
              style={{
                position: "relative",
                zIndex: 1,
                margin: "10px 0 0",
                padding: "8px 12px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  flex: 1,
                }}
              >
                <div style={{ fontSize: pFs(11.5), color: "#333" }}>
                  <span style={{ color: "#1a1a2e" }}>Patient Name :</span>{" "}
                  <span style={{ fontWeight: 600 }}>{pPatientDisplay}</span>
                </div>
                <div style={{ fontSize: pFs(11.5), color: "#333" }}>
                  <span style={{ color: "#1a1a2e" }}>Date & Time :</span>{" "}
                  <span style={{ fontWeight: 600 }}>{date || "—"}</span>
                </div>
                <div style={{ fontSize: pFs(11.5), color: "#333" }}>
                  <span style={{ color: "#1a1a2e" }}>Address :</span>{" "}
                  <span style={{ fontWeight: 600 }}>
                    {patient?.address || "—"}
                  </span>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: 4,
                }}
              >
                {pBarcodeValue ? (
                  <>
                    <img
                      src={
                        barcodeDataUrl ||
                        "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                      }
                      style={{ height: 42 }}
                      alt="Barcode"
                    />
                    <div
                      style={{
                        fontSize: pFs(10),
                        fontWeight: 600,
                        color: "#333",
                        letterSpacing: "1px",
                      }}
                    >
                      ABHA/UHID - {formatAbhaForDisplay(String(pBarcodeValue))}
                    </div>
                  </>
                ) : (
                  <div
                    style={{
                      width: 140,
                      height: 38,
                      border: "1px dashed #ccc",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: pFs(10),
                      color: "#999",
                    }}
                  >
                    No UHID
                  </div>
                )}
              </div>
            </div>

            {/* VITALS + CLINICAL */}
            <div
              style={{
                marginTop: 12,
                borderTop: "1px solid #eee",
                borderBottom: "1px solid #eee",
                padding: "8px 0",
              }}
            >
              {(hasValidData(medicalHistory) ||
                pVitals.length > 0 ||
                hasValidData(symptoms) ||
                hasValidData(findings) ||
                hasValidData(observations) ||
                hasValidData(diagnosis) ||
                hasValidData(summary)) && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  {hasValidData(medicalHistory) && (
                    <div style={{ display: "flex", gap: 8, fontSize: pFs(10.5), alignItems: "baseline" }}>
                      <span
                        style={{
                          color: "#64748B",
                          width: "175px",
                          fontWeight: 700,
                          flexShrink: 0,
                          textTransform: "uppercase",
                        }}
                      >
                        {getRxHeader("MEDICAL HISTORY", "MEDICAL HISTORY", language)}
                      </span>
                      <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                      <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                        {formatMedicalHistoryList(medicalHistory)}
                      </span>
                    </div>
                  )}

                  {pVitals.length > 0 && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "baseline",
                        fontSize: pFs(10.5),
                        color: "#111827",
                        gap: "8px",
                        lineHeight: 1.6,
                      }}
                    >
                      
                      <span
                        style={{
                          flex: 1,
                          display: "inline-flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          gap: "8px",
                          fontWeight: 600,
                          color: "#111827",
                        }}
                      >
                        {pVitals.map((v, i) => (
                          <span
                            key={i}
                            style={{ display: "inline-flex", alignItems: "center" }}
                          >
                            <span style={{ textTransform: "uppercase" }}>
                              {v.label}
                            </span>
                            <span style={{ marginLeft: 4 }}>{v.value}</span>
                            {i < pVitals.length - 1 && (
                              <span style={{ marginLeft: 8, color: "#ccc" }}>|</span>
                            )}
                          </span>
                        ))}
                      </span>
                    </div>
                  )}

                  {hasValidData(symptoms) && (
                    <div style={{ display: "flex", gap: 8, fontSize: pFs(10.5), alignItems: "baseline" }}>
                      <span
                        style={{
                          color: "#64748B",
                          width: "175px",
                          fontWeight: 700,
                          flexShrink: 0,
                          textTransform: "uppercase",
                        }}
                      >
                        {getRxHeader("COMPLAINTS / SYMPTOMS", "COMPLAINTS / SYMPTOMS", language)}
                      </span>
                      <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                      <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                        {symptoms
                          .map((s) => typeof s === "object" && s !== null ? (s.symptom_name || s.symptoms || s.name || s.label || "") : s)
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </div>
                  )}

                  {hasValidData(findings) && (
                    <div style={{ display: "flex", gap: 8, fontSize: pFs(10.5), alignItems: "baseline" }}>
                      <span
                        style={{
                          color: "#64748B",
                          width: "175px",
                          fontWeight: 700,
                          flexShrink: 0,
                          textTransform: "uppercase",
                        }}
                      >
                        {getRxHeader("FINDINGS", "FINDINGS", language)}
                      </span>
                      <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                      <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                        {(Array.isArray(findings) ? findings : [findings])
                          .map((f) => typeof f === "object" && f !== null ? (f.name || f.finding || f.label || "") : f)
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </div>
                  )}

                  {hasValidData(observations) && (
                    <div style={{ display: "flex", gap: 8, fontSize: pFs(10.5), alignItems: "baseline" }}>
                      <span
                        style={{
                          color: "#64748B",
                          width: "175px",
                          fontWeight: 700,
                          flexShrink: 0,
                          textTransform: "uppercase",
                        }}
                      >
                        {getRxHeader("OBSERVATIONS", "OBSERVATIONS", language)}
                      </span>
                      <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                      <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                        {(Array.isArray(observations) ? observations : [observations])
                          .map((o) => typeof o === "object" && o !== null ? (o.name || o.observation || o.label || o.text || "") : o)
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </div>
                  )}

                  {hasValidData(diagnosis) && (
                    <div style={{ display: "flex", gap: 8, fontSize: pFs(10.5), alignItems: "baseline" }}>
                      <span
                        style={{
                          color: "#64748B",
                          width: "175px",
                          fontWeight: 700,
                          flexShrink: 0,
                          textTransform: "uppercase",
                        }}
                      >
                        {getRxHeader("DIAGNOSIS", "DIAGNOSIS", language)}
                      </span>
                      <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                      <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                        {(Array.isArray(diagnosis) ? diagnosis : [diagnosis])
                          .map((d) => typeof d === "object" && d !== null ? (d.symptomes || d.name || d.label || "") : d)
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </div>
                  )}

                  {hasValidData(summary) && (
                    <div style={{ display: "flex", gap: 8, fontSize: pFs(10.5), alignItems: "baseline" }}>
                      <span
                        style={{
                          color: "#64748B",
                          width: "175px",
                          fontWeight: 700,
                          flexShrink: 0,
                          textTransform: "uppercase",
                        }}
                      >
                        {getRxHeader("SUMMARY", "SUMMARY", language)}
                      </span>
                      <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                      <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                        {Array.isArray(summary) ? summary.join(", ") : summary}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Rx symbol */}
            <div
              style={{
                position: "relative",
                zIndex: 1,
                margin: "4px 0 0",
                fontFamily: "Times New Roman, serif",
                fontSize: pFs(26),
                fontWeight: 700,
                borderTop: "1px solid #ccc",
                paddingTop: 6,
              }}
            >
              &#8478;
            </div>

            {/* Rx TABLE */}
            <div
              style={{ position: "relative", zIndex: 1, margin: "24px 0 0" }}
            >
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr
                    style={{
                      borderTop: "1px solid #CBD5E1",
                      borderBottom: "1px solid #CBD5E1",
                    }}
                  >
                    <th
                      style={{
                        padding: "8px 6px",
                        textAlign: "left",
                        fontSize: pFs(10.5),
                        fontWeight: 600,
                        color: "#111827",
                        width: "38%",
                      }}
                    >
                      {getRxHeader("Drug name", "Drug name", language)}
                    </th>
                    <th
                      style={{
                        padding: "8px 6px",
                        textAlign: "left",
                        fontSize: pFs(10.5),
                        fontWeight: 600,
                        color: "#111827",
                        width: "16%",
                      }}
                    >
                      {getRxHeader("Dosage", "Dosage", language)}
                    </th>
                    <th
                      style={{
                        padding: "8px 6px",
                        textAlign: "left",
                        fontSize: pFs(10.5),
                        fontWeight: 600,
                        color: "#111827",
                        width: "32%",
                      }}
                    >
                      {getRxHeader("Instructions", "Instructions", language)}
                    </th>
                    <th
                      style={{
                        padding: "8px 6px",
                        textAlign: "right",
                        fontSize: pFs(10.5),
                        fontWeight: 600,
                        color: "#111827",
                        width: "14%",
                      }}
                    >
                      {getRxHeader("Duration", "Duration", language)}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {prescription?.map((med, i) => {
                    const dd = formatDuration(med.durationNumber, med.duration, language);

                    return (
                      <tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td
                          style={{
                            padding: "6px 6px",
                            verticalAlign: "top",
                          }}
                        >
                          <div style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
                            <span
                              style={{
                                fontSize: pFs(11),
                                fontWeight: 600,
                                color: "#64748B",
                                minWidth: "16px",
                                lineHeight: 1.35,
                              }}
                            >
                              {i + 1}.
                            </span>
                            <div>
                              <div
                                style={{
                                  fontSize: pFs(11),
                                  fontWeight: 700,
                                  color: "#111827",
                                  lineHeight: 1.3,
                                }}
                              >
                                {med.type ? `${med.type.toUpperCase()}. ` : ""}
                                {med.drug_name?.toUpperCase()}
                              </div>
                              {med.composition_name && (
                                <div
                                  style={{
                                    fontSize: pFs(9.5),
                                    color: "#64748B",
                                    marginTop: 2,
                                    fontWeight: 400,
                                    lineHeight: 1.25,
                                  }}
                                >
                                  {med.composition_name}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td
                          style={{
                            padding: "6px 6px",
                            verticalAlign: "top",
                            fontSize: pFs(11),
                            color: "#1e293b",
                            fontWeight: 600,
                          }}
                        >
                          {getMedicineDosage(med, language)}
                        </td>
                        <td
                          style={{
                            padding: "6px 6px",
                            verticalAlign: "top",
                            fontSize: pFs(11),
                          }}
                        >
                          {renderInstructionColumnContent(med, language)}
                        </td>
                        <td
                          style={{
                            padding: "6px 6px",
                            verticalAlign: "top",
                            fontSize: pFs(11),
                            color: "#111827",
                            textAlign: "right",
                            fontWeight: 600,
                          }}
                        >
                          {dd}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {medicinalNote && (
                <div style={{ marginTop: 8, fontSize: pFs(11), color: "#475569" }}>
                  <span style={{ fontWeight: 700, color: "#111827" }}>Medicine Note: </span>
                  {translateClinicalText(typeof medicinalNote === "object" ? (medicinalNote.note || "") : medicinalNote, language)}
                </div>
              )}
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                fontSize: 12,
                marginTop: "24px",
                marginBottom: "20px",
              }}
            >
              {hasValidData(investigations) && (
                <div style={{ display: "flex", gap: 8, fontSize: pFs(10.5), alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#64748B",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("INVESTIGATIONS", "INVESTIGATIONS", language)}
                  </span>
                  <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                  <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                    {investigations.map(formatInvestigation).join(", ")}
                  </span>
                </div>
              )}
              {((revisit && revisit !== "No Follow Up" && revisit !== "—") || followupNote) && (
                <div style={{ display: "flex", gap: 8, fontSize: pFs(10.5), alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#64748B",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("NEXT VISIT", "NEXT VISIT", language)}
                  </span>
                  <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                  <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                    {revisit && revisit !== "No Follow Up" && revisit !== "—" ? formatDateWithDay(revisit, new Date(), language) : ""}
                    {followupNote ? (revisit && revisit !== "No Follow Up" && revisit !== "—" ? ` (${translateClinicalText(followupNote, language)})` : translateClinicalText(followupNote, language)) : ""}
                  </span>
                </div>
              )}
              {hasValidData(advice) && (
                <div style={{ display: "flex", gap: 8, fontSize: pFs(10.5), alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#64748B",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("ADVICE", "ADVICE", language)}
                  </span>
                  <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: "#111827",
                      whiteSpace: "pre-wrap",
                      flex: 1,
                    }}
                  >
                    {formatText(advice, "en")}
                  </span>
                </div>
              )}
              {hasValidData(instruction) && (
                <div style={{ display: "flex", gap: 8, fontSize: pFs(10.5), alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#64748B",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("INSTRUCTIONS", "INSTRUCTIONS", language)}
                  </span>
                  <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: "#111827",
                      whiteSpace: "pre-wrap",
                      flex: 1,
                    }}
                  >
                    {formatText(instruction, language)}
                  </span>
                </div>
              )}
              {hasValidData(tests) && (
                <div style={{ display: "flex", gap: 8, fontSize: pFs(10.5), alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#64748B",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("LAB TESTS", "LAB TESTS", language)}
                  </span>
                  <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: "#111827",
                      whiteSpace: "pre-wrap",
                      flex: 1,
                    }}
                  >
                    {formatText(tests)}
                  </span>
                </div>
              )}
            </div>

            {/* BOTTOM SECTION */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                marginTop: "auto",
              }}
            >
              {pQrValue ? (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      padding: 2,
                      border: "1px solid #cbd5e1",
                      borderRadius: 4,
                      backgroundColor: "#fff",
                    }}
                  >
                    <QRCodeSVG
                      value={String(pQrValue)}
                      size={64}
                      level="L"
                      includeMargin={false}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: "10px",
                      color: "#6b7280",
                      lineHeight: 1.4,
                    }}
                  >
                    <div style={{ fontWeight: 600, color: "#475569" }}>
                      Scan the QR every time
                    </div>
                    <div style={{ fontWeight: 600, color: "#475569" }}>
                      you visit your doctor.
                    </div>
                    <div
                      style={{
                        fontWeight: 700,
                        marginTop: 3,
                        color: "#2563eb",
                      }}
                    >
                      welldonehealth.in
                    </div>
                  </div>
                </div>
              ) : (
                <div />
              )}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: 4,
                }}
              >
                {signature && (
                  <img
                    src={signature}
                    style={{
                      width: 60,
                      height: 45,
                      objectFit: "contain",
                      marginBottom: 2,
                    }}
                    alt="Signature"
                  />
                )}
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: pFs(14),
                    color: "#111827",
                  }}
                >
                  {pDoctorNameUpper}
                </div>
                {doctor?.registration_no && (
                  <div style={{ fontSize: pFs(10.5), color: "#6b7280" }}>
                    (Reg No : {doctor.registration_no})
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <UnifiedFooter
            fs={pFs}
            clinicDetails={clinicDetails}
            customFooter={
              pHasUploadedFooter ? (
                <img
                  src={footerImage}
                  alt="Footer"
                  style={{
                    width: "100%",
                    height:
                      useFooterHeight && pResolvedFooterH > 0
                        ? `${pResolvedFooterH}cm`
                        : "80px",
                    objectFit: "fill",
                    display: "block",
                  }}
                />
              ) : null
            }
          />
        </div>
      </>
    );
  }

  if (format === "modern") {
    const mFs = (n) => `${n * fontScale}px`;
    const mDoctorName =
      `Dr. ${[doctor?.first_name, doctor?.middle_name, doctor?.last_name].filter(Boolean).join(" ")}`.trim();
    const mDoctorNameUpper = mDoctorName.toUpperCase();
    const mPatientName =
      [
        patient?.prefix ? mapPatientPrefix[patient?.prefix] : "",
        patient?.first_name ?? "",
        patient?.middle_name ?? "",
        patient?.last_name ?? "",
      ]
        .filter(Boolean)
        .join(" ")
        .trim() || "—";
    const mQrValue =
      patient?.public_url && String(patient.public_url).startsWith("http")
        ? patient.public_url
        : patient?.id
          ? `https://welldonehealth.in/patient/${patient.id}`
          : null;
    const mBarcodeValue = barcodeValue;
    const mResolvedHeaderH = Math.max(0, Number(headerHeight) || 0);
    const mResolvedFooterH = Math.max(0, Number(footerHeight) || 0);
    const mHasUploadedHeader = Boolean(headerImage);
    const mHasUploadedFooter = Boolean(footerImage);
    const mWatermarkSrc =
      backgroundGraphics && useCustomWatermark
        ? typeof backgroundGraphics === "object"
          ? URL.createObjectURL(backgroundGraphics)
          : backgroundGraphics
        : defaultWatermark;
    const mWatermarkOpacity = (watermarkIntensity ?? 50) / 100;
    const mClinicAddress =
      clinicDetails?.owner_details_address?.address ||
      clinicDetails?.address ||
      "";
    const mClinicPhone =
      clinicDetails?.owner_details_address?.public_contact ||
      clinicDetails?.contact ||
      "";

    const mVitals = [
      {
        label: "Weight",
        value: (vitalSigns?.weight || patient?.weight)
          ? `${vitalSigns?.weight || patient?.weight} ${vitalSigns?.weight_unit || "kg"}`
          : null,
      },
      {
        label: "Temp",
        value: vitalSigns?.temperature ? `${vitalSigns.temperature}°F` : null,
      },
      {
        label: "Height",
        value: vitalSigns?.height
          ? `${vitalSigns.height} ${vitalSigns.height_unit || "ft"}`
          : null,
      },
      {
        label: "Pulse",
        value: vitalSigns?.pulse ? `${vitalSigns.pulse} bpm` : null,
      },
      {
        label: "RR",
        value: vitalSigns?.respiratory_rate
          ? `${vitalSigns.respiratory_rate} bpm`
          : null,
      },
      {
        label: "BP",
        value:
          vitalSigns?.low_bp && vitalSigns?.high_bp
            ? `${vitalSigns.high_bp}/${vitalSigns.low_bp}`
            : null,
      },
      { label: "SPO2", value: vitalSigns?.spo2 ? `${vitalSigns.spo2}%` : null },
      {
        label: "Glucose",
        value: vitalSigns?.glucose_level
          ? `${vitalSigns.glucose_level} mg/dl`
          : null,
      },
      {
        label: "Blood Grp",
        value: vitalSigns?.blood_group
          ? String(vitalSigns.blood_group).toUpperCase()
          : null,
      },
      {
        label: "Head Circ",
        value: vitalSigns?.head_circumference
          ? `${vitalSigns.head_circumference}`
          : null,
      },
      { label: "LMP", value: vitalSigns?.lmp ? `${vitalSigns.lmp}` : null },
      { label: "EDO", value: vitalSigns?.edo ? `${vitalSigns.edo}` : null },
      {
        label: "BMI",
        value: (() => {
          const cw = vitalSigns?.weight || patient?.weight;
          const ch = vitalSigns?.height;
          const hu = vitalSigns?.height_unit || "cm";
          return cw && ch ? calculateBMI(cw, ch, hu) : null;
        })(),
      },
      {
        label: "BSA",
        value: (() => {
          if (vitalSigns?.bsa) return `${vitalSigns.bsa} m²`;
          const cw = vitalSigns?.weight || patient?.weight;
          const ch = vitalSigns?.height;
          const hu = vitalSigns?.height_unit || "cm";
          const val = cw && ch ? calculateBSA(cw, ch, hu) : null;
          return val ? `${val} m²` : null;
        })(),
      },
      {
        label: "QUICKI",
        value: vitalSigns?.quicki ? String(vitalSigns.quicki) : null,
      },
      {
        label: "Child-Pugh",
        value: (vitalSigns?.child || vitalSigns?.child_pugh) ? String(vitalSigns.child || vitalSigns.child_pugh) : null,
      },
      {
        label: "MELD",
        value: vitalSigns?.meld ? String(vitalSigns.meld) : null,
      },
      {
        label: "eGFR",
        value: vitalSigns?.egfr ? `${vitalSigns.egfr} mL/min/1.73m²` : null,
      },
      {
        label: "Waist-Hip",
        value: (isWaistHipEnabled() && vitalSigns?.waist && vitalSigns?.hip && vitalSigns?.waist_hip) ? String(vitalSigns.waist_hip) : null,
      },
    ].filter((v) => v.value !== null);

    const mFormatRevisit = (val) => {
      if (!val) return "—";
      const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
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
      let d = String(val).includes("/")
        ? (() => {
            const p = String(val).split("/");
            return p[2]?.length === 4
              ? new Date(`${p[2]}-${p[1]}-${p[0]}`)
              : new Date(val);
          })()
        : new Date(val);
      if (isNaN(d.getTime())) return String(val);
      return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    };

    return (
      <>
        <style>{`
          @media print {
            @page { size: ${isA5 ? "A5" : "A4"} portrait; margin: 0; }
            .modern-rx-container { width: 100% !important; margin: 0 !important; box-shadow: none !important; }
          }
        `}</style>
        <div
          className="modern-rx-container"
          style={{
            "--rx-font-scale": fontScale,
            width: isA5 ? "148mm" : "210mm",
            minHeight: isA5 ? "210mm" : "297mm",
            maxWidth: "100%",
            backgroundColor: "#fff",
            marginLeft: "auto",
            marginRight: "auto",
            padding: 0,
            fontFamily: "'Roboto', 'Arial', sans-serif",
            color: "#000",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            boxSizing: "border-box",
          }}
        >
          {showBackground && (
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: isA5 ? "300px" : "380px",
                height: isA5 ? "300px" : "380px",
                zIndex: 10,
                pointerEvents: "none",
                opacity: mWatermarkOpacity,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img
                src={mWatermarkSrc}
                style={{ width: "100%", height: "auto" }}
                alt=""
              />
            </div>
          )}
          {mHasUploadedHeader ? (
            <img
              src={headerImage}
              alt="Header"
              style={{
                width: "100%",
                height:
                  useHeaderHeight && mResolvedHeaderH > 0
                    ? `${mResolvedHeaderH}cm`
                    : "86px",
                objectFit: "fill",
                display: "block",
              }}
            />
          ) : (
            <div
              style={{
                background: "#114D4B",
                padding: "16px 24px",
                position: "relative",
                zIndex: 1,
              }}
            >
              <div
                style={{
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: mFs(16),
                  lineHeight: 1.2,
                }}
              >
                {mDoctorName}
              </div>
            </div>
          )}

          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              paddingTop: `${topMargin ?? 0}cm`,
              paddingBottom: `${bottomMargin ?? 0}cm`,
              paddingLeft: `${leftMargin ?? 0}cm`,
              paddingRight: `${rightMargin ?? 0}cm`,
              boxSizing: "border-box",
            }}
          >
            {/* Patient Details */}
            <div
              style={{
                position: "relative",
                zIndex: 1,
                margin: "16px 0 0",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <div style={{ fontSize: mFs(11), color: "#333" }}>
                  <span style={{ color: "#64748B" }}>Patient Name : </span>
                  <span style={{ fontWeight: 600 }}>{mPatientName}</span>
                </div>
                <div style={{ fontSize: mFs(11), color: "#333" }}>
                  <span style={{ color: "#64748B" }}>Age / Gender : </span>
                  <span style={{ fontWeight: 600 }}>
                    {[
                      patient?.age != null
                        ? `${String(patient.age).split(".")[0]} yrs`
                        : null,
                      patient?.gender
                        ? patient.gender.charAt(0).toUpperCase() +
                          patient.gender.slice(1)
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" / ") || "—"}
                  </span>
                </div>
                <div style={{ fontSize: mFs(11), color: "#333" }}>
                  <span style={{ color: "#64748B" }}>Address : </span>
                  <span style={{ fontWeight: 600 }}>
                    {patient?.address || "—"}
                  </span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: 6,
                }}
              >
                <div
                  style={{
                    fontSize: mFs(12),
                    fontWeight: 600,
                    color: "#111827",
                  }}
                >
                  Date - {date || "—"}
                </div>
                {mBarcodeValue ? (
                  <>
                    <img
                      src={
                        barcodeDataUrl ||
                        "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                      }
                      style={{ height: 40 }}
                      alt="Barcode"
                    />
                    <div
                      style={{
                        fontSize: mFs(9.5),
                        fontWeight: 600,
                        color: "#4B5563",
                        letterSpacing: "1px",
                      }}
                    >
                      ABHA/UHID - {formatAbhaForDisplay(String(mBarcodeValue))}
                    </div>
                  </>
                ) : (
                  <div
                    style={{
                      width: 180,
                      height: 40,
                      border: "1.5px dashed #CBD5E1",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: mFs(9.5),
                      color: "#94A3B8",
                    }}
                  >
                    UHID not linked
                  </div>
                )}
              </div>
            </div>

            {/* Clinical & Vitals Details */}
            {(hasValidData(medicalHistory) ||
              mVitals.length > 0 ||
              hasValidData(symptoms) ||
              hasValidData(findings) ||
              hasValidData(observations) ||
              hasValidData(diagnosis) ||
              hasValidData(summary)) && (
              <div
                style={{
                  position: "relative",
                  zIndex: 1,
                  margin: "16px 0 0",
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  fontSize: 12,
                }}
              >
                {hasValidData(medicalHistory) && (
                  <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                    <span
                      style={{
                        color: "#6B7280",
                        width: "175px",
                        fontWeight: 700,
                        flexShrink: 0,
                        textTransform: "uppercase",
                      }}
                    >
                      {getRxHeader("MEDICAL HISTORY", "MEDICAL HISTORY", language)}
                    </span>
                    <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                    <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                      {formatMedicalHistoryList(medicalHistory, language)}
                    </span>
                  </div>
                )}

                {mVitals.length > 0 && (
                  <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                    
                    <span
                      style={{
                        fontWeight: 600,
                        color: "#111827",
                        flex: 1,
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "baseline",
                        gap: "12px",
                        rowGap: "4px",
                      }}
                    >
                      {mVitals.map((v, idx) => (
                        <span key={idx} style={{ display: "inline-flex", gap: "4px", alignItems: "baseline" }}>
                          <span style={{ color: "#64748B", fontWeight: 600, fontSize: "11px", textTransform: "uppercase" }}>
                            {v.label}
                          </span>
                          <span style={{ color: "#111827", fontWeight: 600 }}>
                            {v.value}
                          </span>
                        </span>
                      ))}
                    </span>
                  </div>
                )}

                {hasValidData(symptoms) && (
                  <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                    <span
                      style={{
                        color: "#6B7280",
                        width: "175px",
                        fontWeight: 700,
                        flexShrink: 0,
                        textTransform: "uppercase",
                      }}
                    >
                      {getRxHeader("COMPLAINTS / SYMPTOMS", "COMPLAINTS / SYMPTOMS", language)}
                    </span>
                    <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                    <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                      {symptoms
                        .map((s) => typeof s === "object" && s !== null ? (s.symptom_name || s.symptoms || s.name || s.label || "") : s)
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </div>
                )}

                {hasValidData(findings) && (
                  <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                    <span
                      style={{
                        color: "#6B7280",
                        width: "175px",
                        fontWeight: 700,
                        flexShrink: 0,
                        textTransform: "uppercase",
                      }}
                    >
                      {getRxHeader("FINDINGS", "FINDINGS", language)}
                    </span>
                    <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                    <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                      {(Array.isArray(findings) ? findings : [findings])
                        .map((f) => typeof f === "object" && f !== null ? (f.name || f.finding || f.label || "") : f)
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </div>
                )}

                {hasValidData(observations) && (
                  <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                    <span
                      style={{
                        color: "#6B7280",
                        width: "175px",
                        fontWeight: 700,
                        flexShrink: 0,
                        textTransform: "uppercase",
                      }}
                    >
                      {getRxHeader("OBSERVATIONS", "OBSERVATIONS", language)}
                    </span>
                    <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                    <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                      {(Array.isArray(observations) ? observations : [observations])
                        .map((o) => typeof o === "object" && o !== null ? (o.name || o.observation || o.label || o.text || "") : o)
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </div>
                )}

                {hasValidData(diagnosis) && (
                  <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                    <span
                      style={{
                        color: "#6B7280",
                        width: "175px",
                        fontWeight: 700,
                        flexShrink: 0,
                        textTransform: "uppercase",
                      }}
                    >
                      {getRxHeader("DIAGNOSIS", "DIAGNOSIS", language)}
                    </span>
                    <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                    <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                      {(Array.isArray(diagnosis) ? diagnosis : [diagnosis])
                        .map((d) => typeof d === "object" && d !== null ? (d.symptomes || d.name || d.label || "") : d)
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </div>
                )}

                {hasValidData(summary) && (
                  <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                    <span
                      style={{
                        color: "#6B7280",
                        width: "175px",
                        fontWeight: 700,
                        flexShrink: 0,
                        textTransform: "uppercase",
                      }}
                    >
                      {getRxHeader("SUMMARY", "SUMMARY", language)}
                    </span>
                    <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                    <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                      {Array.isArray(summary) ? summary.join(", ") : summary}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Rx Table */}
            {prescription?.length > 0 && (
              <div
                style={{ position: "relative", zIndex: 1, margin: "24px 0 0" }}
              >
                <div
                  style={{
                    fontSize: mFs(28),
                    fontWeight: 700,
                    fontFamily: "serif",
                    marginBottom: 8,
                    color: "#111827",
                  }}
                >
                  ℞
                </div>{" "}
                <br></br>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr
                      style={{
                        borderTop: "1px solid #E2E8F0",
                        borderBottom: "1px solid #E2E8F0",
                      }}
                    >
                      <th
                        style={{
                          padding: "6px 8px",
                          textAlign: "left",
                          fontSize: mFs(11),
                          color: "#111827",
                          fontWeight: 600,
                          width: "38%",
                        }}
                      >
                        {getRxHeader("Drug Name", "Drug Name", language)}
                      </th>
                      <th
                        style={{
                          padding: "6px 8px",
                          textAlign: "left",
                          fontSize: mFs(11),
                          color: "#111827",
                          fontWeight: 600,
                          width: "16%",
                        }}
                      >
                        {getRxHeader("Dosage", "Dosage", language)}
                      </th>
                      <th
                        style={{
                          padding: "6px 8px",
                          textAlign: "left",
                          fontSize: mFs(11),
                          color: "#111827",
                          fontWeight: 600,
                          width: "32%",
                        }}
                      >
                        {getRxHeader("Instructions", "Instructions", language)}
                      </th>
                      <th
                        style={{
                          padding: "6px 8px",
                          textAlign: "right",
                          fontSize: mFs(11),
                          color: "#111827",
                          fontWeight: 600,
                          width: "14%",
                        }}
                      >
                        {getRxHeader("Duration", "Duration", language)}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {prescription.map((med, idx) => {
                      const dd = formatDuration(
                        med.durationNumber,
                        med.duration,
                        language
                      );
                      return (
                        <tr
                          key={idx}
                          style={{ borderBottom: "1px solid #F1F5F9" }}
                        >
                          <td
                            style={{ padding: "6px 8px", verticalAlign: "top" }}
                          >
                            <div style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
                              <span
                                style={{
                                  fontSize: mFs(11.5),
                                  color: "#64748b",
                                  fontWeight: 600,
                                  minWidth: "16px",
                                  lineHeight: 1.35,
                                }}
                              >
                                {idx + 1}.
                              </span>
                              <div>
                                <div
                                  style={{
                                    fontWeight: 700,
                                    fontSize: mFs(11.5),
                                    color: "#111827",
                                    lineHeight: 1.3,
                                  }}
                                >
                                  {med.type ? `${med.type.toUpperCase()}. ` : ""}
                                  {med.drug_name?.toUpperCase()}
                                </div>
                                {med.composition_name && (
                                  <div
                                    style={{
                                      fontSize: mFs(10),
                                      color: "#64748B",
                                      marginTop: 2,
                                      lineHeight: 1.25,
                                    }}
                                  >
                                    {med.composition_name}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td
                            style={{
                              padding: "6px 8px",
                              verticalAlign: "top",
                              fontSize: mFs(11.5),
                              fontWeight: 600,
                              color: "#1e293b",
                            }}
                          >
                            {getMedicineDosage(med, language)}
                          </td>
                          <td
                            style={{
                              padding: "6px 8px",
                              verticalAlign: "top",
                              fontSize: mFs(11.5),
                            }}
                          >
                            {renderInstructionColumnContent(med, language)}
                          </td>
                          <td
                            style={{
                              padding: "6px 8px",
                              verticalAlign: "top",
                              fontSize: mFs(11.5),
                              fontWeight: 600,
                              color: "#111827",
                              textAlign: "right",
                            }}
                          >
                            {dd}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {medicinalNote && (
                  <div style={{ marginTop: 8, fontSize: mFs(11), color: "#475569" }}>
                    <span style={{ fontWeight: 700, color: "#111827" }}>{getRxHeader("Medicine Note", "Medicine Note", language)}: </span>
                    {translateClinicalText(typeof medicinalNote === "object" ? (medicinalNote.note || "") : medicinalNote, language)}
                  </div>
                )}
              </div>
            )}

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                fontSize: 12,
                marginTop: "24px",
                marginBottom: "20px",
              }}
            >
              {hasValidData(investigations) && (
                <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("INVESTIGATIONS", "INVESTIGATIONS", language)}
                  </span>
                  <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                  <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                    {investigations.map(formatInvestigation).join(", ")}
                  </span>
                </div>
              )}
              {((revisit && revisit !== "No Follow Up" && revisit !== "—") || followupNote) && (
                <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("NEXT VISIT", "NEXT VISIT", language)}
                  </span>
                  <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                  <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                    {revisit && revisit !== "No Follow Up" && revisit !== "—" ? formatDateWithDay(revisit, new Date(), language) : ""}
                    {followupNote ? (revisit && revisit !== "No Follow Up" && revisit !== "—" ? ` (${translateClinicalText(followupNote, language)})` : translateClinicalText(followupNote, language)) : ""}
                  </span>
                </div>
              )}
              {hasValidData(advice) && (
                <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("ADVICE", "ADVICE", language)}
                  </span>
                  <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: "#111827",
                      whiteSpace: "pre-wrap",
                      flex: 1,
                    }}
                  >
                    {formatText(advice, "en")}
                  </span>
                </div>
              )}
              {hasValidData(instruction) && (
                <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("INSTRUCTIONS", "INSTRUCTIONS", language)}
                  </span>
                  <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: "#111827",
                      whiteSpace: "pre-wrap",
                      flex: 1,
                    }}
                  >
                    {formatText(instruction, language)}
                  </span>
                </div>
              )}
              {hasValidData(tests) && (
                <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("LAB TESTS", "LAB TESTS", language)}
                  </span>
                  <span style={{ color: "#64748B", fontWeight: 700 }}>:</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: "#111827",
                      whiteSpace: "pre-wrap",
                      flex: 1,
                    }}
                  >
                    {formatText(tests)}
                  </span>
                </div>
              )}
            </div>

            {/* BOTTOM SECTION */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                marginTop: "auto",
                paddingBottom: 16,
              }}
            >
              {mQrValue ? (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      padding: 2,
                      border: "1px solid #cbd5e1",
                      borderRadius: 4,
                      backgroundColor: "#fff",
                    }}
                  >
                    <QRCodeSVG
                      value={String(mQrValue)}
                      size={64}
                      level="L"
                      includeMargin={false}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: "10px",
                      color: "#6b7280",
                      lineHeight: 1.4,
                    }}
                  >
                    <div style={{ fontWeight: 600, color: "#475569" }}>
                      Scan the QR every time
                    </div>
                    <div style={{ fontWeight: 600, color: "#475569" }}>
                      you visit your doctor.
                    </div>
                    <div
                      style={{
                        fontWeight: 700,
                        marginTop: 3,
                        color: "#2563eb",
                      }}
                    >
                      welldonehealth.in
                    </div>
                  </div>
                </div>
              ) : (
                <div />
              )}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: 4,
                }}
              >
                {signature && (
                  <img
                    src={signature}
                    style={{
                      width: 60,
                      height: 45,
                      objectFit: "contain",
                      marginBottom: 2,
                    }}
                    alt="Signature"
                  />
                )}
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: mFs(14),
                    color: "#111827",
                  }}
                >
                  {mDoctorNameUpper || mDoctorName}
                </div>
                {doctor?.registration_no && (
                  <div style={{ fontSize: mFs(10.5), color: "#6b7280" }}>
                    (Reg No : {doctor.registration_no})
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <div style={{ position: "relative", zIndex: 1, marginTop: "auto" }}>
            <UnifiedFooter
              fs={mFs}
              clinicDetails={clinicDetails}
              customFooter={
                mHasUploadedFooter ? (
                  <img
                    src={footerImage}
                    alt="Footer"
                    style={{
                      width: "100%",
                      height:
                        useFooterHeight && mResolvedFooterH > 0
                          ? `${mResolvedFooterH}cm`
                          : "80px",
                      objectFit: "fill",
                      display: "block",
                    }}
                  />
                ) : null
              }
            />
          </div>
        </div>
      </>
    );
  }

  if (format === "minimal") {
    const mFs = (n) => `${n * fontScale}px`;
    const mDoctorName =
      `DR. ${[doctor?.first_name, doctor?.middle_name, doctor?.last_name].filter(Boolean).join(" ")}`.trim();
    const mPatientName =
      [
        patient?.prefix ? mapPatientPrefix[patient?.prefix] : "",
        patient?.first_name ?? "",
        patient?.middle_name ?? "",
        patient?.last_name ?? "",
      ]
        .filter(Boolean)
        .join(" ")
        .trim() || "—";
    const mAgeGender =
      [
        patient?.gender,
        patient?.age != null
          ? `${String(patient.age).split(".")[0]} years`
          : null,
      ]
        .filter(Boolean)
        .join(", ") || "—";
    const mQrValue =
      patient?.public_url && String(patient.public_url).startsWith("http")
        ? patient.public_url
        : patient?.id
          ? `https://welldonehealth.in/patient/${patient.id}`
          : null;
    const mBarcodeValue = barcodeValue;
    const mWatermarkSrc =
      backgroundGraphics && useCustomWatermark
        ? typeof backgroundGraphics === "object"
          ? URL.createObjectURL(backgroundGraphics)
          : backgroundGraphics
        : defaultWatermark;
    const mWatermarkOpacity = (watermarkIntensity ?? 50) / 100;
    const mClinicName =
      clinicDetails?.establishment_name ||
      clinicDetails?.name ||
      clinicDetails?.clinic_name ||
      "";
    const mClinicAddress =
      clinicDetails?.owner_details_address?.address ||
      clinicDetails?.address ||
      "";
    const mClinicPhone =
      clinicDetails?.owner_details_address?.public_contact ||
      clinicDetails?.contact ||
      "";
    const mHasUploadedFooter = Boolean(footerImage);
    const mResolvedFooterH = Math.max(0, Number(footerHeight) || 0);

    const mVitals = [];
    if (vitalSigns?.weight || patient?.weight)
      mVitals.push(
        `Weight  ${vitalSigns?.weight || patient?.weight} ${vitalSigns?.weight_unit || "kg"}`,
      );
    if (vitalSigns?.temperature)
      mVitals.push(`Temp  ${vitalSigns.temperature}°F`);
    if (vitalSigns?.height)
      mVitals.push(
        `Height  ${vitalSigns.height} ${vitalSigns.height_unit || "ft"}`,
      );
    if (vitalSigns?.pulse) mVitals.push(`Pulse  ${vitalSigns.pulse}bpm`);
    if (vitalSigns?.respiratory_rate)
      mVitals.push(`RR  ${vitalSigns.respiratory_rate} bpm`);
    if (vitalSigns?.low_bp && vitalSigns?.high_bp)
      mVitals.push(
        `Bp  ${vitalSigns.high_bp}/${vitalSigns.low_bp}${vitalSigns?.bp_position ? ` (${vitalSigns.bp_position.charAt(0).toUpperCase() + vitalSigns.bp_position.slice(1)})` : ""}`,
      );
    if (vitalSigns?.spo2) mVitals.push(`Spo2  ${vitalSigns.spo2}%`);
    if (vitalSigns?.glucose_level)
      mVitals.push(`Glucose  ${vitalSigns.glucose_level} mg/dl`);
    if (vitalSigns?.blood_group)
      mVitals.push(
        `Blood grp  ${String(vitalSigns.blood_group).toUpperCase()}`,
      );
    if (vitalSigns?.head_circumference)
      mVitals.push(`Head Circ  ${vitalSigns.head_circumference}`);
    if (vitalSigns?.lmp) mVitals.push(`LMP  ${vitalSigns.lmp}`);
    if (vitalSigns?.edo) mVitals.push(`EDO  ${vitalSigns.edo}`);
    const mBmi = (() => {
      const cw = vitalSigns?.weight || patient?.weight;
      const ch = vitalSigns?.height;
      const hu = vitalSigns?.height_unit || "cm";
      return cw && ch ? calculateBMI(cw, ch, hu) : null;
    })();
    if (mBmi) mVitals.push(`bmi  ${mBmi}`);

    const mFormatRevisit = (val) => {
      if (!val) return "—";
      const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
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
      let d = String(val).includes("/")
        ? (() => {
            const p = String(val).split("/");
            return p[2]?.length === 4
              ? new Date(`${p[2]}-${p[1]}-${p[0]}`)
              : new Date(val);
          })()
        : new Date(val);
      if (isNaN(d.getTime())) return String(val);
      return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    };

    return (
      <>
        <style>{`
          @media print {
            @page { size: ${isA5 ? "A5" : "A4"} portrait; margin: 0; }
            .minimal-rx-container { width: 100% !important; margin: 0 !important; border: none !important; box-shadow: none !important; }
          }
        `}</style>
        <div
          className="minimal-rx-container"
          id="prescription"
          style={{
            "--rx-font-scale": fontScale,
            width: isA5 ? "148mm" : "210mm",
            minHeight: isA5 ? "210mm" : "297mm",
            maxWidth: "100%",
            backgroundColor: "#fff",
            marginLeft: "auto",
            marginRight: "auto",
            paddingTop: `${topMargin ?? 0}cm`,
            paddingBottom: `${bottomMargin ?? 0}cm`,
            paddingLeft: `${leftMargin ?? 0}cm`,
            paddingRight: `${rightMargin ?? 0}cm`,
            fontFamily: "'Roboto', 'Arial', sans-serif",
            color: "#000",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            boxSizing: "border-box",
          }}
        >
          {/* Watermark */}
          {showBackground && (
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: isA5 ? "300px" : "380px",
                height: isA5 ? "300px" : "380px",
                zIndex: 10,
                pointerEvents: "none",
                opacity: mWatermarkOpacity,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img
                src={mWatermarkSrc}
                style={{ width: "100%", height: "auto" }}
                alt=""
              />
            </div>
          )}

          {/* Doctor name — always plain text, no colored header */}
          <div
            style={{
              position: "relative",
              zIndex: 1,
              paddingBottom: 8,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: mFs(16) }}>
                {mDoctorName}
              </div>
              {doctor?.registration_no && (
                <div style={{ fontSize: mFs(12), color: "#333", marginTop: 1 }}>
                  (Reg No : {doctor.registration_no})
                </div>
              )}
            </div>
            {globalClinicName && (
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    fontSize: mFs(16),
                    fontWeight: 800,
                    color: "#000",
                    textTransform: "uppercase",
                  }}
                >
                  {globalClinicName}
                </div>
              </div>
            )}
          </div>

          {/* Patient Info + Barcode */}
          <div
            style={{
              position: "relative",
              zIndex: 1,
              marginTop: 14,
              paddingBottom: 10,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: mFs(12) }}>
                Patient Name : {mPatientName}
              </div>
              <div style={{ fontSize: mFs(11), marginTop: 3 }}>
                {mAgeGender}
              </div>
              <div style={{ fontSize: mFs(11), marginTop: 3 }}>
                Date : {date || "—"}
              </div>
              {vitalSigns?.referred_by && (
                <div style={{ fontSize: mFs(11), marginTop: 3 }}>
                  Referred By : {vitalSigns.referred_by}
                </div>
              )}
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: 3,
                minWidth: 170,
              }}
            >
              {mBarcodeValue ? (
                <>
                  <img
                    className="barcode-img"
                    src={
                      barcodeDataUrl ||
                      "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                    }
                    style={{ height: 42 }}
                    alt="Barcode"
                  />
                  <div
                    style={{
                      fontSize: mFs(9),
                      fontWeight: 600,
                      color: "#4B5563",
                      letterSpacing: "1px",
                      marginTop: 4,
                    }}
                  >
                    UHID - {formatAbhaForDisplay(String(mBarcodeValue))}
                  </div>
                </>
              ) : (
                <div
                  style={{
                    width: 170,
                    height: 44,
                    border: "1px dashed #aaa",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: mFs(9),
                    color: "#999",
                  }}
                >
                  UHID not linked
                </div>
              )}
            </div>
          </div>

          {/* Pre-Rx Clinical Details */}
          {(hasValidData(medicalHistory) ||
            mVitals.length > 0 ||
            hasValidData(symptoms) ||
            hasValidData(findings) ||
            hasValidData(observations) ||
            hasValidData(diagnosis) ||
            hasValidData(summary)) && (
            <div
              style={{
                position: "relative",
                zIndex: 1,
                marginTop: 4,
                marginBottom: 0,
                paddingTop: 4,
                paddingBottom: 4,
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              {hasValidData(medicalHistory) && (
                <div style={{ fontSize: mFs(11) }}>
                  <span style={{ fontWeight: 600 }}>{getRxHeader("Medical History", "Medical History", language)} : </span>
                  {formatMedicalHistoryList(medicalHistory)}
                </div>
              )}

              {vitals.length > 0 && (
                <div
                  style={{
                    fontSize: mFs(11),
                    lineHeight: 1.7,
                  }}
                >
                  
                  {vitals.map((v, i) => (
                    <React.Fragment key={i}>
                      <span>{typeof v === "object" && v !== null ? `${v.label || ""} : ${v.value || ""}` : v}</span>
                      {i < vitals.length - 1 && (
                        <span style={{ margin: "0 8px", color: "#888" }}>|</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}

              {hasValidData(symptoms) && (
                <div style={{ fontSize: mFs(11) }}>
                  <span style={{ fontWeight: 600 }}>{getRxHeader("Complaints / Symptoms", "Complaints / Symptoms", language)} : </span>
                  {symptoms
                    .map((s) => typeof s === "object" && s !== null ? (s.symptom_name || s.symptoms || s.name || s.label || "") : s)
                    .filter(Boolean)
                    .join(", ")}
                </div>
              )}

              {hasValidData(findings) && (
                <div style={{ fontSize: mFs(11) }}>
                  <span style={{ fontWeight: 600 }}>{getRxHeader("Findings", "Findings", language)} : </span>
                  {(Array.isArray(findings) ? findings : [findings])
                    .map((f) => typeof f === "object" && f !== null ? (f.name || f.finding || f.label || "") : f)
                    .filter(Boolean)
                    .join(", ")}
                </div>
              )}

              {hasValidData(observations) && (
                <div style={{ fontSize: mFs(11) }}>
                  <span style={{ fontWeight: 600 }}>{getRxHeader("Observations", "Observations", language)} : </span>
                  {(Array.isArray(observations) ? observations : [observations])
                    .map((o) => typeof o === "object" && o !== null ? (o.name || o.observation || o.label || o.text || "") : o)
                    .filter(Boolean)
                    .join(", ")}
                </div>
              )}

              {hasValidData(diagnosis) && (
                <div style={{ fontSize: mFs(11) }}>
                  <span style={{ fontWeight: 600 }}>{getRxHeader("Diagnosis", "Diagnosis", language)} : </span>
                  {(Array.isArray(diagnosis) ? diagnosis : [diagnosis])
                    .map((d) => typeof d === "object" && d !== null ? (d.symptomes || d.name || d.label || "") : d)
                    .filter(Boolean)
                    .join(", ")}
                </div>
              )}

              {hasValidData(summary) && (
                <div style={{ fontSize: mFs(11) }}>
                  <span style={{ fontWeight: 600 }}>{getRxHeader("Summary", "Summary", language)} : </span>
                  {Array.isArray(summary) ? summary.join(", ") : summary}
                </div>
              )}
            </div>
          )}

          {/* Rx Table */}
          <div style={{ position: "relative", zIndex: 1, marginTop: 10 }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #E2E8F0" }}>
                  <th
                    style={{
                      padding: "6px 8px",
                      textAlign: "left",
                      fontSize: mFs(11),
                      fontWeight: 600,
                      width: "38%",
                    }}
                  >
                    {getRxHeader("Drug Name", "Drug name", language)}
                  </th>
                  <th
                    style={{
                      padding: "6px 8px",
                      textAlign: "left",
                      fontSize: mFs(11),
                      fontWeight: 600,
                      width: "16%",
                    }}
                  >
                    {getRxHeader("Dosage", "Dosage", language)}
                  </th>
                  <th
                    style={{
                      padding: "6px 8px",
                      textAlign: "left",
                      fontSize: mFs(11),
                      fontWeight: 600,
                      width: "32%",
                    }}
                  >
                    {getRxHeader("Instructions", "Instructions", language)}
                  </th>
                  <th
                    style={{
                      padding: "6px 8px",
                      textAlign: "right",
                      fontSize: mFs(11),
                      fontWeight: 600,
                      width: "14%",
                    }}
                  >
                    {getRxHeader("Duration", "Duration", language)}
                  </th>
                </tr>
              </thead>
              <tbody>
                {prescription?.map((med, i) => {
                  const dd = formatDuration(med.durationNumber, med.duration, language);
                  return (
                    <tr key={i} style={{ borderBottom: "1px solid #F1F5F9" }}>
                      <td style={{ padding: "6px 8px", verticalAlign: "top" }}>
                        <div style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
                          <span
                            style={{
                              fontSize: mFs(11),
                              color: "#666",
                              fontWeight: 600,
                              minWidth: "16px",
                              lineHeight: 1.35,
                            }}
                          >
                            {i + 1}.
                          </span>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: mFs(11), lineHeight: 1.3 }}>
                              {med.type ? `${med.type.toUpperCase()}. ` : ""}
                              {med.drug_name?.toUpperCase()}
                            </div>
                            {med.composition_name && (
                              <div
                                style={{
                                  fontSize: mFs(9),
                                  color: "#777",
                                  marginTop: 1,
                                  lineHeight: 1.25,
                                }}
                              >
                                {med.composition_name}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td
                        style={{
                          padding: "6px 8px",
                          textAlign: "left",
                          verticalAlign: "top",
                          fontSize: mFs(11),
                          fontWeight: 600,
                          color: "#1e293b",
                        }}
                      >
                        {getMedicineDosage(med, language)}
                      </td>
                      <td
                        style={{
                          padding: "6px 8px",
                          verticalAlign: "top",
                          fontSize: mFs(11),
                        }}
                      >
                        {renderInstructionColumnContent(med, language)}
                      </td>
                      <td
                        style={{
                          padding: "6px 8px",
                          verticalAlign: "top",
                          textAlign: "right",
                          fontSize: mFs(11),
                          fontWeight: 600,
                          color: "#111827",
                        }}
                      >
                        {dd}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {medicinalNote && (
              <div style={{ marginTop: 8, fontSize: mFs(11), color: "#475569" }}>
                <span style={{ fontWeight: 700, color: "#111827" }}>{getRxHeader("Medicine Note", "Medicine Note", language)}: </span>
                {translateClinicalText(typeof medicinalNote === "object" ? (medicinalNote.note || "") : medicinalNote, language)}
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 4,
              fontSize: 12,
              marginTop: "24px",
              marginBottom: "20px",
            }}
          >
            {hasValidData(investigations) && (
              <div style={{ display: "flex", gap: 15 }}>
                <span
                  style={{ color: "#6B7280", width: "130px", fontWeight: 700 }}
                >
                  {getRxHeader("INVESTIGATIONS", "INVESTIGATIONS", language)}
                </span>
                <span style={{ fontWeight: 600, color: "#111827" }}>
                  {investigations.map(formatInvestigation).join(", ")}
                </span>
              </div>
            )}
            {((revisit && revisit !== "No Follow Up" && revisit !== "—") || followupNote) && (
              <div style={{ display: "flex", gap: 15 }}>
                <span
                  style={{ color: "#6B7280", width: "130px", fontWeight: 700 }}
                >
                  {getRxHeader("NEXT VISIT", "NEXT VISIT", language)}
                </span>
                <span style={{ fontWeight: 600, color: "#111827" }}>
                  {revisit && revisit !== "No Follow Up" && revisit !== "—" ? formatDateWithDay(revisit, new Date(), language) : ""}
                  {followupNote ? (revisit && revisit !== "No Follow Up" && revisit !== "—" ? ` (${translateClinicalText(followupNote, language)})` : translateClinicalText(followupNote, language)) : ""}
                </span>
              </div>
            )}
            {hasValidData(advice) && (
              <div style={{ display: "flex", gap: 15 }}>
                <span
                  style={{ color: "#6B7280", width: "130px", fontWeight: 700 }}
                >
                  {getRxHeader("ADVICE", "ADVICE", language)}
                </span>
                <span
                  style={{
                    fontWeight: 600,
                    color: "#111827",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {formatText(advice, "en")}
                </span>
              </div>
            )}
            {hasValidData(instruction) && (
              <div style={{ display: "flex", gap: 15 }}>
                <span
                  style={{ color: "#6B7280", width: "130px", fontWeight: 700 }}
                >
                  {getRxHeader("INSTRUCTIONS", "INSTRUCTIONS", language)}
                </span>
                <span
                  style={{
                    fontWeight: 600,
                    color: "#111827",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {formatText(instruction, language)}
                </span>
              </div>
            )}
            {hasValidData(tests) && (
              <div style={{ display: "flex", gap: 15 }}>
                <span
                  style={{ color: "#6B7280", width: "130px", fontWeight: 700 }}
                >
                  {getRxHeader("LAB TESTS", "LAB TESTS", language)}
                </span>
                <span
                  style={{
                    fontWeight: 600,
                    color: "#111827",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {formatText(tests)}
                </span>
              </div>
            )}
          </div>

          {/* BOTTOM SECTION */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              marginTop: "auto",
            }}
          >
            {mQrValue ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    padding: 2,
                    border: "1px solid #cbd5e1",
                    borderRadius: 4,
                    backgroundColor: "#fff",
                  }}
                >
                  <QRCodeSVG
                    value={String(mQrValue)}
                    size={64}
                    level="L"
                    includeMargin={false}
                  />
                </div>
                <div
                  style={{
                    fontSize: "10px",
                    color: "#6b7280",
                    lineHeight: 1.4,
                  }}
                >
                  <div style={{ fontWeight: 600, color: "#475569" }}>
                    Scan the QR every time
                  </div>
                  <div style={{ fontWeight: 600, color: "#475569" }}>
                    you visit your doctor.
                  </div>
                  <div
                    style={{ fontWeight: 700, marginTop: 3, color: "#2563eb" }}
                  >
                    welldonehealth.in
                  </div>
                </div>
              </div>
            ) : (
              <div />
            )}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: 4,
              }}
            >
              {signature && (
                <img
                  src={signature}
                  style={{
                    width: 60,
                    height: 45,
                    objectFit: "contain",
                    marginBottom: 2,
                  }}
                  alt="Signature"
                />
              )}
              <div
                style={{ fontWeight: 700, fontSize: mFs(14), color: "#111827" }}
              >
                {mDoctorName}
              </div>
              {doctor?.registration_no && (
                <div style={{ fontSize: mFs(10.5), color: "#6b7280" }}>
                  (Reg No : {doctor.registration_no})
                </div>
              )}
            </div>
          </div>

          {/* FOOTER */}
          <UnifiedFooter
            fs={mFs}
            clinicDetails={clinicDetails}
            customFooter={
              mHasUploadedFooter ? (
                <img
                  src={footerImage}
                  alt="Footer"
                  style={{
                    width: "100%",
                    height:
                      useFooterHeight && mResolvedFooterH > 0
                        ? `${mResolvedFooterH}cm`
                        : "80px",
                    objectFit: "fill",
                    display: "block",
                  }}
                />
              ) : null
            }
          />
        </div>
      </>
    );
  }

  const resolvedHeaderHeightCm = Math.max(0, Number(headerHeight) || 0);
  const resolvedFooterHeightCm = Math.max(0, Number(footerHeight) || 0);

  const hasUploadedHeader = Boolean(headerImage);
  const hasUploadedFooter = Boolean(footerImage);
  const hasUploadedWatermark = Boolean(
    backgroundGraphics && useCustomWatermark,
  );

  // We always render a header/footer container now, choosing between Uploaded, Empty (for letterhead), or Default.
  const shouldRenderHeader = true;
  const shouldRenderFooter = true;

  // Resolve watermark source and opacity.
  const watermarkSrc = hasUploadedWatermark
    ? typeof backgroundGraphics === "object"
      ? URL.createObjectURL(backgroundGraphics)
      : backgroundGraphics
    : defaultWatermark;
  const watermarkOpacity = (watermarkIntensity ?? 50) / 100;
  const fs = (n) => `${n * fontScale}px`;
  // Render Code128 barcode using JsBarcode (svg via ref  // Default Template (Redesigned based on Figma)

  // Redesigned Default Template
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;600;700&display=swap');
        @media print {
          @page { size: ${isA5 ? "A5" : "A4"} portrait; margin: 0; }
          .prescription-container { 
            width: ${isA5 ? "148mm" : "210mm"} !important; 
            max-width: ${isA5 ? "148mm" : "210mm"} !important;
            min-height: auto !important; 
            height: auto !important; 
            margin: 0 auto !important; 
            border: none !important; 
            box-shadow: none !important; 
          }
        }
        .info-label-inline { font-weight: 600; color: #333; }
        .info-value-inline { color: #555; }
      `}</style>
      <div
        className="prescription-container"
        id="prescription"
        style={{
          "--rx-font-scale": fontScale,
          fontFamily: "'Roboto', sans-serif",
          width: isA5 ? "148mm" : "210mm",
          minHeight: isA5 ? "210mm" : "297mm",
          maxWidth: "100%",
          backgroundColor: "#FFFFFF",
          marginLeft: "auto",
          marginRight: "auto",
          padding: 0,
          position: "relative",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          color: "#111827",
        }}
      >
        {/* Header Section — always flush (0 margin) */}
        {shouldRenderHeader && (
          <div style={{ width: "100%", position: "relative", zIndex: 1 }}>
            {hasUploadedHeader ? (
              <img
                src={headerImage}
                style={{
                  width: "100%",
                  height:
                    useHeaderHeight && resolvedHeaderHeightCm > 0
                      ? `${resolvedHeaderHeightCm}cm`
                      : "86px",
                  objectFit: "fill",
                  display: "block",
                }}
                alt="Header"
              />
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  padding: "30px 40px 10px 40px",
                  color: "#1F2937",
                }}
              >
                <div
                  style={{ fontSize: 18, fontWeight: 700, color: "#111827" }}
                >
                  {doctor
                    ? `DR. ${[doctor?.first_name, doctor?.middle_name, doctor?.last_name].filter(Boolean).join(" ").toUpperCase()}`
                    : "DR. ABC Nandre"}
                </div>
                <div style={{ color: "#6B7280", fontSize: 14 }}>
                  (Reg No : {doctor?.registration_no || "ABC123"})
                </div>
              </div>
            )}
          </div>
        )}

        {/* CONTENT WRAPPER — only this area respects the adjustable top/bottom/left/right margins */}
        <div
          className="default-rx-content"
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            paddingTop: `${topMargin ?? 0}cm`,
            paddingBottom: `${bottomMargin ?? 0}cm`,
            paddingLeft: `${leftMargin ?? 0}cm`,
            paddingRight: `${rightMargin ?? 0}cm`,
            boxSizing: "border-box",
          }}
        >
          {/* Patient Details & Barcode */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              padding: "20px 40px",
              zIndex: 1,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                fontSize: 13,
              }}
            >
              <div>
                <span style={{ fontWeight: 600 }}>Patient Name :</span>{" "}
                {[
                  patient?.prefix ? mapPatientPrefix[patient?.prefix] : "",
                  patient?.first_name,
                  patient?.middle_name,
                  patient?.last_name,
                ]
                  .filter(Boolean)
                  .join(" ")
                  .trim() || "Mr. Navinkumar Sudhir Waghmare"}
              </div>
              <div style={{ color: "#4B5563" }}>
                {patient?.gender
                  ? capitalizeFirstLetter(patient?.gender)
                  : "Male"}
                , {patient?.age ? String(patient.age).split(".")[0] : "22"}{" "}
                years
              </div>
              <div style={{ color: "#4B5563" }}>
                Date : {date || "01-05-2026"}
              </div>
              {vitalSigns?.referred_by && (
                <div style={{ color: "#4B5563" }}>
                  Referred By : {vitalSigns.referred_by}
                </div>
              )}
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
              }}
            >
              {barcodeValue ? (
                <>
                  <img
                    className="barcode-img"
                    src={
                      barcodeDataUrl ||
                      "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                    }
                    style={{ height: 40 }}
                    alt="Barcode"
                  />
                  <div
                    style={{ fontSize: 10, marginTop: 4, letterSpacing: "1px" }}
                  >
                    UHID -{" "}
                    {formatAbhaForDisplay(
                      String(barcodeDisplaySource || barcodeValue),
                    )}
                  </div>
                </>
              ) : (
                <div
                  style={{
                    width: 220,
                    height: 40,
                    border: "1.5px dashed #CBD5E1",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#94A3B8",
                    fontSize: 10,
                  }}
                >
                  UHID not linked
                </div>
              )}
            </div>
          </div>

          {/* Pre-Rx Details */}
          {(hasValidData(medicalHistory) ||
            vitalsBar.length > 0 ||
            hasValidData(symptoms) ||
            hasValidData(findings) ||
            hasValidData(observations) ||
            hasValidData(diagnosis) ||
            hasValidData(summary)) && (
            <div
              style={{
                padding: "0 40px",
                display: "flex",
                flexDirection: "column",
                gap: 8,
                fontSize: 12,
                marginBottom: "20px",
                zIndex: 1,
              }}
            >
              {hasValidData(medicalHistory) && (
                <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("MEDICAL HISTORY", "MEDICAL HISTORY", language)}
                  </span>
                  <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                  <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                    {formatMedicalHistoryList(medicalHistory, language)}
                  </span>
                </div>
              )}
              {vitalsBar.length > 0 && (
                <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
                  
                  <span
                    style={{
                      flex: 1,
                      display: "inline-flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "8px",
                      fontWeight: 600,
                      color: "#111827",
                    }}
                  >
                    {vitalsBar.map((v, i) => (
                      <span key={i} style={{ display: "inline-flex", alignItems: "center" }}>
                        <span style={{ fontWeight: 600, color: "#374151", textTransform: "uppercase" }}>
                          {v.label}
                        </span>{" "}
                        <span style={{ marginLeft: 4 }}>{v.value}</span>
                        {i < vitalsBar.length - 1 && (
                          <span style={{ margin: "0 8px", color: "#9CA3AF" }}>|</span>
                        )}
                      </span>
                    ))}
                  </span>
                </div>
              )}
              {hasValidData(symptoms) && (
                <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("COMPLAINTS / SYMPTOMS", "COMPLAINTS / SYMPTOMS", language)}
                  </span>
                  <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                  <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                    {symptoms
                      .map((s) => typeof s === "object" && s !== null ? (s.symptom_name || s.symptoms || s.name || s.label || "") : s)
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </div>
              )}
              {hasValidData(findings) && (
                <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("FINDINGS", "FINDINGS", language)}
                  </span>
                  <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                  <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                    {(Array.isArray(findings) ? findings : [findings])
                      .map((f) => typeof f === "object" && f !== null ? (f.name || f.finding || f.label || "") : f)
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </div>
              )}
              {hasValidData(observations) && (
                <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("OBSERVATIONS", "OBSERVATIONS", language)}
                  </span>
                  <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                  <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                    {(Array.isArray(observations) ? observations : [observations])
                      .map((o) => typeof o === "object" && o !== null ? (o.name || o.observation || o.label || o.text || "") : o)
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </div>
              )}
              {hasValidData(diagnosis) && (
                <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("DIAGNOSIS", "DIAGNOSIS", language)}
                  </span>
                  <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                  <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                    {(Array.isArray(diagnosis) ? diagnosis : [diagnosis])
                      .map((d) => typeof d === "object" && d !== null ? (d.symptomes || d.name || d.label || "") : d)
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </div>
              )}
              {hasValidData(summary) && (
                <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("SUMMARY", "SUMMARY", language)}
                  </span>
                  <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                  <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                    {Array.isArray(summary) ? summary.join(", ") : summary}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Prescription Table */}
          <div
            style={{
              flex: 1,
              padding: "0 40px",
              position: "relative",
              zIndex: 1,
              display: "flex",
            }}
          >
            {/* Rx Symbol */}
            <div
              style={{
                fontSize: 32,
                fontWeight: "normal",
                fontFamily: "serif",
                marginRight: "20px",
                marginTop: "30px",
              }}
            >
              &#8471;
            </div>
            <div style={{ flex: 1 }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  marginTop: "10px",
                }}
              >
                <thead>
                  <tr style={{ borderBottom: "1px solid #E5E7EB" }}>
                    <th
                      style={{
                        padding: "8px 0",
                        textAlign: "left",
                        fontWeight: 600,
                        fontSize: 12.5,
                        color: "#111827",
                        width: "38%",
                      }}
                    >
                      {getRxHeader("Drug name", "Drug name", language)}
                    </th>
                    <th
                      style={{
                        padding: "8px 0",
                        textAlign: "left",
                        fontWeight: 600,
                        fontSize: 12.5,
                        color: "#111827",
                        width: "16%",
                      }}
                    >
                      {getRxHeader("Dosage", "Dosage", language)}
                    </th>
                    <th
                      style={{
                        padding: "8px 0",
                        textAlign: "left",
                        fontWeight: 600,
                        fontSize: 12.5,
                        color: "#111827",
                        width: "32%",
                      }}
                    >
                      {getRxHeader("Instructions", "Instructions", language)}
                    </th>
                    <th
                      style={{
                        padding: "8px 0",
                        textAlign: "right",
                        fontWeight: 600,
                        fontSize: 12.5,
                        color: "#111827",
                        width: "14%",
                      }}
                    >
                      {getRxHeader("Duration", "Duration", language)}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {prescription?.map((each, index) => {
                    const dd = formatDuration(each.durationNumber, each.duration, language);
                    return (
                      <tr key={index} style={{ borderBottom: "1px solid #F3F4F6" }}>
                        <td
                          style={{
                            padding: "8px 0",
                            verticalAlign: "top",
                            fontSize: 12,
                          }}
                        >
                          <div style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
                            <span
                              style={{
                                fontSize: 11.5,
                                color: "#6B7280",
                                fontWeight: 600,
                                minWidth: "16px",
                                lineHeight: 1.35,
                              }}
                            >
                              {index + 1}.
                            </span>
                            <div>
                              <div style={{ fontWeight: 600, color: "#1F2937", lineHeight: 1.3 }}>
                                {each.type ? `${each.type.toUpperCase()}. ` : ""}
                                {each.drug_name?.toUpperCase()}
                              </div>
                              {each.composition_name && (
                                <div
                                  style={{
                                    fontSize: 9.5,
                                    color: "#6B7280",
                                    marginTop: 2,
                                    lineHeight: 1.25,
                                  }}
                                >
                                  {each.composition_name}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td
                          style={{
                            padding: "8px 0",
                            verticalAlign: "top",
                            fontSize: 11.5,
                            fontWeight: 600,
                            color: "#1e293b",
                          }}
                        >
                          {getMedicineDosage(each, language)}
                        </td>
                        <td
                          style={{
                            padding: "8px 0",
                            verticalAlign: "top",
                            fontSize: 11.5,
                          }}
                        >
                          {renderInstructionColumnContent(each, language)}
                        </td>
                        <td
                          style={{
                            padding: "8px 0",
                            verticalAlign: "top",
                            textAlign: "right",
                            fontSize: 12,
                            fontWeight: 600,
                            color: "#111827",
                          }}
                        >
                          {dd}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {medicinalNote && (
                <div style={{ marginTop: 8, fontSize: 12, color: "#475569" }}>
                  <span style={{ fontWeight: 700, color: "#1F2937" }}>{getRxHeader("Medicine Note:", "Medicine Note:", language)} </span>
                  {translateClinicalText(typeof medicinalNote === "object" ? (medicinalNote.note || "") : medicinalNote, language)}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Section (Investigations, Next Visit, Advice, Instructions, Lab Tests) */}
          <div
            style={{
              padding: "0 40px",
              display: "flex",
              flexDirection: "column",
              zIndex: 1,
              marginBottom: "20px",
              marginTop: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                fontSize: 12,
                marginTop: "24px",
                marginBottom: "20px",
              }}
            >
              {hasValidData(investigations) && (
                <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("INVESTIGATIONS", "INVESTIGATIONS", language)}
                  </span>
                  <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                  <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                    {investigations.map(formatInvestigation).join(", ")}
                  </span>
                </div>
              )}
              {((revisit && revisit !== "No Follow Up" && revisit !== "—") || followupNote) && (
                <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("NEXT VISIT", "NEXT VISIT", language)}
                  </span>
                  <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                  <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>
                    {revisit && revisit !== "No Follow Up" && revisit !== "—" ? formatDateWithDay(revisit, new Date(), language) : ""}
                    {followupNote ? (revisit && revisit !== "No Follow Up" && revisit !== "—" ? ` (${translateClinicalText(followupNote, language)})` : translateClinicalText(followupNote, language)) : ""}
                  </span>
                </div>
              )}
              {hasValidData(advice) && (
                <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("ADVICE", "ADVICE", language)}
                  </span>
                  <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: "#111827",
                      whiteSpace: "pre-wrap",
                      flex: 1,
                    }}
                  >
                    {formatText(advice, "en")}
                  </span>
                </div>
              )}
              {hasValidData(instruction) && (
                <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("INSTRUCTIONS", "INSTRUCTIONS", language)}
                  </span>
                  <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: "#111827",
                      whiteSpace: "pre-wrap",
                      flex: 1,
                    }}
                  >
                    {formatText(instruction, language)}
                  </span>
                </div>
              )}
              {hasValidData(tests) && (
                <div style={{ display: "flex", gap: 8, fontSize: 12, alignItems: "baseline" }}>
                  <span
                    style={{
                      color: "#6B7280",
                      width: "175px",
                      fontWeight: 700,
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {getRxHeader("LAB TESTS", "LAB TESTS", language)}
                  </span>
                  <span style={{ color: "#6B7280", fontWeight: 700 }}>:</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: "#111827",
                      whiteSpace: "pre-wrap",
                      flex: 1,
                    }}
                  >
                    {formatText(tests)}
                  </span>
                </div>
              )}
            </div>

            {/* BOTTOM SECTION */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                marginTop: "auto",
              }}
            >
              {qrValue ? (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      padding: 2,
                      border: "1px solid #cbd5e1",
                      borderRadius: 4,
                      backgroundColor: "#fff",
                    }}
                  >
                    <QRCodeSVG
                      value={String(qrValue)}
                      size={64}
                      level="L"
                      includeMargin={false}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: "10px",
                      color: "#6b7280",
                      lineHeight: 1.4,
                    }}
                  >
                    <div style={{ fontWeight: 600, color: "#475569" }}>
                      Scan the QR every time
                    </div>
                    <div style={{ fontWeight: 600, color: "#475569" }}>
                      you visit your doctor.
                    </div>
                    <div
                      style={{
                        fontWeight: 700,
                        marginTop: 3,
                        color: "#2563eb",
                      }}
                    >
                      welldonehealth.in
                    </div>
                  </div>
                </div>
              ) : (
                <div />
              )}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: 4,
                }}
              >
                {signature && (
                  <img
                    src={signature}
                    style={{
                      width: 60,
                      height: 45,
                      objectFit: "contain",
                      marginBottom: 2,
                    }}
                    alt="Signature"
                  />
                )}
                <div
                  style={{ fontSize: 16, fontWeight: 700, color: "#111827" }}
                >
                  {doctor
                    ? `DR. ${[doctor?.first_name, doctor?.middle_name, doctor?.last_name].filter(Boolean).join(" ").toUpperCase()}`
                    : "DR. ABC Nandre"}
                </div>
                {doctor?.registration_no && (
                  <div style={{ color: "#6B7280", fontSize: 12 }}>
                    (Reg No : {doctor.registration_no})
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div style={{ position: "relative", zIndex: 1, marginTop: "auto" }}>
          <UnifiedFooter
            fs={fs}
            clinicDetails={clinicDetails}
            customFooter={
              hasUploadedFooter ? (
                <img
                  src={footerImage}
                  alt="Footer"
                  style={{
                    width: "100%",
                    height:
                      useFooterHeight && resolvedFooterHeightCm > 0
                        ? `${resolvedFooterHeightCm}cm`
                        : "80px",
                    objectFit: "fill",
                    display: "block",
                  }}
                />
              ) : null
            }
          />
        </div>

        {/* Large Central Watermark */}
        {showBackground && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: isA5 ? "350px" : "650px",
              zIndex: 0,
              pointerEvents: "none",
              opacity: watermarkOpacity,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img
              src={watermarkSrc}
              style={{ width: "100%", height: "auto", display: "block" }}
              alt="Watermark"
            />
          </div>
        )}
      </div>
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
      .map((f) => typeof f === "object" && f !== null ? (f.name || f.finding || f.label || "") : String(f || "").trim())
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
      .map((d) => typeof d === "object" && d !== null ? (d.symptomes || d.name || d.label || "") : String(d || "").trim())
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
            <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>{getMedicalHistoryStr()}</span>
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
            <span style={{ fontWeight: 600, color: "#111827", flex: 1 }}>{getDiagnosisStr()}</span>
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
