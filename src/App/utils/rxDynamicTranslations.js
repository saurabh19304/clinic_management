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

export const CLINICAL_PHRASE_TRANSLATIONS = {
  hi: {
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
    "take medicines after meals": "भोजन के बाद दवाइयां लें",
    "drink warm water": "गुनगुना पानी पिएं",
    "avoid cold food items": "ठंडी चीजों से परहेज करें",
  },
  mr: {
    // Instructions / Intakes / Timings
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
    "2 spoons in water": "पाण्यात 2 चमचे",
    "two spoons in water": "पाण्यात 2 चमचे",
    "1 spoon in water": "पाण्यात 1 चमचा",
    "apply locally": "फक्त बाह्य वापरासाठी",
    "apply externally": "फक्त बाह्य वापरासाठी",
    "for external use only": "फक्त बाह्य वापरासाठी",

    // Findings, Observations, Summary, Medical History
    "healthy": "निरोगी",
    "abdomen soft non tender": "पोट मऊ आणि वेदनारहित",
    "abdomen soft, non tender": "पोट मऊ आणि वेदनारहित",
    "difficulty chewing or biting": "चावण्यास त्रास",
    "icterus: nil": "कावीळ: नाही",
    "chest: bilateral clear": "छाती: दोन्ही बाजू स्पष्ट",
    "bilateral clear": "दोन्ही बाजू स्पष्ट",
    "clear": "स्पष्ट",
    "nil": "नाही",
    "normal": "सामान्य",
    "present": "उपस्थित",
    "absent": "अनुपस्थित",
    "yes": "होय",
    "no": "नाही",
    "good or bad: yes": "चांगले किंवा वाईट: होय",
    "good or bad": "चांगले किंवा वाईट",
    "medical problem:": "वैद्यकीय समस्या:",
    "family history:": "कौटुंबिक इतिहास:",
    "past medical history:": "मागील वैद्यकीय इतिहास:",
    "hiatus hernia": "हायटस हर्निया",
    "obesity": "लठ्ठपणा",
    "diabetes mellitus": "मधुमेह",
    "diabetes": "मधुमेह",
    "hypertension": "उच्च रक्तदाब",
    "fever": "ताप",
    "fever for 3 days": "३ दिवसांपासून ताप",
    "cough": "खोकला",
    "cold": "सर्दी",
    "throat pain": "घशात दुखणे",
    "headache": "डोकेदुखी",
    "body pain": "अंगदुखी",
    "weakness": "अशक्तपणा",
    "vomiting": "उलटी",
  },
  gu: {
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
  const cleanLower = lower.replace(/^[:\s\-•]+|[:\s\-•]+$/g, "");
  if (langDict[cleanLower]) {
    return langDict[cleanLower];
  }

  return trimmed;
};

/**
 * Dynamically translates a clinical text (e.g. Findings, Summary, Medical History, Advice).
 * Handles multi-part strings, comma-separated items, key-value labels ("Medical Problem: ...").
 */
export const translateClinicalText = (input, language = "en") => {
  if (!input || !language || language === "en") return input;

  if (Array.isArray(input)) {
    return input.map((item) => translateClinicalText(item, language));
  }

  if (typeof input === "object" && input !== null) {
    // If object with title/name/label
    const key = input.title || input.name || input.label || input.finding || input.text || input.symptom_name || "";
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

  // Direct match
  const lower = str.toLowerCase();
  if (langDict[lower]) return langDict[lower];

  // Comma-separated list handling (e.g. "Abdomen Soft Non Tender, Difficulty Chewing Or Biting, Icterus: Nil")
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

  // Word/subphrase replacements for compound phrases
  let working = str;
  const phrasesToReplace = Object.keys(langDict).sort((a, b) => b.length - a.length);
  for (const ph of phrasesToReplace) {
    if (ph.length > 2 && working.toLowerCase().includes(ph)) {
      const reg = new RegExp(`\\b${ph.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}\\b`, "gi");
      working = working.replace(reg, langDict[ph]);
    }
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

