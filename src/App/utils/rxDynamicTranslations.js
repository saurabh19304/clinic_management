/**
 * rxDynamicTranslations.js
 * Comprehensive client-side dynamic translation dictionary & helpers for:
 * 1. Medicine Instructions & Intakes ("Before Food", "2 Spoon In Water", "After Food", etc.)
 * 2. Duration Units ("8 days" -> "8 दिन", "2 weeks" -> "2 हफ्ते", "1 month" -> "1 महीना", "45 hourly" -> "45 घंटे")
 * 3. Clinical Findings, Observations, Summary, Symptoms, and Medical History phrases.
 *
 * Supported language codes: hi (Hindi), mr (Marathi), gu (Gujarati), ta (Tamil),
 * te (Telugu), kn (Kannada), bn (Bengali), pa (Punjabi), ur (Urdu), ml (Malayalam).
 */

export const DURATION_UNIT_TRANSLATIONS = {
  hi: {
    day: "दिन",
    days: "दिन",
    daily: "प्रतिदिन",
    week: "हफ्ता",
    weeks: "हफ्ते",
    weekly: "साप्ताहिक",
    month: "महीना",
    months: "महीने",
    monthly: "मासिक",
    year: "साल",
    years: "साल",
    yearly: "वार्षिक",
    hour: "घंटा",
    hours: "घंटे",
    hourly: "घंटे",
  },
  mr: {
    day: "दिवस",
    days: "दिवस",
    daily: "दररोज",
    week: "आठवडा",
    weeks: "आठवडे",
    weekly: "साप्ताहिक",
    month: "महिना",
    months: "महिने",
    monthly: "मासिक",
    year: "वर्ष",
    years: "वर्षे",
    yearly: "वार्षिक",
    hour: "तास",
    hours: "तास",
    hourly: "तास",
  },
  gu: {
    day: "દિવસ",
    days: "દિવસ",
    daily: "દરરોજ",
    week: "અઠવાડિયું",
    weeks: "અઠવાડિયા",
    weekly: "સાપ્તાહિક",
    month: "મહિનો",
    months: "મહિના",
    monthly: "માસિક",
    year: "વર્ષ",
    years: "વર્ષ",
    yearly: "વાર્ષિક",
    hour: "કલાક",
    hours: "કલાક",
    hourly: "કલાક",
  },
  ta: {
    day: "நாள்",
    days: "நாட்கள்",
    daily: "தினசரி",
    week: "வாரம்",
    weeks: "வாரங்கள்",
    weekly: "வாராந்திர",
    month: "மாதம்",
    months: "மாதங்கள்",
    monthly: "மாதாந்திர",
    year: "ஆண்டு",
    years: "ஆண்டுகள்",
    yearly: "ஆண்டுதோறும்",
    hour: "மணி",
    hours: "மணிநேரம்",
    hourly: "மணிநேரம்",
  },
  te: {
    day: "రోజు",
    days: "రోజులు",
    daily: "రోజువారీ",
    week: "వారం",
    weeks: "వారాలు",
    weekly: "వారపు",
    month: "నెల",
    months: "నెలలు",
    monthly: "నెలవారీ",
    year: "సంవత్సరం",
    years: "సంవత్సరాలు",
    yearly: "వార్షిక",
    hour: "గంట",
    hours: "గంటలు",
    hourly: "గంటలు",
  },
  kn: {
    day: "ದಿನ",
    days: "ದಿನಗಳು",
    daily: "ದೈನಂದಿನ",
    week: "ವಾರ",
    weeks: "ವಾರಗಳು",
    weekly: "ವಾರದ",
    month: "ತಿಂಗಳು",
    months: "ತಿಂಗಳುಗಳು",
    monthly: "ಮಾಸಿಕ",
    year: "ವರ್ಷ",
    years: "ವರ್ಷಗಳು",
    yearly: "ವಾರ್ಷಿಕ",
    hour: "ಗಂಟೆ",
    hours: "ಗಂಟೆಗಳು",
    hourly: "ಗಂಟೆಗಳು",
  },
  bn: {
    day: "দিন",
    days: "দিন",
    daily: "প্রতিদিন",
    week: "সপ্তাহ",
    weeks: "সপ্তাহ",
    weekly: "সাপ্তাহিক",
    month: "মাস",
    months: "মাস",
    monthly: "মাসিক",
    year: "বছর",
    years: "বছর",
    yearly: "বার্ষিক",
    hour: "ঘণ্টা",
    hours: "ঘণ্টা",
    hourly: "ঘণ্টা",
  },
  pa: {
    day: "ਦਿਨ",
    days: "ਦਿਨ",
    daily: "ਰੋਜ਼ਾਨਾ",
    week: "ਹਫ਼ਤਾ",
    weeks: "ਹਫ਼ਤੇ",
    weekly: "ਹਫ਼ਤਾਵਾਰੀ",
    month: "ਮਹੀਨਾ",
    months: "ਮਹੀਨੇ",
    monthly: "ਮਹੀਨਾਵਾਰ",
    year: "ਸਾਲ",
    years: "ਸਾਲ",
    yearly: "ਸਾਲਾਨਾ",
    hour: "ਘੰਟਾ",
    hours: "ਘੰਟੇ",
    hourly: "ਘੰਟੇ",
  },
  ur: {
    day: "دن",
    days: "دن",
    daily: "روزانہ",
    week: "ہفتہ",
    weeks: "ہفتے",
    weekly: "ہفتہ وار",
    month: "مہینہ",
    months: "مہینے",
    monthly: "ماہانہ",
    year: "سال",
    years: "سال",
    yearly: "سالانہ",
    hour: "گھنٹہ",
    hours: "گھنٹے",
    hourly: "گھنٹے",
  },
  ml: {
    day: "ദിവസം",
    days: "ദിവസങ്ങൾ",
    daily: "പ്രതിദിനം",
    week: "ആഴ്ച",
    weeks: "ആഴ്ചകൾ",
    weekly: "പ്രതിവാരം",
    month: "മാസം",
    months: "മാസങ്ങൾ",
    monthly: "പ്രതിമാസം",
    year: "വർഷം",
    years: "വർഷങ്ങൾ",
    yearly: "വാർഷികം",
    hour: "മണിക്കൂർ",
    hours: "മണിക്കൂർ",
    hourly: "മണിക്കൂർ",
  },
};

export const TAKE_MEDICINE_SUFFIXES = {
  hi: "दवाइयां लें",
  mr: "औषधे घ्या",
  gu: "દવાઓ લો",
  ta: "மருந்துகளை உட்கொள்ளவும்",
  te: "మందులు వేసుకోండి",
  kn: "ಮಾತ್ರೆಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ",
  bn: "ওষুধ খান",
  pa: "ਦਵਾਈਆਂ ਲਓ",
  ur: "ادویات لیں",
  ml: "മരുന്ന് കഴിക്കുക",
};

export const CLINICAL_PHRASE_TRANSLATIONS = {
  hi: {
    // Full instruction sentences & patterns
    "take medicines after food": "भोजन के बाद दवाइयां लें",
    "take medicine after food": "भोजन के बाद दवा लें",
    "take medicines after meals": "भोजन के बाद दवाइयां लें",
    "take medicine after meals": "भोजन के बाद दवा लें",
    "take medicines before food": "भोजन से पहले दवाइयां लें",
    "take medicine before food": "भोजन से पहले दवा लें",
    "take medicines before meals": "भोजन से पहले दवाइयां लें",
    "take medicine before meals": "भोजन से पहले दवा लें",
    "take medicines with food": "भोजन के साथ दवाइयां लें",
    "take medicine with food": "भोजन के साथ दवा लें",
    "take medicines with water": "पानी के साथ दवाइयां लें",
    "take medicine with water": "पानी के साथ दवा लें",
    "take medicines with warm water": "गुनगुने पानी के साथ दवाइयां लें",
    "take medicine with warm water": "गुनगुने पानी के साथ दवा लें",
    "take medicines with lukewarm water": "गुनगुने पानी के साथ दवाइयां लें",
    "take medicine with lukewarm water": "गुनगुने पानी के साथ दवा लें",
    "take medicines with milk": "दूध के साथ दवाइयां लें",
    "take medicines on empty stomach": "खाली पेट दवाइयां लें",
    "take medicine on empty stomach": "खाली पेट दवा लें",
    "take medicines at bedtime": "सोते समय दवाइयां लें",
    "take medicine at bedtime": "सोते समय दवा लें",
    "take medicines as directed": "निर्देशानुसार दवाइयां लें",
    "take medicine as directed": "निर्देशानुसार दवा लें",
    "take medicines": "दवाइयां लें",
    "take medicine": "दवा लें",

    // Water & Hydration instructions
    "drink lukewarm water throughout the day": "दिनभर गुनगुना पानी पिएं",
    "drink warm water throughout the day": "दिनभर गुनगुना पानी पिएं",
    "drink plenty of water throughout the day": "दिनभर प्रचुर मात्रा में पानी पिएं",
    "drink lukewarm water": "गुनगुना पानी पिएं",
    "drink warm water": "गुनगुना पानी पिएं",
    "drink plenty of water": "प्रचुर मात्रा में पानी पिएं",
    "drink plenty of fluids": "प्रचुर मात्रा में तरल पदार्थ पिएं",
    "lukewarm water throughout the day": "दिनभर गुनगुना पानी",
    "warm water throughout the day": "दिनभर गुनगुना पानी",
    "lukewarm water": "गुनगुना पानी",
    "warm water": "गुनगुना पानी",
    "throughout the day": "दिनभर",
    "through the day": "दिनभर",
    "whole day": "पूरे दिन",
    "all day": "पूरे दिन",

    // Standard clinical instructions
    "complete the full course of antibiotics": "एंटीबायोटिक दवाओं का पूरा कोर्स पूरा करें",
    "complete the full course of antibiotic": "एंटीबायोटिक दवाओं का पूरा कोर्स पूरा करें",
    "complete antibiotic course": "एंटीबायोटिक दवाओं का पूरा कोर्स पूरा करें",
    "complete the course": "दवाओं का पूरा कोर्स पूरा करें",
    "consult immediately if fever > 102°f": "यदि बुखार 102°F से अधिक हो तो तुरंत डॉक्टर से संपर्क करें",
    "consult immediately if fever > 102 f": "यदि बुखार 102°F से अधिक हो तो तुरंत डॉक्टर से संपर्क करें",
    "consult immediately if fever > 102": "यदि बुखार 102°F से अधिक हो तो तुरंत डॉक्टर से संपर्क करें",
    "steam inhalation twice daily": "दिन में दो बार भाप लें",
    "steam inhalation": "भाप लें",
    "salt water gargling thrice daily": "दिन में तीन बार नमक के पानी से गरारे करें",
    "salt water gargling": "नमक के पानी से गरारे करें",
    "avoid heavy physical exertion": "भारी शारीरिक श्रम से बचें",
    "avoid physical exertion": "शारीरिक श्रम से बचें",
    "review in opd with investigation reports": "जांच रिपोर्ट के साथ ओपीडी में संपर्क करें",
    "review in opd": "ओपीडी में संपर्क करें",
    "do not skip morning doses": "सुबह की दवा लेना न भूलें",
    "do not skip doses": "दवा लेना न भूलें",
    "maintain strict diabetic diet": "मधुमेह के अनुकूल सख्त आहार लें",
    "diabetic diet": "मधुमेह आहार",
    "avoid cold water": "ठंडे पानी से परहेज करें",
    "avoid cold drinks": "ठंडे पेय पदार्थों से परहेज करें",
    "avoid cold food items": "ठंडी चीजों से परहेज करें",
    "take with meals": "भोजन के साथ लें",
    "take with food": "भोजन के साथ लें",
    "take 30 minutes before food": "भोजन से 30 मिनट पहले लें",
    "avoid smoking and alcohol": "धूम्रपान और शराब से बचें",
    "low salt diet": "कम नमक वाला आहार लें",

    // Advice catalog & options
    "stay hydrated": "खूब पानी पिएं (हाइड्रेटेड रहें)",
    "healthy diet": "स्वस्थ आहार लें",
    "balanced nutrition": "संतुलित पोषण (आहार) लें",
    "regular exercise": "नियमित व्यायाम करें",
    "exercise regularly": "नियमित रूप से व्यायाम करें",
    "annual check up": "वार्षिक स्वास्थ्य जांच कराएं",
    "annual checkup": "वार्षिक स्वास्थ्य जांच कराएं",
    "annual check-up": "वार्षिक स्वास्थ्य जांच कराएं",
    "maintain ideal weight": "उचित वजन बनाए रखें",
    "maintain weight": "उचित वजन बनाए रखें",
    "adequate sleep": "पर्याप्त नींद लें (७-८ घंटे)",
    "get adequate sleep": "पर्याप्त नींद लें (७-८ घंटे)",
    "manage stress": "तनाव से बचें और शांत रहें",
    "bed rest": "आराम करें (बेड रेस्ट)",
    "take rest": "आराम करें",
    "proper rest": "उचित आराम करें",
    "avoid oily & spicy foods": "तले-भुने और मसालेदार भोजन से परहेज करें",
    "avoid oily & spicy food": "तले-भुने और मसालेदार भोजन से परहेज करें",
    "avoid oily and spicy foods": "तले-भुने और मसालेदार भोजन से परहेज करें",
    "avoid oily and spicy food": "तले-भुने और मसालेदार भोजन से परहेज करें",
    "avoid spicy food": "मसालेदार भोजन से परहेज करें",
    "follow up after 5 days": "5 दिन बाद फॉलो-अप करें",
    "follow up after 3 days": "3 दिन बाद फॉलो-अप करें",
    "follow up after 7 days": "7 दिन बाद फॉलो-अप करें",

    // Instructions / Intakes / Timings
    "before food": "भोजन से पहले",
    "before_food": "भोजन से पहले",
    "before meal": "भोजन से पहले",
    "before meals": "भोजन से पहले",
    "after food": "भोजन के बाद",
    "after_food": "भोजन के बाद",
    "after meal": "भोजन के बाद",
    "after meals": "भोजन के बाद",
    "with food": "भोजन के साथ",
    "with_food": "भोजन के साथ",
    "with meal": "भोजन के साथ",
    "with meals": "भोजन के साथ",
    "with water": "पानी के साथ",
    "with_water": "पानी के साथ",
    "with warm water": "गुनगुने पानी के साथ",
    "with_warm_water": "गुनगुने पानी के साथ",
    "with milk": "दूध के साथ",
    "with_milk": "दूध के साथ",
    "empty stomach": "खाली पेट",
    "empty_stomach": "खाली पेट",
    "at bedtime": "सोते समय",
    "bed time": "सोते समय",
    "bedtime": "सोते समय",
    "before sleep": "सोने से पहले",
    "as directed": "निर्देशानुसार",
    "as_directed": "निर्देशानुसार",
    "as needed": "जरूरत पड़ने पर",
    "as_needed": "जरूरत पड़ने पर",
    "sos": "जरूरत पड़ने पर",
    "when required": "जरूरत पड़ने पर",
    "in the morning": "सुबह",
    "morning": "सुबह",
    "in the afternoon": "दोपहर में",
    "afternoon": "दोपहर में",
    "in the evening": "शाम को",
    "evening": "शाम को",
    "at night": "रात को",
    "night": "रात को",
    "2 spoon in water": "पानी में 2 चम्मच",
    "2 spoons in water": "पानी में 2 चम्मच",
    "two spoons in water": "पानी में 2 चम्मच",
    "1 spoon in water": "पानी में 1 चम्मच",
    "1 spoons in water": "पानी में 1 चम्मच",
    "one spoon in water": "पानी में 1 चम्मच",
    "apply locally": "बाहरी उपयोग के लिए",
    "apply externally": "बाहरी उपयोग के लिए",
    "for external use only": "केवल बाहरी उपयोग के लिए",

    // Findings, Observations, Summary, Medical History
    "healthy": "स्वस्थ",
    "abdomen soft non tender": "पेट नरम और दर्द रहित",
    "abdomen soft, non tender": "पेट नरम और दर्द रहित",
    "difficulty chewing or biting": "चबाने या काटने में कठिनाई",
    "icterus: nil": "पीलिया: नहीं",
    "icterus : nil": "पीलिया: नहीं",
    "icterus nil": "पीलिया: नहीं",
    "chest: bilateral clear": "छाती: दोनों तरफ साफ",
    "chest : bilateral clear": "छाती: दोनों तरफ साफ",
    "bilateral clear": "दोनों तरफ साफ",
    "clear": "साफ",
    "nil": "नहीं",
    "normal": "सामान्य",
    "present": "उपस्थित",
    "absent": "अनुपस्थित",
    "yes": "हाँ",
    "no": "नहीं",
    "good or bad: yes": "अच्छा या बुरा: हाँ",
    "good or bad": "अच्छा या बुरा",
    "medical problem:": "चिकित्सा समस्या:",
    "medical problem": "चिकित्सा समस्या",
    "family history:": "पारिवारिक इतिहास:",
    "family history": "पारिवारिक इतिहास",
    "past medical history:": "पिछला चिकित्सा इतिहास:",
    "past medical history": "पिछला चिकित्सा इतिहास",
    "hiatus hernia": "हायटस हर्निया",
    "obesity": "मोटापा",
    "diabetes mellitus": "मधुमेह (डायबिटीज)",
    "diabetes": "मधुमेह",
    "hypertension": "उच्च रक्तचाप (बीपी)",
    "fever": "बुखार",
    "fever for 3 days": "3 दिनों से बुखार",
    "cough": "खांसी",
    "cold": "सर्दी-जुकाम",
    "throat pain": "गले में दर्द",
    "sore throat": "गले में खराश",
    "headache": "सिरदर्द",
    "body pain": "शरीर में दर्द",
    "body ache": "शरीर में दर्द",
    "weakness": "कमजोरी",
    "vomiting": "उल्टी",
    "nausea": "जी मिचलाना",
    "loose motion": "दस्त",
    "diarrhea": "दस्त",
    "constipation": "कब्ज",
  },
  mr: {
    // Instructions & Sentences
    "take medicines after food": "जेवणानंतर औषधे घ्या",
    "take medicine after food": "जेवणानंतर औषध घ्या",
    "take medicines after meals": "जेवणानंतर औषधे घ्या",
    "take medicine after meals": "जेवणानंतर औषध घ्या",
    "take medicines before food": "जेवणापूर्वी औषधे घ्या",
    "take medicine before food": "जेवणापूर्वी औषध घ्या",
    "take medicines before meals": "जेवणापूर्वी औषधे घ्या",
    "take medicine before meals": "जेवणापूर्वी औषध घ्या",
    "take medicines with food": "जेवणासोबत औषधे घ्या",
    "take medicines with water": "पाण्यासोबत औषधे घ्या",
    "take medicines with warm water": "कोमट पाण्यासोबत औषधे घ्या",
    "take medicines with milk": "दुधासोबत औषधे घ्या",
    "take medicines on empty stomach": "उपाशीपोटी औषधे घ्या",
    "take medicines at bedtime": "झोपताना औषधे घ्या",
    "take medicines as directed": "मार्गदर्शनानुसार औषधे घ्या",
    "take medicines": "औषधे घ्या",
    "take medicine": "औषध घ्या",

    // Water & Hydration
    "drink lukewarm water throughout the day": "दिवसभर कोमट पाणी प्या",
    "drink warm water throughout the day": "दिवसभर कोमट पाणी प्या",
    "drink plenty of water throughout the day": "दिवसभर भरपूर पाणी प्या",
    "drink lukewarm water": "कोमट पाणी प्या",
    "drink warm water": "कोमट पाणी प्या",
    "drink plenty of water": "भरपूर पाणी प्या",
    "lukewarm water": "कोमट पाणी",
    "warm water": "कोमट पाणी",
    "throughout the day": "दिवसभर",

    // Instructions
    "complete the full course of antibiotics": "अँटिबायोटिक्सचा संपूर्ण कोर्स पूर्ण करा",
    "consult immediately if fever > 102°f": "तापमान १०२°F पेक्षा जास्त असल्यास त्वरित संपर्क साधा",
    "steam inhalation twice daily": "दिवसातून दोनदा वाफ घ्या",
    "salt water gargling thrice daily": "दिवसातून तीन वेळा मिठाच्या पाण्याने गुळण्या करा",
    "avoid heavy physical exertion": "जास्त शारीरिक श्रम टाळा",
    "review in opd with investigation reports": "तपासणी अहवालासह ओपीडीमध्ये दाखवा",
    "do not skip morning doses": "सकाळचे डोस वगळू नका",
    "maintain strict diabetic diet": "मधुमेहासाठी योग्य आहाराचे काटेकोर पालन करा",
    "avoid cold water": "थंड पाणी पिणे टाळा",
    "avoid cold drinks": "थंड पेय पिणे टाळा",
    "take with meals": "जेवणासोबत घ्या",
    "take 30 minutes before food": "जेवणापूर्वी ३० मिनिटे घ्या",

    // Advice
    "stay hydrated": "हायड्रेटेड राहा (भरपूर पाणी प्या)",
    "healthy diet": "निरोगी आहार घ्या",
    "balanced nutrition": "संतुलित पोषण घ्या",
    "regular exercise": "नियमित व्यायाम करा",
    "annual check up": "वार्षिक आरोग्य तपासणी करा",
    "maintain ideal weight": "योग्य वजन राखणे",
    "adequate sleep": "पुरेशी झोप घ्या",
    "manage stress": "तणाव नियंत्रण ठेवा",
    "bed rest": "विश्रांती घ्या",
    "avoid oily & spicy foods": "तळलेले आणि तिखट अन्न टाळा",
    "avoid oily and spicy food": "तळलेले आणि तिखट अन्न टाळा",

    // Intakes
    "before food": "जेवणापूर्वी",
    "before_food": "जेवणापूर्वी",
    "before meal": "जेवणापूर्वी",
    "before meals": "जेवणापूर्वी",
    "after food": "जेवणानंतर",
    "after_food": "जेवणानंतर",
    "after meal": "जेवणानंतर",
    "after meals": "जेवणानंतर",
    "with food": "जेवणासोबत",
    "with_food": "जेवणासोबत",
    "with water": "पाण्यासोबत",
    "with_water": "पाण्यासोबत",
    "with warm water": "कोमट पाण्यासोबत",
    "with_warm_water": "कोमट पाण्यासोबत",
    "with milk": "दुधासोबत",
    "with_milk": "दुधासोबत",
    "empty stomach": "उपाशीपोटी",
    "empty_stomach": "उपाशीपोटी",
    "at bedtime": "झोपताना",
    "bed time": "झोपताना",
    "bedtime": "झोपताना",
    "before sleep": "झोपण्यापूर्वी",
    "as directed": "मार्गदर्शनानुसार",
    "as_directed": "मार्गदर्शनानुसार",
    "as needed": "गरज असेल तेव्हा",
    "as_needed": "गरज असेल तेव्हा",
    "sos": "गरज असेल तेव्हा",
    "when required": "गरज असेल तेव्हा",
    "in the morning": "सकाळी",
    "morning": "सकाळी",
    "in the afternoon": "दुपारी",
    "afternoon": "दुपारी",
    "in the evening": "संध्याकाळी",
    "evening": "संध्याकाळी",
    "at night": "रात्री",
    "night": "रात्री",
    "2 spoon in water": "पाण्यात 2 चमचे",
    "apply locally": "फक्त बाह्य वापरासाठी",
    "healthy": "निरोगी",
    "normal": "सामान्य",
    "nil": "नाही",
    "yes": "होय",
    "no": "नाही",
  },
  gu: {
    "take medicines after food": "જમ્યા પછી દવાઓ લો",
    "take medicine after food": "જમ્યા પછી દવા લો",
    "take medicines after meals": "જમ્યા પછી દવાઓ લો",
    "take medicines before food": "જમ્યા પહેલાં દવાઓ લો",
    "take medicine before food": "જમ્યા પહેલાં દવા લો",
    "take medicines before meals": "જમ્યા પહેલાં દવાઓ લો",
    "take medicines with water": "પાણી સાથે દવાઓ લો",
    "take medicines with warm water": "હૂંફાળા પાણી સાથે દવાઓ લો",
    "take medicines on empty stomach": "ખાલી પેટે દવાઓ લો",
    "take medicines at bedtime": "સૂતી વખતે દવાઓ લો",
    "take medicines as directed": "સૂચના મુજબ દવાઓ લો",
    "take medicines": "દવાઓ લો",
    "take medicine": "દવા લો",
    "drink lukewarm water throughout the day": "દિવસભર હૂંફાળું પાણી પીવો",
    "drink warm water throughout the day": "દિવસભર હૂંફાળું પાણી પીવો",
    "drink lukewarm water": "હૂંફાળું પાણી પીવો",
    "drink warm water": "હૂંફાળું પાણી પીવો",
    "drink plenty of water": "પુષ્કળ પાણી પીવો",
    "lukewarm water": "હૂંફાળું પાણી",
    "warm water": "હૂંફાળું પાણી",
    "throughout the day": "દિવસભર",
    "complete the full course of antibiotics": "એન્ટિબાયોટિક્સનો સંપૂર્ણ કોર્સ પૂરો કરો",
    "consult immediately if fever > 102°f": "જો તાવ ૧૦૨°F થી વધુ હોય તો તરત જ સંપર્ક કરો",
    "steam inhalation twice daily": "દિવસમાં બે વાર વરાળ લો",
    "salt water gargling thrice daily": "દિવસમાં ત્રણ વાર મીઠાના પાણીના કોગળા કરો",
    "avoid heavy physical exertion": "ભારે શારીરિક શ્રમ ટાળો",
    "review in opd with investigation reports": "તપાસ રિપોર્ટ સાથે ઓપીડીમાં બતાવો",
    "do not skip morning doses": "સવારનો ડોઝ ચૂકશો નહીં",
    "maintain strict diabetic diet": "ડાયાબિટીસ માટેના નિયત આહારનું ચુસ્ત પાલન કરો",
    "stay hydrated": "હાઇડ્રેટેડ રહો (પુષ્કળ પાણી પીવો)",
    "healthy diet": "સ્વસ્થ આહાર લો",
    "balanced nutrition": "સંતુલિત આહાર લો",
    "regular exercise": "નિયમિત કસરત કરો",
    "annual check up": "વાર્ષિક આરોગ્ય તપાસ કરાવો",
    "annual checkup": "વાર્ષિક આરોગ્ય તપાસ કરાવો",
    "maintain ideal weight": "યોગ્ય વજન જાળવી રાખો",
    "adequate sleep": "પૂરતી ઊંઘ લો",
    "manage stress": "તણાવ મુક્ત રહો",
    "bed rest": "આરામ કરો",
    "avoid oily & spicy foods": "તળેલા અને તીખા ખોરાકથી દૂર રહો",
    "avoid oily and spicy food": "તળેલા અને તીખા ખોરાકથી દૂર રહો",
    "before food": "જમ્યા પહેલાં",
    "before_food": "જમ્યા પહેલાં",
    "after food": "જમ્યા પછી",
    "after_food": "જમ્યા પછી",
    "with water": "પાણી સાથે",
    "with warm water": "હૂંફાળા પાણી સાથે",
    "empty stomach": "ખાલી પેટે",
    "at bedtime": "સૂતી વખતે",
    "as directed": "સૂચના મુજબ",
    "as needed": "જરૂર પડ્યે",
    "sos": "જરૂર પડ્યે",
    "morning": "સવારે",
    "evening": "સાંજે",
    "night": "રાત્રે",
    "2 spoon in water": "પાણીમાં 2 ચમચી",
    "healthy": "સ્વસ્થ",
    "normal": "સામાન્ય",
    "nil": "નથી",
    "yes": "હા",
    "no": "ના",
  },
  ta: {
    "take medicines after food": "உணவுக்குப் பின் மருந்துகளை உட்கொள்ளவும்",
    "take medicine after food": "உணவுக்குப் பின் மருந்தை உட்கொள்ளவும்",
    "take medicines after meals": "உணவுக்குப் பின் மருந்துகளை உட்கொள்ளவும்",
    "take medicines before food": "உணவுக்கு முன் மருந்துகளை உட்கொள்ளவும்",
    "take medicine before food": "உணவுக்கு முன் மருந்தை உட்கொள்ளவும்",
    "take medicines before meals": "உணவுக்கு முன் மருந்துகளை உட்கொள்ளவும்",
    "take medicines with water": "நீருடன் மருந்துகளை உட்கொள்ளவும்",
    "take medicines": "மருந்துகளை உட்கொள்ளவும்",
    "take medicine": "மருந்தை உட்கொள்ளவும்",
    "drink lukewarm water throughout the day": "நாள் முழுவதும் வெதுவெதுப்பான நீரை அருந்தவும்",
    "drink lukewarm water": "வெதுவெதுப்பான நீர் அருந்தவும்",
    "drink plenty of water": "அதிகளவு தண்ணீர் குடிக்கவும்",
    "lukewarm water": "வெதுவெதுப்பான நீர்",
    "throughout the day": "நாள் முழுவதும்",
    "complete the full course of antibiotics": "ஆன்டிபயாடிக் முழு சிகிச்சையையும் முடிக்கவும்",
    "stay hydrated": "போதுமான நீர் அருந்தி நீரேற்றத்துடன் இருக்கவும்",
    "healthy diet": "ஆரோக்கியமான உணவு உட்கொள்ளவும்",
    "balanced nutrition": "சமச்சீரான சத்துணவு உட்கொள்ளவும்",
    "regular exercise": "வழக்கமான உடற்பயிற்சி செய்யவும்",
    "annual check up": "ஆண்டுதோறும் உடல் பரிசோதனை செய்து கொள்ளவும்",
    "annual checkup": "ஆண்டுதோறும் உடல் பரிசோதனை செய்து கொள்ளவும்",
    "adequate sleep": "போதுமான தூக்கம் எடுத்துக் கொள்ளவும்",
    "bed rest": "ஓய்வு எடுக்கவும்",
    "avoid oily & spicy foods": "எண்ணெய் மற்றும் காரமான உணவுகளைத் தவிர்க்கவும்",
    "avoid oily and spicy food": "எண்ணெய் மற்றும் காரமான உணவுகளைத் தவிர்க்கவும்",
    "before food": "உணவுக்கு முன்",
    "before_food": "உணவுக்கு முன்",
    "after food": "உணவுக்குப் பின்",
    "after_food": "உணவுக்குப் பின்",
    "with water": "நீருடன்",
    "empty stomach": "வெறும் வயிற்றில்",
    "at bedtime": "தூங்குவதற்கு முன்",
    "as directed": "கூறியபடி",
    "as needed": "தேவைப்படும் போது",
    "sos": "தேவைப்படும் போது",
    "2 spoon in water": "நீரில் 2 ஸ்பூன்",
    "healthy": "ஆரோக்கியமான",
    "normal": "சாதாரண",
    "nil": "இல்லை",
    "yes": "ஆம்",
    "no": "இல்லை",
  },
  te: {
    "take medicines after food": "భోజనం తర్వాత మందులు వేసుకోండి",
    "take medicine after food": "భోజనం తర్వాత మందు వేసుకోండి",
    "take medicines after meals": "భోజనం తర్వాత మందులు వేసుకోండి",
    "take medicines before food": "భోజనానికి ముందు మందులు వేసుకోండి",
    "take medicine before food": "భోజనానికి ముందు మందు వేసుకోండి",
    "take medicines before meals": "భోజనానికి ముందు మందులు వేసుకోండి",
    "take medicines with water": "నీటితో మందులు వేసుకోండి",
    "take medicines": "మందులు వేసుకోండి",
    "take medicine": "మందు వేసుకోండి",
    "drink lukewarm water throughout the day": "రోజంతా గోరువెచ్చని నీరు త్రాగాలి",
    "drink lukewarm water": "గోరువెచ్చని నీరు త్రాగాలి",
    "drink plenty of water": "ఎక్కువ నీరు త్రాగాలి",
    "lukewarm water": "గోరువెచ్చని నీరు",
    "throughout the day": "రోజంతా",
    "complete the full course of antibiotics": "యాంటీబయాటిక్స్ పూర్తి కోర్సును పూర్తి చేయండి",
    "stay hydrated": "తగినంత నీరు త్రాగి హైడ్రేటెడ్‌గా ఉండండి",
    "healthy diet": "ఆరోగ్యకరమైన ఆహారం తీసుకోండి",
    "balanced nutrition": "సమతుల్య పోషకాహారం తీసుకోండి",
    "regular exercise": "రోజూ వ్యాయామం చేయండి",
    "annual check up": "వార్షిక ఆరోగ్య పరీక్ష చేయించుకోండి",
    "annual checkup": "వార్షిక ఆరోగ్య పరీక్ష చేయించుకోండి",
    "adequate sleep": "తగినంత నిద్రపోవాలి",
    "bed rest": "విశ్రాంతి తీసుకోండి",
    "avoid oily & spicy foods": "నూనె మరియు కారమైన ఆహారాన్ని నివారించండి",
    "avoid oily and spicy food": "నూనె మరియు కారమైన ఆహారాన్ని నివారించండి",
    "before food": "భోజనానికి ముందు",
    "before_food": "భోజనానికి ముందు",
    "after food": "భోజనం తర్వాత",
    "after_food": "భోజనం తర్వాత",
    "with water": "నీటితో",
    "empty stomach": "ఖాళీ కడుపుతో",
    "at bedtime": "పడుకునే ముందు",
    "as directed": "సూచించిన విధంగా",
    "as needed": "అవసరమైనప్పుడు",
    "sos": "అవసరమైనప్పుడు",
    "2 spoon in water": "నీటిలో 2 చెంచాలు",
    "healthy": "ఆరోగ్యకరమైన",
    "normal": "సాధారణం",
    "nil": "లేదు",
    "yes": "అవును",
    "no": "కాదు",
  },
  kn: {
    "take medicines after food": "ಊಟದ ನಂತರ ಮಾತ್ರೆಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ",
    "take medicine after food": "ಊಟದ ನಂತರ ಮಾತ್ರೆಯನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ",
    "take medicines after meals": "ಊಟದ ನಂತರ ಮಾತ್ರೆಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ",
    "take medicines before food": "ಊಟಕ್ಕೆ ಮೊದಲು ಮಾತ್ರೆಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ",
    "take medicine before food": "ಊಟಕ್ಕೆ ಮೊದಲು ಮಾತ್ರೆಯನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ",
    "take medicines before meals": "ಊಟಕ್ಕೆ ಮೊದಲು ಮಾತ್ರೆಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ",
    "take medicines with water": "ನೀರಿನೊಂದಿಗೆ ಮಾತ್ರೆಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ",
    "take medicines": "ಮಾತ್ರೆಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ",
    "take medicine": "ಮಾತ್ರೆಯನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ",
    "drink lukewarm water throughout the day": "ದಿನವಿಡೀ ಉಗುರುಬೆಚ್ಚಗಿನ ನೀರನ್ನು ಕುಡಿಯಿರಿ",
    "drink lukewarm water": "ಉಗುರುಬೆಚ್ಚಗಿನ ನೀರನ್ನು ಕುಡಿಯಿರಿ",
    "drink plenty of water": "ಧಾರಾಳವಾಗಿ ನೀರು ಕುಡಿಯಿರಿ",
    "lukewarm water": "ಉಗುರುಬೆಚ್ಚಗಿನ ನೀರು",
    "throughout the day": "ದಿನವಿಡೀ",
    "complete the full course of antibiotics": "ಆಂಟಿಬಯೋಟಿಕ್ಸ್‌ನ ಸಂಪೂರ್ಣ ಕೋರ್ಸ್ ಪೂರ್ಣಗೊಳಿಸಿ",
    "stay hydrated": "ಸಾಕಷ್ಟು ನೀರು ಕುಡಿದು ಹೈಡ್ರೇಟ್ ಆಗಿರಿ",
    "healthy diet": "ಆರೋಗ್ಯಕರ ಆಹಾರ ಸೇವಿಸಿ",
    "balanced nutrition": "ಸಮತೋಲಿತ ಪೌಷ್ಟಿಕಾಂಶ ಸೇವಿಸಿ",
    "regular exercise": "ನಿಯಮಿತವಾಗಿ ವ್ಯಾಯಾಮ ಮಾಡಿ",
    "annual check up": "ವಾರ್ಷಿಕ ಆರೋಗ್ಯ ತಪಾಸಣೆ ಮಾಡಿಸಿಕೊಳ್ಳಿ",
    "annual checkup": "ವಾರ್ಷಿಕ ಆರೋಗ್ಯ ತಪಾಸಣೆ ಮಾಡಿಸಿಕೊಳ್ಳಿ",
    "adequate sleep": "ಸಾಕಷ್ಟು ನಿದ್ರೆ ಮಾಡಿ",
    "bed rest": "ವಿಶ್ರಾಂತಿ ತೆಗೆದುಕೊಳ್ಳಿ",
    "avoid oily & spicy foods": "ಎಣ್ಣೆಯುಕ್ತ ಮತ್ತು ಖಾರದ ಆಹಾರವನ್ನು ತಪ್ಪಿಸಿ",
    "avoid oily and spicy food": "ಎಣ್ಣೆಯುಕ್ತ ಮತ್ತು ಖಾರದ ಆಹಾರವನ್ನು ತಪ್ಪಿಸಿ",
    "before food": "ಊಟಕ್ಕೆ ಮುಂಚೆ",
    "before_food": "ಊಟಕ್ಕೆ ಮುಂಚೆ",
    "after food": "ಊಟದ ನಂತರ",
    "after_food": "ಊಟದ ನಂತರ",
    "with water": "ನೀರಿನೊಂದಿಗೆ",
    "empty stomach": "ಖಾಲಿ ಹೊಟ್ಟೆಯಲ್ಲಿ",
    "at bedtime": "ಮಲಗುವ ಮುನ್ನ",
    "as directed": "ಸೂಚಿಸಿದಂತೆ",
    "as needed": "ಅಗತ್ಯವಿದ್ದಾಗ",
    "sos": "ಅಗತ್ಯವಿದ್ದಾಗ",
    "healthy": "ಆರೋಗ್ಯಕರ",
    "normal": "ಸಾಮಾನ್ಯ",
    "nil": "ಇಲ್ಲ",
    "yes": "ಹೌದು",
    "no": "ಇಲ್ಲ",
  },
  bn: {
    "take medicines after food": "খাবারের পরে ওষুধ খান",
    "take medicine after food": "খাবারের পরে ওষুধ খান",
    "take medicines after meals": "খাবারের পরে ওষুধ খান",
    "take medicines before food": "খাবারের আগে ওষুধ খান",
    "take medicine before food": "খাবারের আগে ওষুধ খান",
    "take medicines before meals": "খাবারের আগে ওষুধ খান",
    "take medicines with water": "জলের সাথে ওষুধ খান",
    "take medicines": "ওষুধ খান",
    "take medicine": "ওষুধ খান",
    "drink lukewarm water throughout the day": "সারাদিন হালকা গরম জল পান করুন",
    "drink lukewarm water": "হালকা গরম জল পান করুন",
    "drink plenty of water": "প্রচুর পরিমাণে জল পান করুন",
    "lukewarm water": "হালকা গরম জল",
    "throughout the day": "সারাদিন",
    "complete the full course of antibiotics": "অ্যান্টিবায়োটিকের সম্পূর্ণ কোর্স শেষ করুন",
    "stay hydrated": "পর্যাপ্ত জল পান করুন (হাইড্রেটেড থাকুন)",
    "healthy diet": "স্বাস্থ্যকর খাবার খান",
    "balanced nutrition": "সুষম পুষ্টিকর খাবার খান",
    "regular exercise": "নিয়মিত ব্যায়াম করুন",
    "annual check up": "বার্ষিক স্বাস্থ্য পরীক্ষা করান",
    "annual checkup": "বার্ষিক স্বাস্থ্য পরীক্ষা করান",
    "adequate sleep": "পর্যাপ্ত ঘুমান",
    "bed rest": "বিশ্রাম নিন",
    "avoid oily & spicy foods": "তেলযুক্ত এবং মশলাযুক্ত খাবার এড়িয়ে চলুন",
    "avoid oily and spicy food": "তেলযুক্ত এবং মশলাযুক্ত খাবার এড়িয়ে চলুন",
    "before food": "খাবারের আগে",
    "before_food": "খাবারের আগে",
    "after food": "খাবারের পরে",
    "after_food": "খাবারের পরে",
    "with water": "জলের সাথে",
    "empty stomach": "খালি পেটে",
    "at bedtime": "ঘুমানোর সময়",
    "as directed": "নির্দেশ মতো",
    "as needed": "প্রয়োজন হলে",
    "sos": "প্রয়োজন হলে",
    "healthy": "সুস্থ",
    "normal": "স্বাভাবিক",
    "nil": "নেই",
    "yes": "হ্যাঁ",
    "no": "না",
  },
  pa: {
    "take medicines after food": "ਖਾਣੇ ਤੋਂ ਬਾਅਦ ਦਵਾਈਆਂ ਲਓ",
    "take medicine after food": "ਖਾਣੇ ਤੋਂ ਬਾਅਦ ਦਵਾਈ ਲਓ",
    "take medicines after meals": "ਖਾਣੇ ਤੋਂ ਬਾਅਦ ਦਵਾਈਆਂ ਲਓ",
    "take medicines before food": "ਖਾਣੇ ਤੋਂ ਪਹਿਲਾਂ ਦਵਾਈਆਂ ਲਓ",
    "take medicine before food": "ਖਾਣੇ ਤੋਂ ਪਹਿਲਾਂ ਦਵਾਈ ਲਓ",
    "take medicines before meals": "ਖਾਣੇ ਤੋਂ ਪਹਿਲਾਂ ਦਵਾਈਆਂ ਲਓ",
    "take medicines with water": "ਪਾਣੀ ਨਾਲ ਦਵਾਈਆਂ ਲਓ",
    "take medicines": "ਦਵਾਈਆਂ ਲਓ",
    "take medicine": "ਦਵਾਈ ਲਓ",
    "drink lukewarm water throughout the day": "ਸਾਰਾ ਦਿਨ ਕੋਸਾ ਪਾਣੀ ਪੀਓ",
    "drink lukewarm water": "ਕੋਸਾ ਪਾਣੀ ਪੀਓ",
    "drink plenty of water": "ਖੁੱਲ੍ਹਾ ਪਾਣੀ ਪੀਓ",
    "lukewarm water": "ਕੋਸਾ ਪਾਣੀ",
    "throughout the day": "ਸਾਰਾ ਦਿਨ",
    "complete the full course of antibiotics": "ਐਂਟੀਬਾਇਓਟਿਕਸ ਦਾ ਪੂਰਾ ਕੋਰਸ ਪੂਰਾ ਕਰੋ",
    "stay hydrated": "ਭਰਪੂਰ ਪਾਣੀ ਪੀਓ (ਹਾਈਡਰੇਟਿਡ ਰਹੋ)",
    "healthy diet": "ਸਿਹਤਮੰਦ ਖੁਰਾਕ ਲਓ",
    "balanced nutrition": "ਸੰਤੁਲਿਤ ਪੋਸ਼ਣ ਲਓ",
    "regular exercise": "ਰੋਜ਼ਾਨਾ ਕਸਰਤ ਕਰੋ",
    "annual check up": "ਸਾਲਾਨਾ ਸਿਹਤ ਜਾਂਚ ਕਰਵਾਓ",
    "annual checkup": "ਸਾਲਾਨਾ ਸਿਹਤ ਜਾਂਚ ਕਰਵਾਓ",
    "adequate sleep": "ਲੋੜੀਂਦੀ ਨੀਂਦ ਲਓ",
    "bed rest": "ਆਰਾਮ ਕਰੋ",
    "avoid oily & spicy foods": "ਤਲੇ ਅਤੇ ਮਸਾਲੇਦਾਰ ਭੋਜਨ ਤੋਂ ਪਰਹੇਜ਼ ਕਰੋ",
    "avoid oily and spicy food": "ਤਲੇ ਅਤੇ ਮਸਾਲੇਦਾਰ ਭੋਜਨ ਤੋਂ ਪਰਹੇਜ਼ ਕਰੋ",
    "before food": "ਖਾਣੇ ਤੋਂ ਪਹਿਲਾਂ",
    "before_food": "ਖਾਣੇ ਤੋਂ ਪਹਿਲਾਂ",
    "after food": "ਖਾਣੇ ਤੋਂ ਬਾਅਦ",
    "after_food": "ਖਾਣੇ ਤੋਂ ਬਾਅਦ",
    "with water": "ਪਾਣੀ ਨਾਲ",
    "empty stomach": "ਖਾਲੀ ਪੇਟ",
    "at bedtime": "ਸੌਣ ਵੇਲੇ",
    "as directed": "ਨਿਰਦੇਸ਼ ਅਨੁਸਾਰ",
    "as needed": "ਲੋੜ ਪੈਣ 'ਤੇ",
    "sos": "ਲੋੜ ਪੈਣ 'ਤੇ",
    "healthy": "ਤੰਦਰੁਸਤ",
    "normal": "ਆਮ",
    "nil": "ਕੋਈ ਨਹੀਂ",
    "yes": "ਹਾਂ",
    "no": "ਨਹੀਂ",
  },
  ur: {
    "take medicines after food": "کھانے کے بعد ادویات لیں",
    "take medicine after food": "کھانے کے بعد دوا لیں",
    "take medicines after meals": "کھانے کے بعد ادویات لیں",
    "take medicines before food": "کھانے سے پہلے ادویات لیں",
    "take medicine before food": "کھانے سے پہلے دوا لیں",
    "take medicines before meals": "کھانے سے پہلے ادویات لیں",
    "take medicines with water": "پانی کے ساتھ ادویات لیں",
    "take medicines": "ادویات لیں",
    "take medicine": "دوا لیں",
    "drink lukewarm water throughout the day": "سارا دن نیم گرم پانی پیئیں",
    "drink lukewarm water": "نیم گرم پانی پیئیں",
    "drink plenty of water": "کثرت سے پانی پیئیں",
    "lukewarm water": "نیم گرم پانی",
    "throughout the day": "سارا دن",
    "complete the full course of antibiotics": "اینٹی بائیوٹکس کا مکمل کورس مکمل کریں",
    "stay hydrated": "خوب پانی پیئیں (ہائیڈریٹڈ رہیں)",
    "healthy diet": "صحت بخش غذا کھائیں",
    "balanced nutrition": "متوازن غذا لیں",
    "regular exercise": "باقاعدگی سے ورزش کریں",
    "annual check up": "سالانہ طبی معائنہ کروائیں",
    "annual checkup": "سالانہ طبی معائنہ کروائیں",
    "adequate sleep": "مناسب نیند لیں",
    "bed rest": "مکمل آرام کریں",
    "avoid oily & spicy foods": "تلی ہوئی اور مصالحے دار غذا سے پرہیز کریں",
    "avoid oily and spicy food": "تلی ہوئی اور مصالحے دار غذا سے پرہیز کریں",
    "before food": "کھانے سے پہلے",
    "before_food": "کھانے سے پہلے",
    "after food": "کھانے کے بعد",
    "after_food": "کھانے کے بعد",
    "with water": "پانی کے ساتھ",
    "empty stomach": "نہار منہ",
    "at bedtime": "سوتے وقت",
    "as directed": "ہدایت کے مطابق",
    "as needed": "ضرورت پڑنے پر",
    "sos": "ضرورت پڑنے پر",
    "healthy": "صحت مند",
    "normal": "نارمل",
    "nil": "نہیں",
    "yes": "ہاں",
    "no": "نہیں",
  },
  ml: {
    "take medicines after food": "ഭക്ഷണത്തിന് ശേഷം മരുന്ന് കഴിക്കുക",
    "take medicine after food": "ഭക്ഷണത്തിന് ശേഷം മരുന്ന് കഴിക്കുക",
    "take medicines after meals": "ഭക്ഷണത്തിന് ശേഷം മരുന്ന് കഴിക്കുക",
    "take medicines before food": "ഭക്ഷണത്തിന് മുമ്പ് മരുന്ന് കഴിക്കുക",
    "take medicine before food": "ഭക്ഷണത്തിന് മുമ്പ് മരുന്ന് കഴിക്കുക",
    "take medicines before meals": "ഭക്ഷണത്തിന് മുമ്പ് മരുന്ന് കഴിക്കുക",
    "take medicines with water": "വെള്ളത്തോടൊപ്പം മരുന്ന് കഴിക്കുക",
    "take medicines": "മരുന്ന് കഴിക്കുക",
    "take medicine": "മരുന്ന് കഴിക്കുക",
    "drink lukewarm water throughout the day": "ദിവസം മുഴുവൻ ഇളം ചൂടുവെള്ളം കുടിക്കുക",
    "drink lukewarm water": "ഇളം ചൂടുവെള്ളം കുടിക്കുക",
    "drink plenty of water": "ധാരാളം വെള്ളം കുടിക്കുക",
    "lukewarm water": "ഇളം ചൂടുവെള്ളം",
    "throughout the day": "ദിവസം മുഴുവൻ",
    "complete the full course of antibiotics": "ആന്റിബയോട്ടിക്കുകളുടെ മുഴുവൻ കോഴ്‌സും പൂർത്തിയാക്കുക",
    "stay hydrated": "ധാരാളം വെള്ളം കുടിച്ച് നിർജ്ജലീകരണം ഒഴിവാക്കുക",
    "healthy diet": "ആരോഗ്യകരമായ ഭക്ഷണം കഴിക്കുക",
    "balanced nutrition": "സമീകൃതാഹാരം കഴിക്കുക",
    "regular exercise": "പതിവായി വ്യായാമം ചെയ്യുക",
    "annual check up": "വാർഷിക ആരോഗ്യ പരിശോധന നടത്തുക",
    "annual checkup": "വാർഷിക ആരോഗ്യ പരിശോധന നടത്തുക",
    "adequate sleep": "ആവശ്യത്തിന് ഉറങ്ങുക",
    "bed rest": "വിശ്രമിക്കുക",
    "avoid oily & spicy foods": "എണ്ണമയമുള്ളതും എരിവുള്ളതുമായ ഭക്ഷണങ്ങൾ ഒഴിവാക്കുക",
    "avoid oily and spicy food": "എണ്ണമയമുള്ളതും എരിവുള്ളതുമായ ഭക്ഷണങ്ങൾ ഒഴിവാക്കുക",
    "before food": "ഭക്ഷണത്തിന് മുൻപ്",
    "before_food": "ഭക്ഷണത്തിന് മുൻപ്",
    "after food": "ഭക്ഷണത്തിന് ശേഷം",
    "after_food": "ഭക്ഷണത്തിന് ശേഷം",
    "with water": "വെള്ളത്തോടൊപ്പം",
    "empty stomach": "വെറുംവയറ്റിൽ",
    "at bedtime": "ഉറങ്ങുന്നതിനു മുൻപ്",
    "as directed": "നിർദ്ദേശിച്ച പ്രകാരം",
    "as needed": "ആവശ്യമുള്ളപ്പോൾ",
    "sos": "ആവശ്യമുള്ളപ്പോൾ",
    "healthy": "ആരോഗ്യമുള്ള",
    "normal": "സാധാരണ",
    "nil": "ഇല്ല",
    "yes": "അതെ",
    "no": "അല്ല",
  },
};

/**
 * Format and translate duration string (e.g. rawNum=8, rawDur="days", lang="hi" -> "8 दिन")
 * Translates week -> hafta, month -> mahina, day -> din, etc.
 */
export const formatDurationWithLanguage = (rawNum, rawDur, language = "en") => {
  let num = String(rawNum || "").trim();
  let unit = String(rawDur || "").trim();

  // If rawDur contains both number and unit (e.g. "8 days", "6 weeks", "45 hourly")
  const match = unit.match(/^(\d+)\s*(.*)$/);
  if (match) {
    if (!num) num = match[1];
    unit = (match[2] || "").trim();
  }

  // Remove leading numbers from unit
  unit = unit.replace(/^\d+\s*/, "");

  // If unit is purely numeric, clear it
  const isPureNumber = /^\d+$/.test(unit);
  if (isPureNumber) {
    if (!num) num = unit;
    unit = "";
  }

  const lowerUnit = unit.toLowerCase();
  let normalizedKey = "";
  const count = parseInt(num, 10);

  if (lowerUnit.includes("day") || lowerUnit === "daily") {
    normalizedKey = !isNaN(count) && count === 1 ? "day" : "days";
  } else if (lowerUnit.includes("week") || lowerUnit === "weekly") {
    normalizedKey = !isNaN(count) && count === 1 ? "week" : "weeks";
  } else if (lowerUnit.includes("month") || lowerUnit === "monthly") {
    normalizedKey = !isNaN(count) && count === 1 ? "month" : "months";
  } else if (lowerUnit.includes("year") || lowerUnit === "yearly") {
    normalizedKey = !isNaN(count) && count === 1 ? "year" : "years";
  } else if (lowerUnit.includes("hour") || lowerUnit === "hourly") {
    normalizedKey = !isNaN(count) && count === 1 ? "hour" : "hours";
  } else if (unit && !isPureNumber) {
    normalizedKey = lowerUnit;
  }

  if (!num && !normalizedKey) return "—";
  if (!normalizedKey) {
    normalizedKey = !isNaN(count) && count === 1 ? "day" : "days";
  }

  // Translation lookup for unit
  let displayUnit = normalizedKey;
  if (language && language !== "en") {
    const langDict = DURATION_UNIT_TRANSLATIONS[language] || DURATION_UNIT_TRANSLATIONS.hi;
    if (langDict && langDict[normalizedKey]) {
      displayUnit = langDict[normalizedKey];
    }
  }

  if (!num) return displayUnit;
  return `${num} ${displayUnit}`;
};

/**
 * Dynamically translates a single clinical phrase or short sentence using dictionaries.
 */
export const translateSinglePhrase = (phrase, language = "en") => {
  if (!phrase || typeof phrase !== "string") return phrase || "";
  const trimmed = phrase.trim();
  if (!trimmed || !language || language === "en") return trimmed;

  const langDict = CLINICAL_PHRASE_TRANSLATIONS[language] || CLINICAL_PHRASE_TRANSLATIONS.hi;
  if (!langDict) return trimmed;

  const lower = trimmed.toLowerCase();
  if (langDict[lower]) {
    return langDict[lower];
  }

  // Check with common punctuation stripped
  const cleanLower = lower.replace(/^[:\s\-•]+|[:\s\-•.]+$/g, "");
  if (langDict[cleanLower]) {
    return langDict[cleanLower];
  }

  return trimmed;
};

/**
 * Dynamically translates a clinical text (e.g. Findings, Summary, Medical History, Advice, Instructions).
 * Handles full sentences, multi-part strings, comma/semicolon/newline-separated items,
 * key-value labels, and composite sentence patterns like "Take medicines <timing>".
 */
export const translateClinicalText = (input, language = "en") => {
  if (!input || !language || language === "en") return input;

  if (Array.isArray(input)) {
    return input.map((item) => translateClinicalText(item, language));
  }

  if (typeof input === "object" && input !== null) {
    const key =
      input.translated ||
      input.title ||
      input.name ||
      input.label ||
      input.finding ||
      input.text ||
      input.instruction ||
      input.advice ||
      input.symptom_name ||
      "";
    if (key) {
      return { ...input, translated: translateClinicalText(key, language) };
    }
    return input;
  }

  if (typeof input !== "string") return input;
  const str = input.trim();
  if (!str) return str;

  const langDict = CLINICAL_PHRASE_TRANSLATIONS[language] || CLINICAL_PHRASE_TRANSLATIONS.hi;
  if (!langDict) return str;

  // Direct exact match
  const lower = str.toLowerCase();
  if (langDict[lower]) return langDict[lower];

  // Punctuation-stripped match
  const cleanLower = lower.replace(/^[:\s\-•]+|[:\s\-•.]+$/g, "");
  if (langDict[cleanLower]) return langDict[cleanLower];

  // Semicolon or Newline separated multi-instruction handling
  if (str.includes("\n") || str.includes(";")) {
    const delimiter = str.includes("\n") ? "\n" : "; ";
    const parts = str.split(/[\n;]+/);
    return parts
      .map((part) => translateClinicalText(part.trim(), language))
      .filter(Boolean)
      .join(delimiter);
  }

  // Comma-separated list handling (e.g. "Stay Hydrated, Balanced Nutrition, Annual Check Up")
  if (str.includes(",")) {
    const parts = str.split(",");
    const translatedParts = parts.map((part) => {
      const pTrim = part.trim();
      if (!pTrim) return "";
      return translateClinicalText(pTrim, language);
    });
    return translatedParts.filter(Boolean).join(", ");
  }

  // Key-value label handling (e.g. "Medical Problem: Hiatus Hernia", "Icterus: Nil")
  if (str.includes(":")) {
    const colonIdx = str.indexOf(":");
    const prefix = str.slice(0, colonIdx).trim();
    const suffix = str.slice(colonIdx + 1).trim();

    const transPrefix = langDict[prefix.toLowerCase()] || prefix;
    const transSuffix = langDict[suffix.toLowerCase()] || translateClinicalText(suffix, language);
    return `${transPrefix}: ${transSuffix}`;
  }

  // Follow-up interval sentence pattern in Advice (e.g. "Follow Up After 5 Days")
  const followupMatch = str.match(/^follow[\s-]*up\s+after\s+(\d+)\s+(days?|weeks?|months?)/i);
  if (followupMatch) {
    const num = followupMatch[1];
    const unit = followupMatch[2];
    const transDuration = formatDurationWithLanguage(num, unit, language);
    const followupSuffixes = {
      hi: "बाद फॉलो-अप करें",
      mr: "नंतर फॉलो-अप करा",
      gu: "પછી ફોલો-અપ કરો",
      ta: "பிறகு ஃபாலோ-அப் செய்யவும்",
      te: "తర్వాత ఫాలో-అప్ చేయండి",
      kn: "ನಂತರ ಫಾಲೋ-ಅಪ್ ಮಾಡಿ",
      bn: "পরে ফলো-আপ করুন",
      pa: "ਬਾਅਦ ਫਾਲੋ-ਅੱਪ ਕਰੋ",
      ur: "کے بعد فالو اپ کریں",
      ml: "ശേഷം ഫോളോ-അപ്പ് ചെയ്യുക",
    };
    const sfx = followupSuffixes[language] || followupSuffixes.hi;
    return `${transDuration} ${sfx}`;
  }

  // Pattern: "Take medicines <intake>" or "Take medicine <intake>"
  // Handles both English rest ("Take medicines after food") and already-partially-translated ("Take medicines भोजन के बाद")
  const takeMedMatch = str.match(/^(?:take\s+medicines?|take\s+meds?|take)\s+(.+)$/i);
  if (takeMedMatch) {
    const rest = takeMedMatch[1].trim();
    const transRest = translateClinicalText(rest, language);
    const suffix = TAKE_MEDICINE_SUFFIXES[language] || TAKE_MEDICINE_SUFFIXES.hi;
    if (suffix) {
      return `${transRest} ${suffix}`;
    }
  }

  // Word/subphrase replacements for compound phrases (longest match first)
  let working = str;
  const phrasesToReplace = Object.keys(langDict).sort((a, b) => b.length - a.length);
  for (const ph of phrasesToReplace) {
    if (ph.length > 2 && working.toLowerCase().includes(ph)) {
      const reg = new RegExp(`\\b${ph.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}\\b`, "gi");
      working = working.replace(reg, langDict[ph]);
    }
  }

  // Post-replacement cleanup: convert any residual "Take medicines <Non-Latin>" to "<Non-Latin> दवाइयां लें"
  const residualMatch = working.match(
    /^(?:take\s+medicines?|take\s+meds?|take)\s+([\u0900-\u0D7F\u0980-\u09FF\u0A00-\u0A7F\u0A80-\u0AFF\u0B00-\u0B7F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F\u0600-\u06FF].+)$/i
  );
  if (residualMatch) {
    const suffix = TAKE_MEDICINE_SUFFIXES[language] || TAKE_MEDICINE_SUFFIXES.hi;
    working = `${residualMatch[1].trim()} ${suffix}`;
  }

  return working;
};

/**
 * Resolves the unified medicine instruction display string.
 * Combines Intake ("Before Food") and Timing/Notes ("2 Spoon In Water"),
 * deduplicates them, and translates dynamically if language is non-English.
 *
 * @param {Object} med - The medicine object
 * @param {string} language - Target language code
 * @returns {string} The unified instruction string to display in the Instructions column
 */
export const getMedicineInstruction = (med, language = "en") => {
  if (!med) return "—";

  const isNonEn = Boolean(language && language !== "en");

  // 1. Gather all potential intake / instruction / timing texts from medicine
  const intakeText = (
    med.intake ||
    med.Intake ||
    med.Intake_obj?.title ||
    ""
  ).trim();

  const specificInstruction = (
    med.instructions ||
    med.instruction ||
    med.instructions_obj?.title ||
    med.timing ||
    med.new_instruction ||
    ""
  ).trim();

  const timingOnly = (med.timing || "").trim();

  // Distinct parts to show
  const parts = [];

  // Normalize before_food -> Before Food if needed
  const normalize = (t) => {
    if (!t) return "";
    const str = String(t).trim();
    if (str.includes("_")) {
      return str.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
    }
    return str;
  };

  const normIntake = normalize(intakeText);
  const normInstruction = normalize(specificInstruction);
  const normTiming = normalize(timingOnly);

  if (normIntake) parts.push(normIntake);
  if (normInstruction && normInstruction.toLowerCase() !== normIntake.toLowerCase()) {
    parts.push(normInstruction);
  }
  if (
    normTiming &&
    normTiming.toLowerCase() !== normIntake.toLowerCase() &&
    normTiming.toLowerCase() !== normInstruction.toLowerCase()
  ) {
    parts.push(normTiming);
  }

  // If backend provided a translated instruction string
  if (isNonEn && med.translated_instructions) {
    return med.translated_instructions;
  }

  // If no parts found, check frequency suffix (e.g. "1-0-1 (After Food)")
  if (parts.length === 0) {
    const freq = med.frequency_obj?.title || med.frequency || "";
    if (freq && freq.includes(")")) {
      const suffix = freq.split(")")[1]?.trim();
      if (suffix) parts.push(suffix);
    }
  }

  if (parts.length === 0) return "—";

  // Translate each part dynamically if non-English
  const displayParts = parts.map((part) => {
    if (!isNonEn) return part;
    const translated = translateSinglePhrase(part, language);
    return translated || part;
  });

  // Deduplicate case-insensitively
  const uniqueDisplay = [];
  const seen = new Set();
  for (const p of displayParts) {
    const key = p.toLowerCase().trim();
    if (!seen.has(key) && key) {
      seen.add(key);
      uniqueDisplay.push(p);
    }
  }

  if (uniqueDisplay.length === 0) return "—";
  if (uniqueDisplay.length === 1) return uniqueDisplay[0];

  // If two parts (e.g. "Before Food" and "2 Spoon In Water" -> "Before Food (2 Spoon In Water)")
  return `${uniqueDisplay[0]} (${uniqueDisplay[1]})`;
};

const FOLLOWUP_INTERVAL_TRANSLATIONS = {
  hi: {
    afterDays: (n) => `${n} दिन बाद`,
    afterWeeks: (n) => `${n} हफ्ते बाद`,
    afterMonths: (n) => `${n} महीने बाद`,
    today: "आज",
  },
  mr: {
    afterDays: (n) => `${n} दिवसांनंतर`,
    afterWeeks: (n) => `${n} आठवड्यांनंतर`,
    afterMonths: (n) => `${n} महिन्यांनंतर`,
    today: "आज",
  },
  gu: {
    afterDays: (n) => `${n} દિવસ પછી`,
    afterWeeks: (n) => `${n} અઠવાડિયા પછી`,
    afterMonths: (n) => `${n} મહિના પછી`,
    today: "આજે",
  },
  ta: {
    afterDays: (n) => `${n} நாட்களுக்கு பிறகு`,
    afterWeeks: (n) => `${n} வாரங்களுக்கு பிறகு`,
    afterMonths: (n) => `${n} மாதங்களுக்கு பிறகு`,
    today: "இன்று",
  },
  te: {
    afterDays: (n) => `${n} రోజుల తర్వాత`,
    afterWeeks: (n) => `${n} వారాల తర్వాత`,
    afterMonths: (n) => `${n} నెలల తర్వాత`,
    today: "ఈరోజు",
  },
  kn: {
    afterDays: (n) => `${n} ದಿನಗಳ ನಂತರ`,
    afterWeeks: (n) => `${n} ವಾರಗಳ ನಂತರ`,
    afterMonths: (n) => `${n} ತಿಂಗಳ ನಂತರ`,
    today: "ಇಂದು",
  },
  bn: {
    afterDays: (n) => `${n} দিন পরে`,
    afterWeeks: (n) => `${n} সপ্তাহ পরে`,
    afterMonths: (n) => `${n} মাস পরে`,
    today: "আজ",
  },
  pa: {
    afterDays: (n) => `${n} ਦਿਨ ਬਾਅਦ`,
    afterWeeks: (n) => `${n} ਹਫ਼ਤੇ ਬਾਅਦ`,
    afterMonths: (n) => `${n} ਮਹੀਨੇ ਬਾਅਦ`,
    today: "ਅੱਜ",
  },
  ur: {
    afterDays: (n) => `${n} دن بعد`,
    afterWeeks: (n) => `${n} ہفتے بعد`,
    afterMonths: (n) => `${n} مہینے بعد`,
    today: "آج",
  },
  ml: {
    afterDays: (n) => `${n} ദിവസങ്ങൾക്ക് ശേഷം`,
    afterWeeks: (n) => `${n} ആഴ്ചകൾക്ക് ശേഷം`,
    afterMonths: (n) => `${n} മാസങ്ങൾക്ക് ശേഷം`,
    today: "ഇന്ന്",
  },
};

const DAY_NAMES = {
  hi: { Sunday: "रविवार", Monday: "सोमवार", Tuesday: "मंगलवार", Wednesday: "बुधवार", Thursday: "गुरुवार", Friday: "शुक्रवार", Saturday: "शनिवार" },
  mr: { Sunday: "रविवार", Monday: "सोमवार", Tuesday: "मंगळवार", Wednesday: "बुधवार", Thursday: "गुरुवार", Friday: "शुक्रवार", Saturday: "शनिवार" },
  gu: { Sunday: "રવિવાર", Monday: "સોમવાર", Tuesday: "મંગળવાર", Wednesday: "બુધવાર", Thursday: "ગુરુવાર", Friday: "શુક્રવાર", Saturday: "શનિવાર" },
  ta: { Sunday: "ஞாயிறு", Monday: "திங்கள்", Tuesday: "செவ்வாய்", Wednesday: "புதன்", Thursday: "வியாழன்", Friday: "வெள்ளி", Saturday: "சனி" },
  te: { Sunday: "ఆదివారం", Monday: "సోమవారం", Tuesday: "మంగళవారం", Wednesday: "బుధవారం", Thursday: "గురువారం", Friday: "శుక్రవారం", Saturday: "శనివారం" },
  kn: { Sunday: "ಭಾನುವಾರ", Monday: "ಸೋಮವಾರ", Tuesday: "ಮಂಗಳವಾರ", Wednesday: "ಬುಧವಾರ", Thursday: "ಗುರುವಾರ", Friday: "ಶುಕ್ರವಾರ", Saturday: "ಶನಿವಾರ" },
  bn: { Sunday: "রবিবার", Monday: "সোমবার", Tuesday: "মঙ্গলবার", Wednesday: "বুধবার", Thursday: "বৃহস্পতিবার", Friday: "শুক্রবার", Saturday: "শনিবার" },
  pa: { Sunday: "ਐਤਵਾਰ", Monday: "ਸੋਮਵਾਰ", Tuesday: "ਮੰਗਲਵਾਰ", Wednesday: "ਬੁੱਧਵਾਰ", Thursday: "ਵੀਰਵਾਰ", Friday: "ਸ਼ੁੱਕਰਵਾਰ", Saturday: "ਸ਼ਨੀਵਾਰ" },
  ur: { Sunday: "اتوار", Monday: "پیر", Tuesday: "منگل", Wednesday: "بدھ", Thursday: "جمعرات", Friday: "جمعہ", Saturday: "ہفتہ" },
  ml: { Sunday: "ഞായർ", Monday: "തിങ്കൾ", Tuesday: "ചൊവ്വ", Wednesday: "ബുധൻ", Thursday: "വ്യാഴം", Friday: "വെള്ളി", Saturday: "ശനി" },
};

const MONTH_NAMES = {
  hi: { Jan: "जनवरी", Feb: "फ़रवरी", Mar: "मार्च", Apr: "अप्रैल", May: "मई", Jun: "जून", Jul: "जुलाई", Aug: "अगस्त", Sep: "सितंबर", Oct: "अक्टूबर", Nov: "नवंबर", Dec: "दिसंबर" },
  mr: { Jan: "जानेवारी", Feb: "फेब्रुवारी", Mar: "मार्च", Apr: "एप्रिल", May: "मे", Jun: "जून", Jul: "जुलै", Aug: "ऑगस्ट", Sep: "सप्टेंबर", Oct: "ऑक्टोबर", Nov: "नोव्हेंबर", Dec: "डिसेंबर" },
  gu: { Jan: "જાન્યુઆરી", Feb: "ફેબ્રુઆરી", Mar: "માર્ચ", Apr: "એપ્રિલ", May: "મે", Jun: "જૂન", Jul: "જુલાઈ", Aug: "ઓગસ્ટ", Sep: "સપ્ટેમ્બર", Oct: "ઓક્ટોબર", Nov: "નવેમ્બર", Dec: "ડિસેમ્બર" },
  ta: { Jan: "ஜனவரி", Feb: "பிப்ரவரி", Mar: "மார்ச்", Apr: "ஏப்ரல்", May: "மே", Jun: "ஜூன்", Jul: "ஜூலை", Aug: "ஆகஸ்ட்", Sep: "செப்டம்பர்", Oct: "அக்டோபர்", Nov: "நவம்பர்", Dec: "டிசம்பர்" },
  te: { Jan: "జనవరి", Feb: "ఫిబ్రవరి", Mar: "మార్చి", Apr: "ఏప్రిల్", May: "మే", Jun: "జూన్", Jul: "జూలై", Aug: "ఆగస్టు", Sep: "సెప్టెంబర్", Oct: "అక్టోబర్", Nov: "నవంబర్", Dec: "డిసెంబర్" },
  kn: { Jan: "ಜನವರಿ", Feb: "ಫೆಬ್ರವರಿ", Mar: "ಮಾರ್ಚ್", Apr: "ಏಪ್ರಿಲ್", May: "ಮೇ", Jun: "ಜೂನ್", Jul: "ಜುಲೈ", Aug: "ಆಗಸ್ಟ್", Sep: "ಸೆಪ್ಟೆಂಬರ್", Oct: "ಅಕ್ಟೋಬರ್", Nov: "ನವೆಂಬರ್", Dec: "ಡಿಸೆಂಬರ್" },
  bn: { Jan: "জানুয়ারী", Feb: "ফেব্রুয়ারী", Mar: "মার্চ", Apr: "এপ্রিল", May: "মে", Jun: "জুন", Jul: "জুলাই", Aug: "আগস্ট", Sep: "সেপ্টেম্বর", Oct: "অক্টোবর", Nov: "নভেম্বর", Dec: "ডিসেম্বর" },
  pa: { Jan: "ਜਨਵਰੀ", Feb: "ਫ਼ਰਵਰੀ", Mar: "ਮਾਰਚ", Apr: "ਅਪ੍ਰੈਲ", May: "ਮਈ", Jun: "ਜੂਨ", Jul: "ਜੁਲਾਈ", Aug: "ਅਗਸਤ", Sep: "ਸਤੰਬਰ", Oct: "ਅਕਤੂਬਰ", Nov: "ਨਵੰਬਰ", Dec: "ਦਸੰਬਰ" },
  ur: { Jan: "جنوری", Feb: "فروری", Mar: "مارچ", Apr: "اپریل", May: "مئی", Jun: "جون", Jul: "جولائی", Aug: "اگست", Sep: "ستمبر", Oct: "اکتوبر", Nov: "نومبر", Dec: "دسمبر" },
  ml: { Jan: "ജനുവരി", Feb: "ഫെബ്രുവരി", Mar: "മാർച്ച്", Apr: "ഏപ്രിൽ", May: "മേയ്", Jun: "ജൂൺ", Jul: "ജൂലൈ", Aug: "ഓഗസ്റ്റ്", Sep: "സെപ്റ്റംബർ", Oct: "ഒക്ടോബർ", Nov: "നവംബർ", Dec: "ഡിസംബർ" },
};

/**
 * Translates follow-up intervals like "After 3 days - 07 Sep 2026 (Monday)" or "Today" dynamically
 */
export const translateFollowupText = (text, language = "en") => {
  if (!text || !language || language === "en") return text;
  const l = String(language).toLowerCase().trim();
  const intervals = FOLLOWUP_INTERVAL_TRANSLATIONS[l];
  const days = DAY_NAMES[l] || {};
  const months = MONTH_NAMES[l] || {};

  let res = String(text);

  if (intervals) {
    res = res.replace(/After\s+(\d+)\s+days?/i, (_, n) => intervals.afterDays(n));
    res = res.replace(/After\s+(\d+)\s+weeks?/i, (_, n) => intervals.afterWeeks(n));
    res = res.replace(/After\s+(\d+)\s+months?/i, (_, n) => intervals.afterMonths(n));
    res = res.replace(/\bToday\b/gi, intervals.today);
  }

  for (const [dayEn, dayTr] of Object.entries(days)) {
    res = res.replace(new RegExp(`\\b${dayEn}\\b`, "g"), dayTr);
  }

  for (const [mEn, mTr] of Object.entries(months)) {
    res = res.replace(new RegExp(`\\b${mEn}\\b`, "g"), mTr);
  }

  return res;
};

