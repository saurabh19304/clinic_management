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

export const BASE_FREQUENCY_TRANSLATIONS = {
  hi: {
    "once a week": "सप्ताह में 1 बार",
    "twice a week": "सप्ताह में 2 बार",
    "thrice a week": "सप्ताह में 3 बार",
    "three times a week": "सप्ताह में 3 बार",
    "alternate day": "एक दिन छोड़कर",
    "every alternate day": "एक दिन छोड़कर",
    "every other day": "एक दिन छोड़कर",
    "every 4 hours": "हर 4 घंटे में",
    "every 6 hours": "हर 6 घंटे में",
    "every 8 hours": "हर 8 घंटे में",
    "every 12 hours": "हर 12 घंटे में",
    "before sleep": "सोने से पहले",
    "in the morning": "सुबह में",
    "morning": "सुबह",
    "in the evening": "शाम में",
    "evening": "शाम",
    "at noon": "दोपहर में",
    "noon": "दोपहर",
    "weekly once": "सप्ताह में एक बार",
    "monthly once": "महीने में एक बार",
    "once a month": "महीने में 1 बार",
    "daily": "रोजाना",
    "every day": "प्रतिदिन",
  },
  mr: {
    "once a week": "आठवड्यातून 1 वेळा",
    "twice a week": "आठवड्यातून 2 वेळा",
    "thrice a week": "आठवड्यातून 3 वेळा",
    "three times a week": "आठवड्यातून 3 वेळा",
    "alternate day": "एक दिवस आड",
    "every alternate day": "एक दिवस आड",
    "every other day": "एक दिवस आड",
    "every 4 hours": "दर 4 तासांनी",
    "every 6 hours": "दर 6 तासांनी",
    "every 8 hours": "दर 8 तासांनी",
    "every 12 hours": "दर 12 तासांनी",
    "before sleep": "झोपण्यापूर्वी",
    "in the morning": "सकाळी",
    "morning": "सकाळ",
    "in the evening": "संध्याकाळी",
    "evening": "संध्याकाळ",
    "at noon": "दुपारी",
    "noon": "दुपार",
    "weekly once": "आठवड्यातून एकदा",
    "monthly once": "महिन्यातून एकदा",
    "once a month": "महिन्यातून 1 वेळा",
    "daily": "दररोज",
    "every day": "दररोज",
  },
  gu: {
    "once a week": "અઠવાડિયામાં 1 વાર",
    "twice a week": "અઠવાડિયામાં 2 વાર",
    "thrice a week": "અઠવાડિયામાં 3 વાર",
    "three times a week": "અઠવાડિયામાં 3 વાર",
    "alternate day": "એક દિવસ છોડીને",
    "every alternate day": "એક દિવસ છોડીને",
    "every other day": "એક દિવસ છોડીને",
    "every 4 hours": "દર 4 કલાકે",
    "every 6 hours": "દર 6 કલાકે",
    "every 8 hours": "દર 8 કલાકે",
    "every 12 hours": "દર 12 કલાકે",
    "before sleep": "સૂતા પહેલા",
    "in the morning": "સવારે",
    "morning": "સવાર",
    "in the evening": "સાંજે",
    "evening": "સાંજ",
    "at noon": "બપોરે",
    "noon": "બપોર",
    "weekly once": "અઠવાડિયામાં એક વાર",
    "monthly once": "મહિનામાં એક વાર",
    "once a month": "મહિનામાં 1 વાર",
    "daily": "દરરોજ",
    "every day": "દરરોજ",
  },
  ta: {
    "once a week": "வாரத்திற்கு 1 முறை",
    "twice a week": "வாரத்திற்கு 2 முறை",
    "thrice a week": "வாரத்திற்கு 3 முறை",
    "three times a week": "வாரத்திற்கு 3 முறை",
    "alternate day": "ஒரு நாள் விட்டு ஒரு நாள்",
    "every alternate day": "ஒரு நாள் விட்டு ஒரு நாள்",
    "every other day": "ஒரு நாள் விட்டு ஒரு நாள்",
    "every 4 hours": "ஒவ்வொரு 4 மணி நேரத்திற்கும்",
    "every 6 hours": "ஒவ்வொரு 6 மணி நேரத்திற்கும்",
    "every 8 hours": "ஒவ்வொரு 8 மணி நேரத்திற்கும்",
    "every 12 hours": "ஒவ்வொரு 12 மணி நேரத்திற்கும்",
    "before sleep": "தூங்குவதற்கு முன்",
    "in the morning": "காலையில்",
    "morning": "காலை",
    "in the evening": "மாலையில்",
    "evening": "மாலை",
    "at noon": "மதியம்",
    "noon": "மதியம்",
    "weekly once": "வாரத்திற்கு ஒரு முறை",
    "monthly once": "மாதத்திற்கு ஒரு முறை",
    "once a month": "மாதத்திற்கு 1 முறை",
    "daily": "தினசரி",
    "every day": "தினமும்",
  },
  te: {
    "once a week": "వారానికి 1 సారి",
    "twice a week": "వారానికి 2 సార్లు",
    "thrice a week": "వారానికి 3 సార్లు",
    "three times a week": "వారానికి 3 సార్లు",
    "alternate day": "రోజు విడిచి రోజు",
    "every alternate day": "రోజు విడిచి రోజు",
    "every other day": "రోజు విడిచి రోజు",
    "every 4 hours": "ప్రతి 4 గంటలకు",
    "every 6 hours": "ప్రతి 6 గంటలకు",
    "every 8 hours": "ప్రతి 8 గంటలకు",
    "every 12 hours": "ప్రతి 12 గంటలకు",
    "before sleep": "పడుకునే ముందు",
    "in the morning": "ఉదయం",
    "morning": "ఉదయం",
    "in the evening": "సాయంత్రం",
    "evening": "సాయంత్రం",
    "at noon": "మధ్యాహ్నం",
    "noon": "మధ్యాహ్నం",
    "weekly once": "వారానికి ఒకసారి",
    "monthly once": "నెలకు ఒకసారి",
    "once a month": "నెలకు 1 సారి",
    "daily": "రోజువారీ",
    "every day": "ప్రతిరోజూ",
  },
  kn: {
    "once a week": "ವಾರಕ್ಕೆ 1 ಬಾರಿ",
    "twice a week": "ವಾರಕ್ಕೆ 2 ಬಾರಿ",
    "thrice a week": "ವಾರಕ್ಕೆ 3 ಬಾರಿ",
    "three times a week": "ವಾರಕ್ಕೆ 3 ಬಾರಿ",
    "alternate day": "ದಿನ ಬಿಟ್ಟು ದಿನ",
    "every alternate day": "ದಿನ ಬಿಟ್ಟು ದಿನ",
    "every other day": "ದಿನ ಬಿಟ್ಟು ದಿನ",
    "every 4 hours": "ಪ್ರತಿ 4 ಗಂಟೆಗೆ",
    "every 6 hours": "ಪ್ರತಿ 6 ಗಂಟೆಗೆ",
    "every 8 hours": "ಪ್ರತಿ 8 ಗಂಟೆಗೆ",
    "every 12 hours": "ಪ್ರತಿ 12 ಗಂಟೆಗೆ",
    "before sleep": "ಮಲಗುವ ಮುನ್ನ",
    "in the morning": "ಬೆಳಿಗ್ಗೆ",
    "morning": "ಬೆಳಿಗ್ಗೆ",
    "in the evening": "ಸಂಜೆ",
    "evening": "ಸಂಜೆ",
    "at noon": "ಮಧ್ಯಾಹ್ನ",
    "noon": "ಮಧ್ಯಾಹ್ನ",
    "weekly once": "ವಾರಕ್ಕೆ ಒಮ್ಮೆ",
    "monthly once": "ತಿಂಗಳಿಗೆ ಒಮ್ಮೆ",
    "once a month": "ತಿಂಗಳಿಗೆ 1 ಬಾರಿ",
    "daily": "ಪ್ರತಿದಿನ",
    "every day": "ಪ್ರತಿದಿನ",
  },
  bn: {
    "once a week": "সপ্তাহে ১ বার",
    "twice a week": "সপ্তাহে ২ বার",
    "thrice a week": "সপ্তাহে ৩ বার",
    "three times a week": "সপ্তাহে ৩ বার",
    "alternate day": "একদিন পর পর",
    "every alternate day": "একদিন পর পর",
    "every other day": "একদিন পর পর",
    "every 4 hours": "প্রতি ৪ ঘণ্টা পর",
    "every 6 hours": "প্রতি ৬ ঘণ্টা পর",
    "every 8 hours": "প্রতি ৮ ঘণ্টা পর",
    "every 12 hours": "প্রতি ১২ ঘণ্টা পর",
    "before sleep": "ঘুমানোর আগে",
    "in the morning": "সকালে",
    "morning": "সকাল",
    "in the evening": "সন্ধ্যায়",
    "evening": "সন্ধ্যা",
    "at noon": "দুপুরে",
    "noon": "দুপুর",
    "weekly once": "সপ্তাহে একবার",
    "monthly once": "মাসে একবার",
    "once a month": "মাসে ১ বার",
    "daily": "প্রতিদিন",
    "every day": "প্রতিদিন",
  },
  pa: {
    "once a week": "ਹਫ਼ਤੇ ਵਿੱਚ 1 ਵਾਰ",
    "twice a week": "ਹਫ਼ਤੇ ਵਿੱਚ 2 ਵਾਰ",
    "thrice a week": "ਹਫ਼ਤੇ ਵਿੱਚ 3 ਵਾਰ",
    "three times a week": "ਹਫ਼ਤੇ ਵਿੱਚ 3 ਵਾਰ",
    "alternate day": "ਇੱਕ ਦਿਨ ਛੱਡ ਕੇ",
    "every alternate day": "ਇੱਕ ਦਿਨ ਛੱਡ ਕੇ",
    "every other day": "ਇੱਕ ਦਿਨ ਛੱਡ ਕੇ",
    "every 4 hours": "ਹਰ 4 ਘੰਟੇ ਬਾਅਦ",
    "every 6 hours": "ਹਰ 6 ਘੰਟੇ ਬਾਅਦ",
    "every 8 hours": "ਹਰ 8 ਘੰਟੇ ਬਾਅਦ",
    "every 12 hours": "ਹਰ 12 ਘੰਟੇ ਬਾਅਦ",
    "before sleep": "ਸੌਣ ਤੋਂ ਪਹਿਲਾਂ",
    "in the morning": "ਸਵੇਰੇ",
    "morning": "ਸਵੇਰ",
    "in the evening": "ਸ਼ਾਮ ਨੂੰ",
    "evening": "ਸ਼ਾਮ",
    "at noon": "ਦੁਪਹਿਰੇ",
    "noon": "ਦੁਪਹਿਰ",
    "weekly once": "ਹਫ਼ਤੇ ਵਿੱਚ ਇੱਕ ਵਾਰ",
    "monthly once": "ਮਹੀਨੇ ਵਿੱਚ ਇੱਕ ਵਾਰ",
    "once a month": "ਮਹੀਨੇ ਵਿੱਚ 1 ਵਾਰ",
    "daily": "ਰੋਜ਼ਾਨਾ",
    "every day": "ਹਰ ਰੋਜ਼",
  },
  ur: {
    "once a week": "ہفتے میں 1 بار",
    "twice a week": "ہفتے میں 2 بار",
    "thrice a week": "ہفتے میں 3 بار",
    "three times a week": "ہفتے میں 3 بار",
    "alternate day": "ایک دن چھوڑ کر",
    "every alternate day": "ایک دن چھوڑ کر",
    "every other day": "ایک دن چھوڑ کر",
    "every 4 hours": "ہر 4 گھنٹے بعد",
    "every 6 hours": "ہر 6 گھنٹے بعد",
    "every 8 hours": "ہر 8 گھنٹے بعد",
    "every 12 hours": "ہر 12 گھنٹے بعد",
    "before sleep": "سونے سے پہلے",
    "in the morning": "صبح میں",
    "morning": "صبح",
    "in the evening": "شام میں",
    "evening": "شام",
    "at noon": "دوپہر میں",
    "noon": "دوپہر",
    "weekly once": "ہفتے میں ایک بار",
    "monthly once": "مہینے میں ایک بار",
    "once a month": "مہینے میں 1 بار",
    "daily": "روزانہ",
    "every day": "ہر روز",
  },
  ml: {
    "once a week": "ആഴ്ചയിൽ 1 തവണ",
    "twice a week": "ആഴ്ചയിൽ 2 തവണ",
    "thrice a week": "ആഴ്ചയിൽ 3 തവണ",
    "three times a week": "ആഴ്ചയിൽ 3 തവണ",
    "alternate day": "ഒരു ദിവസം ഇടവിട്ട്",
    "every alternate day": "ഒരു ദിവസം ഇടവിട്ട്",
    "every other day": "ഒരു ദിവസം ഇടവിട്ട്",
    "every 4 hours": "ഓരോ 4 മണിക്കൂറിലും",
    "every 6 hours": "ഓരോ 6 മണിക്കൂറിലും",
    "every 8 hours": "ഓരോ 8 മണിക്കൂറിലും",
    "every 12 hours": "ഓരോ 12 മണിക്കൂറിലും",
    "before sleep": "ഉറങ്ങുന്നതിനു മുൻപ്",
    "in the morning": "രാവിലെ",
    "morning": "രാവിലെ",
    "in the evening": "വൈകുന്നേരം",
    "evening": "വൈകുന്നേരം",
    "at noon": "ഉച്ചയ്ക്ക്",
    "noon": "ഉച്ച",
    "weekly once": "ആഴ്ചയിൽ ഒരിക്കൽ",
    "monthly once": "മാസത്തിൽ ഒരിക്കൽ",
    "once a month": "മാസത്തിൽ 1 തവണ",
    "daily": "ദിവസേന",
    "every day": "ദിവസവും",
  },
};

export const BASE_INSTRUCTION_TRANSLATIONS = {
  hi: {
    "if fever": "बुखार होने पर",
    "day afternoon": "दिन दोपहर",
    "with warm water": "गुनगुने पानी के साथ",
    "with milk": "दूध के साथ",
    "with food": "भोजन के साथ",
    "empty stomach": "खाली पेट",
    "at bedtime": "सोते समय",
    "as directed": "निर्देशानुसार",
    "apply gently": "धीरे से लगाएं",
    "after breakfast": "नाश्ते के बाद",
    "after lunch": "दोपहर के भोजन के बाद",
    "after dinner": "रात के खाने के बाद",
    "before breakfast": "नाश्ते से पहले",
    "before dinner": "रात के खाने से पहले",
    "empty stomach in morning": "सुबह खाली पेट",
    "do not swallow": "निगलें नहीं",
    "chew properly": "अच्छी तरह चबाएं",
    "dissolve in water": "पानी में घोलें",
    "apply locally": "प्रभावित जगह पर लगाएं",
    "gargle twice daily": "दिन में दो बार गरारे करें",
    "apply thin layer": "पतली परत लगाएं",
    "shake well before use": "उपयोग से पहले अच्छी तरह हिलाएं",
    "avoid sunlight after applying": "लगाने के बाद धूप से बचें",
    "take with plenty of fluids": "खूब सारे तरल पदार्थ के साथ लें",
    "for external use only": "केवल बाहरी उपयोग के लिए",
    "instill 2 drops in each eye": "दोनों आंखों में 2-2 बूंद डालें",
    "instill 2 drops in each ear": "दोनों कानों में 2-2 बूंद डालें",
    "inhale deeply": "गहरी सांस अंदर खींचें",
    "swallow whole": "पूरी गोली निगलें",
    "do not crush or chew": "तोड़ें या चबाएं नहीं",
    "rinse mouth after use": "उपयोग के बाद मुंह धोएं",
    "take 30 mins before meals": "भोजन से 30 मिनट पहले लें",
    "take 30 minutes before meals": "भोजन से 30 मिनट पहले लें",
    "take 30 mins before food": "भोजन से 30 मिनट पहले लें",
  },
  mr: {
    "if fever": "ताप आल्यास",
    "day afternoon": "दिवसा दुपारी",
    "with warm water": "कोमट पाण्यासोबत",
    "with milk": "दुधासोबत",
    "with food": "जेवणासोबत",
    "empty stomach": "उपाशी पोटी",
    "at bedtime": "झोपताना",
    "as directed": "सल्ल्यानुसार",
    "apply gently": "हळूवारपणे लावा",
    "after breakfast": "नाश्त्यानंतर",
    "after lunch": "दुपारच्या जेवणानंतर",
    "after dinner": "रात्रीच्या जेवणानंतर",
    "before breakfast": "नाश्त्यापूर्वी",
    "before dinner": "रात्रीच्या जेवणापूर्वी",
    "empty stomach in morning": "सकाळी उपाशी पोटी",
    "do not swallow": "गिळू नका",
    "chew properly": "व्यवस्थित चावून खा",
    "dissolve in water": "पाण्यात विरघळवून घ्या",
    "apply locally": "बाधित भागावर लावा",
    "gargle twice daily": "दिवसातून दोनदा गुळण्या करा",
    "apply thin layer": "पातळ थर लावा",
    "shake well before use": "वापरण्यापूर्वी बाटली चांगली हलवा",
    "avoid sunlight after applying": "लावल्यानंतर सूर्यप्रकाश टाळा",
    "take with plenty of fluids": "भरपूर द्रवांसोबत घ्या",
    "for external use only": "फक्त बाह्य वापरासाठी",
    "instill 2 drops in each eye": "दोन्ही डोळ्यांत २-२ थेंब टाका",
    "instill 2 drops in each ear": "दोन्ही कानांत २-२ थेंब टाका",
    "inhale deeply": "दीर्घ श्वास घ्या",
    "swallow whole": "गोळी पूर्ण गिळा",
    "do not crush or chew": "बारीक करू नका किंवा चावू नका",
    "rinse mouth after use": "वापरल्यानंतर तोंड धुवा",
    "take 30 mins before meals": "जेवणापूर्वी ३० मिनिटे घ्या",
    "take 30 minutes before meals": "जेवणापूर्वी ३० मिनिटे घ्या",
    "take 30 mins before food": "जेवणापूर्वी ३० मिनिटे घ्या",
  },
  gu: {
    "if fever": "તાવ આવે ત્યારે",
    "day afternoon": "દિવસ બપોરે",
    "with warm water": "હૂંફાળા પાણી સાથે",
    "with milk": "દૂધ સાથે",
    "with food": "ખોરાક સાથે",
    "empty stomach": "ખાલી પેટે",
    "at bedtime": "સૂતી વખતે",
    "as directed": "સૂચના મુજબ",
    "apply gently": "ધીમેથી લગાવો",
    "after breakfast": "નાસ્તા પછી",
    "after lunch": "બપોરના ભોજન પછી",
    "after dinner": "રાત્રિના ભોજન પછી",
    "before breakfast": "નાસ્તા પહેલાં",
    "before dinner": "રાત્રિના ભોજન પહેલાં",
    "empty stomach in morning": "સવારે ખાલી પેટે",
    "do not swallow": "ગળવું નહીં",
    "chew properly": "બરાબર ચાવીને ખાવ",
    "dissolve in water": "પાણીમાં ઓગાળીને લો",
    "apply locally": "અસરગ્રસ્ત ભાગ પર લગાવો",
    "gargle twice daily": "દિવસમાં બે વાર કોગળા કરો",
    "apply thin layer": "પાતળું પડ લગાવો",
    "shake well before use": "વાપરતા પહેલાં બરાબર હલાવો",
    "avoid sunlight after applying": "લગાવ્યા પછી તડકો ટાળો",
    "take with plenty of fluids": "પુષ્કળ પ્રવાહી સાથે લો",
    "for external use only": "માત્ર બહારના ઉપયોગ માટે",
    "instill 2 drops in each eye": "બંને આંખમાં ૨-૨ ટીપાં નાખો",
    "instill 2 drops in each ear": "બંને કાનમાં ૨-૨ ટીપાં નાખો",
    "inhale deeply": "ઊંડો શ્વાસ લો",
    "swallow whole": "આખી ગોળી ગળી જવી",
    "do not crush or chew": "ભાંગવી કે ચાવવી નહીં",
    "rinse mouth after use": "ઉપયોગ પછી મોં ધોઈ લો",
    "take 30 mins before meals": "જમ્યા પહેલાં ૩૦ મિનિટ લો",
    "take 30 minutes before meals": "જમ્યા પહેલાં ૩૦ મિનિટ લો",
    "take 30 mins before food": "જમ્યા પહેલાં ૩૦ મિનિટ લો",
  },
  ta: {
    "if fever": "காய்ச்சல் இருந்தால்",
    "day afternoon": "பகல் மதியம்",
    "with warm water": "வெதுவெதுப்பான நீருடன்",
    "with milk": "பாலுடன்",
    "with food": "உணவுடன்",
    "empty stomach": "வெறும் வயிற்றில்",
    "at bedtime": "படுக்கைக்கு முன்",
    "as directed": "மருத்துவர் கூறியபடி",
    "apply gently": "மெதுவாக தடவவும்",
    "after breakfast": "காலை உணவுக்குப் பின்",
    "after lunch": "மதிய உணவுக்குப் பின்",
    "after dinner": "இரவு உணவுக்குப் பின்",
    "before breakfast": "காலை உணவுக்கு முன்",
    "before dinner": "இரவு உணவுக்கு முன்",
    "empty stomach in morning": "காலையில் வெறும் வயிற்றில்",
    "do not swallow": "விழுங்க வேண்டாம்",
    "chew properly": "நன்றாக மென்று சாப்பிடவும்",
    "dissolve in water": "தண்ணீரில் கரைத்து குடிக்கவும்",
    "apply locally": "பாதிக்கப்பட்ட இடத்தில் தடவவும்",
    "gargle twice daily": "ஒரு நாளைக்கு இருமுறை வாய் கொப்பளிக்கவும்",
    "apply thin layer": "மெல்லிய படலமாக தடவவும்",
    "shake well before use": "பயன்படுத்துவதற்கு முன் நன்றாக குலுக்கவும்",
    "avoid sunlight after applying": "தடவிய பின் வெயிலில் செல்ல வேண்டாம்",
    "take with plenty of fluids": "அதிக திரவங்களுடன் எடுத்துக்கொள்ளவும்",
    "for external use only": "வெளிப்புற பயன்பாட்டிற்கு மட்டுமே",
    "instill 2 drops in each eye": "ஒவ்வொரு கண்ணிலும் 2 சொட்டுகள் விடவும்",
    "instill 2 drops in each ear": "ஒவ்வொரு காதிலும் 2 சொட்டுகள் விடவும்",
    "inhale deeply": "ஆழமாக சுவாசிக்கவும்",
    "swallow whole": "முழு மாத்திரையை விழுங்கவும்",
    "do not crush or chew": "நசுக்கவோ அல்லது மெல்லவோ கூடாது",
    "rinse mouth after use": "பயன்பாட்டிற்குப் பின் வாயைக் கொப்பளிக்கவும்",
    "take 30 mins before meals": "உணவுக்கு 30 நிமிடங்களுக்கு முன் எடுக்கவும்",
    "take 30 minutes before meals": "உணவுக்கு 30 நிமிடங்களுக்கு முன் எடுக்கவும்",
    "take 30 mins before food": "உணவுக்கு 30 நிமிடங்களுக்கு முன் எடுக்கவும்",
  },
  te: {
    "if fever": "జ్వరం వస్తే",
    "day afternoon": "పగలు మధ్యాహ్నం",
    "with warm water": "గోరువెచ్చని నీటితో",
    "with milk": "పాలతో",
    "with food": "ఆహారంతో పాటు",
    "empty stomach": "ఖాళీ కడుపుతో",
    "at bedtime": "పడుకునే ముందు",
    "as directed": "సూచించిన విధంగా",
    "apply gently": "సున్నితంగా రాయండి",
    "after breakfast": "అల్పాహారం తర్వాత",
    "after lunch": "మధ్యాహ్న భోజనం తర్వాత",
    "after dinner": "రాత్రి భోజనం తర్వాత",
    "before breakfast": "అల్పాహారానికి ముందు",
    "before dinner": "రాత్రి భోజనానికి ముందు",
    "empty stomach in morning": "ఉదయం ఖాళీ కడుపుతో",
    "do not swallow": "మింగకూడదు",
    "chew properly": "బాగా నమిలి తినండి",
    "dissolve in water": "నీటిలో కరిగించి తాగండి",
    "apply locally": "బాధిత ప్రదేశంలో రాయండి",
    "gargle twice daily": "రోజుకు రెండుసార్లు పుక్కిలించండి",
    "apply thin layer": "సన్నని పొరగా రాయండి",
    "shake well before use": "ఉపయోగించే ముందు బాగా కదిలించండి",
    "avoid sunlight after applying": "రాసిన తర్వాత ఎండ తగలకుండా చూసుకోండి",
    "take with plenty of fluids": "ఎక్కువ ద్రవాలతో తీసుకోండి",
    "for external use only": "బాహ్య వినియోగానికి మాత్రమే",
    "instill 2 drops in each eye": "ప్రతి కంటిలో 2 చుక్కలు వేయండి",
    "instill 2 drops in each ear": "ప్రతి చెవిలో 2 చుక్కలు వేయండి",
    "inhale deeply": "లోతుగా శ్వాస తీసుకోండి",
    "swallow whole": "పూర్తిగా మింగండి",
    "do not crush or chew": "నలగగొట్టడం లేదా నమలడం చేయవద్దు",
    "rinse mouth after use": "ఉపయోగించిన తర్వాత నోరు కడుక్కోండి",
    "take 30 mins before meals": "భోజనానికి 30 నిమిషాల ముందు తీసుకోండి",
    "take 30 minutes before meals": "భోజనానికి 30 నిమిషాల ముందు తీసుకోండి",
    "take 30 mins before food": "భోజనానికి 30 నిమిషాల ముందు తీసుకోండి",
  },
  kn: {
    "if fever": "ಜ್ವರ ಬಂದಾಗ",
    "day afternoon": "ಹಗಲು ಮಧ್ಯಾಹ್ನ",
    "with warm water": "ಬೆಚ್ಚಗಿನ ನೀರಿನೊಂದಿಗೆ",
    "with milk": "ಹಾಲಿನೊಂದಿಗೆ",
    "with food": "ಆಹಾರದೊಂದಿಗೆ",
    "empty stomach": "ಖಾಲಿ ಹೊಟ್ಟೆಯಲ್ಲಿ",
    "at bedtime": "ಮಲಗುವ ಮುನ್ನ",
    "as directed": "ಸೂಚಿಸಿದಂತೆ",
    "apply gently": "ಮೃದುವಾಗಿ ಹಚ್ಚಿ",
    "after breakfast": "ತಿಂಡಿಯ ನಂತರ",
    "after lunch": "ಮಧ್ಯಾಹ್ನದ ಊಟದ ನಂತರ",
    "after dinner": "ರಾತ್ರಿಯ ಊಟದ ನಂತರ",
    "before breakfast": "ತಿಂಡಿಗೆ ಮುಂಚೆ",
    "before dinner": "ರಾತ್ರಿಯ ಊಟಕ್ಕೆ ಮುಂಚೆ",
    "empty stomach in morning": "ಬೆಳಿಗ್ಗೆ ಖಾಲಿ ಹೊಟ್ಟೆಯಲ್ಲಿ",
    "do not swallow": "ನುಂಗಬೇಡಿ",
    "chew properly": "ಚೆನ್ನಾಗಿ ಅಗಿದು ತಿನ್ನಿ",
    "dissolve in water": "ನೀರಿನಲ್ಲಿ ಕರಗಿಸಿ",
    "apply locally": "ಬಾಧಿತ ಜಾಗಕ್ಕೆ ಹಚ್ಚಿ",
    "gargle twice daily": "ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ ಗಂಟಲು ಮುಕ್ಕಳಿಸಿ",
    "apply thin layer": "ತೆಳುವಾದ ಪದರವನ್ನು ಹಚ್ಚಿ",
    "shake well before use": "ಬಳಸುವ ಮುನ್ನ ಚೆನ್ನಾಗಿ ಕುಲುಕಿ",
    "avoid sunlight after applying": "ಹಚ್ಚಿದ ನಂತರ ಬಿಸಿಲಿಗೆ ಹೋಗಬೇಡಿ",
    "take with plenty of fluids": "ಧಾರಾಳ ದ್ರವಾಹಾರದೊಂದಿಗೆ ತೆಗೆದುಕೊಳ್ಳಿ",
    "for external use only": "ಕೇವಲ ಬಾಹ್ಯ ಬಳಕೆಗೆ ಮಾತ್ರ",
    "instill 2 drops in each eye": "ಪ್ರತಿ ಕಣ್ಣಿಗೆ 2 ಹನಿಗಳನ್ನು ಹಾಕಿ",
    "instill 2 drops in each ear": "ಪ್ರತಿ ಕಿವಿಗೆ 2 ಹನಿಗಳನ್ನು ಹಾಕಿ",
    "inhale deeply": "ಆಳವಾಗಿ ಉಸಿರೆಳೆದುಕೊಳ್ಳಿ",
    "swallow whole": "ಪೂರ್ಣ ಮಾತ್ರೆಯನ್ನು ನುಂಗಿ",
    "do not crush or chew": "ಪುಡಿಮಾಡಬೇಡಿ ಅಥವಾ ಅಗಿಯಬೇಡಿ",
    "rinse mouth after use": "ಬಳಕೆಯ ನಂತರ ಬಾಯಿ ತೊಳೆಯಿರಿ",
    "take 30 mins before meals": "ಊಟಕ್ಕೆ 30 ನಿಮಿಷಗಳ ಮೊದಲು ತೆಗೆದುಕೊಳ್ಳಿ",
    "take 30 minutes before meals": "ಊಟಕ್ಕೆ 30 ನಿಮಿಷಗಳ ಮೊದಲು ತೆಗೆದುಕೊಳ್ಳಿ",
    "take 30 mins before food": "ಊಟಕ್ಕೆ 30 ನಿಮಿಷಗಳ ಮೊದಲು ತೆಗೆದುಕೊಳ್ಳಿ",
  },
  bn: {
    "if fever": "জ্বর হলে",
    "day afternoon": "দিনের বেলা দুপুর",
    "with warm water": "ঈষদুষ্ণ জলের সাথে",
    "with milk": "দুধের সাথে",
    "with food": "খাবারের সাথে",
    "empty stomach": "খালি পেটে",
    "at bedtime": "ঘুমানোর সময়",
    "as directed": "নির্দেশ অনুযায়ী",
    "apply gently": "আলতো করে লাগান",
    "after breakfast": "প্রাতঃরাশের পর",
    "after lunch": "দুপুরের খাবারের পর",
    "after dinner": "রাতের খাবারের পর",
    "before breakfast": "প্রাতঃরাশের আগে",
    "before dinner": "রাতের খাবারের আগে",
    "empty stomach in morning": "সকালে খালি পেটে",
    "do not swallow": "গিলবেন না",
    "chew properly": "ভালোভাবে চিবিয়ে নিন",
    "dissolve in water": "জলে গুলে নিন",
    "apply locally": "আক্রান্ত স্থানে লাগান",
    "gargle twice daily": "দিনে দুবার গার্গল করুন",
    "apply thin layer": "পাতলা প্রলেপ লাগান",
    "shake well before use": "ব্যবহারের পূর্বে ভালো করে ঝাঁকিয়ে নিন",
    "avoid sunlight after applying": "লাগানোর পর রোদে যাবেন না",
    "take with plenty of fluids": "প্রচুর তরলের সাথে নিন",
    "for external use only": "শুধুমাত্র বাহ্যিক ব্যবহারের জন্য",
    "instill 2 drops in each eye": "প্রতিটি চোখে ২ ফোঁটা করে দিন",
    "instill 2 drops in each ear": "প্রতিটি কানে ২ ফোঁটা করে দিন",
    "inhale deeply": "গভীর শ্বাস নিন",
    "swallow whole": "পুরো ওষুধটি গিলে ফেলুন",
    "do not crush or chew": "গুঁড়ো করবেন না বা চিবাবেন না",
    "rinse mouth after use": "ব্যবহারের পর মুখ ধুয়ে ফেলুন",
    "take 30 mins before meals": "খাবারের ৩০ মিনিট আগে নিন",
    "take 30 minutes before meals": "খাবারের ৩০ মিনিট আগে নিন",
    "take 30 mins before food": "খাবারের ৩০ মিনিট আগে নিন",
  },
  pa: {
    "if fever": "ਬੁਖ਼ਾਰ ਹੋਣ 'ਤੇ",
    "day afternoon": "ਦਿਨ ਦੁਪਹਿਰ",
    "with warm water": "ਕੋਸੇ ਪਾਣੀ ਨਾਲ",
    "with milk": "ਦੁੱਧ ਨਾਲ",
    "with food": "ਭੋਜਨ ਨਾਲ",
    "empty stomach": "ਖ਼ਾਲੀ ਪੇਟ",
    "at bedtime": "ਸੌਣ ਵੇਲੇ",
    "as directed": "ਹਿਦਾਇਤ ਅਨੁਸਾਰ",
    "apply gently": "ਹੌਲੀ ਜਿਹੀ ਲਗਾਓ",
    "after breakfast": "ਨਾਸ਼ਤੇ ਤੋਂ ਬਾਅਦ",
    "after lunch": "ਦੁਪਹਿਰ ਦੇ ਖਾਣੇ ਤੋਂ ਬਾਅਦ",
    "after dinner": "ਰਾਤ ਦੇ ਖਾਣੇ ਤੋਂ ਬਾਅਦ",
    "before breakfast": "ਨਾਸ਼ਤੇ ਤੋਂ ਪਹਿਲਾਂ",
    "before dinner": "ਰਾਤ ਦੇ ਖਾਣੇ ਤੋਂ ਪਹਿਲਾਂ",
    "empty stomach in morning": "ਸਵੇਰੇ ਖ਼ਾਲੀ ਪੇਟ",
    "do not swallow": "ਨਿਗਲੋ ਨਾ",
    "chew properly": "ਚੰਗੀ ਤਰ੍ਹਾਂ ਚਬਾਓ",
    "dissolve in water": "ਪਾਣੀ ਵਿੱਚ ਘੋਲ ਕੇ ਲਓ",
    "apply locally": "ਪ੍ਰਭਾਵਿਤ ਥਾਂ 'ਤੇ ਲਗਾਓ",
    "gargle twice daily": "ਦਿਨ ਵਿੱਚ ਦੋ ਵਾਰ ਕੁਰਲੀ/ਗਰਾਰੇ ਕਰੋ",
    "apply thin layer": "ਪਤਲੀ ਪਰਤ ਲਗਾਓ",
    "shake well before use": "ਵਰਤਣ ਤੋਂ ਪਹਿਲਾਂ ਚੰਗੀ ਤਰ੍ਹਾਂ ਹਿਲਾਓ",
    "avoid sunlight after applying": "ਲਗਾਉਣ ਤੋਂ ਬਾਅਦ ਧੁੱਪ ਤੋਂ ਬਚੋ",
    "take with plenty of fluids": "ਖੂਬ ਤਰਲ ਪਦਾਰਥਾਂ ਨਾਲ ਲਓ",
    "for external use only": "ਸਿਰਫ਼ ਬਾਹਰੀ ਵਰਤੋਂ ਲਈ",
    "instill 2 drops in each eye": "ਦੋਵਾਂ ਅੱਖਾਂ ਵਿੱਚ 2-2 ਬੂੰਦਾਂ ਪਾਓ",
    "instill 2 drops in each ear": "ਦੋਵਾਂ ਕੰਨਾਂ ਵਿੱਚ 2-2 ਬੂੰਦਾਂ ਪਾਓ",
    "inhale deeply": "ਡੂੰਘਾ ਸਾਹ ਅੰਦਰ ਖਿੱਚੋ",
    "swallow whole": "ਪੂਰੀ ਗੋਲੀ ਨਿਗਲੋ",
    "do not crush or chew": "ਤੋੜੋ ਜਾਂ ਚਬਾਓ ਨਾ",
    "rinse mouth after use": "ਵਰਤੋਂ ਤੋਂ ਬਾਅਦ ਮੂੰਹ ਧੋਵੋ",
    "take 30 mins before meals": "ਖਾਣੇ ਤੋਂ 30 ਮਿੰਟ ਪਹਿਲਾਂ ਲਓ",
    "take 30 minutes before meals": "ਖਾਣੇ ਤੋਂ 30 ਮਿੰਟ ਪਹਿਲਾਂ ਲਓ",
    "take 30 mins before food": "ਖਾਣੇ ਤੋਂ 30 ਮਿੰਟ ਪਹਿਲਾਂ ਲਓ",
  },
  ur: {
    "if fever": "بخار ہونے پر",
    "day afternoon": "دن دوپہر",
    "with warm water": "نیم گرم پانی کے ساتھ",
    "with milk": "دودھ کے ساتھ",
    "with food": "کھانے کے ساتھ",
    "empty stomach": "نہار منہ",
    "at bedtime": "سوتے وقت",
    "as directed": "ہدایت کے مطابق",
    "apply gently": "آہستگی سے لگائیں",
    "after breakfast": "ناشتے کے بعد",
    "after lunch": "دوپہر کے کھانے کے بعد",
    "after dinner": "رات کے کھانے کے بعد",
    "before breakfast": "ناشتے سے پہلے",
    "before dinner": "رات کے کھانے سے پہلے",
    "empty stomach in morning": "صبح نہار منہ",
    "do not swallow": "نگلیں نہیں",
    "chew properly": "اچھی طرح چبا کر کھائیں",
    "dissolve in water": "پانی میں گھول کر لیں",
    "apply locally": "متاثرہ جگہ پر لگائیں",
    "gargle twice daily": "دن میں دو بار غرارے کریں",
    "apply thin layer": "باریک تہہ لگائیں",
    "shake well before use": "استعمال سے پہلے اچھی طرح ہلائیں",
    "avoid sunlight after applying": "لگانے کے بعد دھوپ سے بچیں",
    "take with plenty of fluids": "بہت زیادہ سیال کے ساتھ لیں",
    "for external use only": "صرف بیرونی استعمال کے لیے",
    "instill 2 drops in each eye": "دونوں آنکھوں میں 2-2 قطرے ڈالیں",
    "instill 2 drops in each ear": "دونوں کانوں میں 2-2 قطرے ڈالیں",
    "inhale deeply": "گہرا سانس لیں",
    "swallow whole": "پوری گولی نگلیں",
    "do not crush or chew": "توڑیں یا چبائیں نہیں",
    "rinse mouth after use": "استعمال کے بعد کلی کریں",
    "take 30 mins before meals": "کھانے سے 30 منٹ پہلے لیں",
    "take 30 minutes before meals": "کھانے سے 30 منٹ پہلے لیں",
    "take 30 mins before food": "کھانے سے 30 منٹ پہلے لیں",
  },
  ml: {
    "if fever": "പനി ഉണ്ടെങ്കിൽ",
    "day afternoon": "പകൽ ഉച്ചയ്ക്ക്",
    "with warm water": "ചെറുചൂടുവെള്ളത്തോടൊപ്പം",
    "with milk": "പാലിനൊപ്പം",
    "with food": "ഭക്ഷണത്തോടൊപ്പം",
    "empty stomach": "വെറുംവയറ്റിൽ",
    "at bedtime": "ഉറങ്ങാൻ പോകുന്നതിനു മുൻപ്",
    "as directed": "നിർദ്ദേശിച്ച പ്രകാരം",
    "apply gently": "പതുക്കെ പുരട്ടുക",
    "after breakfast": "പ്രഭാതഭക്ഷണത്തിന് ശേഷം",
    "after lunch": "ഉച്ചഭക്ഷണത്തിന് ശേഷം",
    "after dinner": "അത്താഴത്തിന് ശേഷം",
    "before breakfast": "പ്രഭാതഭക്ഷണത്തിന് മുൻപ്",
    "before dinner": "അത്താഴത്തിന് മുൻപ്",
    "empty stomach in morning": "രാവിലെ വെറുംവയറ്റിൽ",
    "do not swallow": "വിഴുങ്ങരുത്",
    "chew properly": "നന്നായി ചവച്ചരച്ച് കഴിക്കുക",
    "dissolve in water": "വെള്ളത്തിൽ ലയിപ്പിച്ചു കഴിക്കുക",
    "apply locally": "ബാധിച്ച ഭാഗത്ത് പുരട്ടുക",
    "gargle twice daily": "ദിവസവും രണ്ടുതവണ കവിൾക്കൊള്ളുക",
    "apply thin layer": "നേരിയ പാളിയായി പുരട്ടുക",
    "shake well before use": "ഉപയോഗിക്കുന്നതിന് മുൻപ് നന്നായി കുലുക്കുക",
    "avoid sunlight after applying": "പുരട്ടിയ ശേഷം വെയിൽ കൊള്ളരുത്",
    "take with plenty of fluids": "ധാരാളം വെള്ളത്തോടൊപ്പം കഴിക്കുക",
    "for external use only": "ബാഹ്യ ഉപയോഗത്തിന് മാത്രം",
    "instill 2 drops in each eye": "ഓരോ കണ്ണിലും 2 തുള്ളി വീതം ഒഴിക്കുക",
    "instill 2 drops in each ear": "ഓരോ ചെവിയിലും 2 തുള്ളി വീതം ഒഴിക്കുക",
    "inhale deeply": "ദീർഘമായി ശ്വാസമെടുക്കുക",
    "swallow whole": "ഗുളിക മുഴുവനായി വിഴുങ്ങുക",
    "do not crush or chew": "പൊടിക്കുകയോ ചവയ്ക്കുകയോ ചെയ്യരുത്",
    "rinse mouth after use": "ഉപയോഗിച്ചതിന് ശേഷം വായ കഴുകുക",
    "take 30 mins before meals": "ഭക്ഷണത്തിന് 30 മിനിറ്റ് മുൻപ് കഴിക്കുക",
    "take 30 minutes before meals": "ഭക്ഷണത്തിന് 30 മിനിറ്റ് മുൻപ് കഴിക്കുക",
    "take 30 mins before food": "ഭക്ഷണത്തിന് 30 മിനിറ്റ് മുൻപ് കഴിക്കുക",
  },
};

const RAW_CLINICAL_PHRASE_TRANSLATIONS = {
  hi: {
    // Clinical monitoring & note phrases
    "check liver enzymes": "लिवर एंजाइम की जांच कराएं",
    "liver enzymes": "लिवर एंजाइम",
    "check liver function": "लिवर फंक्शन की जांच कराएं (LFT)",
    "check lft": "लिवर फंक्शन टेस्ट (LFT) कराएं",
    "lft": "लिवर फंक्शन टेस्ट (LFT)",
    "check kidney function": "किडनी फंक्शन की जांच कराएं (KFT)",
    "check kft": "किडनी फंक्शन टेस्ट (KFT) कराएं",
    "kft": "किडनी फंक्शन टेस्ट (KFT)",
    "check rft": "रीनल फंक्शन टेस्ट (RFT) कराएं",
    "check renal function": "किडनी की कार्यप्रणाली की जांच कराएं",
    "check serum creatinine": "सीरम क्रिएटिनिन की जांच कराएं",
    "serum creatinine": "सीरम क्रिएटिनिन",
    "check blood sugar": "ब्लड शुगर की जांच कराएं",
    "blood sugar": "ब्लड शुगर",
    "check fasting blood sugar": "खाली पेट ब्लड शुगर की जांच कराएं",
    "check hba1c": "HbA1c की जांच कराएं",
    "hba1c": "HbA1c",
    "check blood pressure": "ब्लड प्रेशर की जांच कराएं",
    "check bp": "ब्लड प्रेशर (BP) की जांच कराएं",
    "monitor bp": "ब्लड प्रेशर की नियमित निगरानी करें",
    "monitor blood sugar": "ब्लड शुगर की नियमित निगरानी करें",
    "check cbc": "सीबीसी (CBC) जांच कराएं",
    "cbc": "सीबीसी (CBC)",
    "check complete blood count": "सीबीसी की जांच कराएं",
    "check hemoglobin": "हीमोग्लोबिन की जांच कराएं",
    "check hb": "हीमोग्लोबिन (Hb) जांच कराएं",
    "check lipid profile": "लिपिड प्रोफाइल की जांच कराएं",
    "lipid profile": "लिपिड प्रोफाइल",
    "check thyroid": "थायराइड की जांच कराएं",
    "check tsh": "टीएसएच (TSH) की जांच कराएं",
    "check electrolytes": "इलेक्ट्रोलाइट्स की जांच कराएं",
    "check urine routine": "पेशाब की नियमित जांच (यूरिन रूटीन) कराएं",
    "shake well before use": "उपयोग से पहले अच्छी तरह हिलाएं",
    "swallow whole": "पूरी गोली निगलें (चबाएं नहीं)",
    "do not crush or chew": "गोली को तोड़ें या चबाएं नहीं",
    "keep in refrigerator": "फ्रिज में रखें",
    "oral": "मुंह से (ओरल)",
    "topical": "त्वचा पर लगाने के लिए",
    "route": "मार्ग",
    "note": "नोट",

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
    "take with plenty of water": "भरपूर पानी के साथ दवाइयां लें",
    "take with warm water": "गुनगुने पानी के साथ दवाइयां लें",
    "take with lukewarm water": "गुनगुने पानी के साथ दवाइयां लें",
    "take with water": "पानी के साथ दवाइयां लें",
    "take with milk": "दूध के साथ दवाइयां लें",
    "take with food": "भोजन के साथ दवाइयां लें",
    "with plenty of water": "भरपूर पानी के साथ",
    "with warm water": "गुनगुने पानी के साथ",
    "with lukewarm water": "गुनगुने पानी के साथ",
    "with plenty of fluids": "भरपूर तरल पदार्थ के साथ",
    "take with plenty of fluids": "भरपूर तरल पदार्थ के साथ दवाइयां लें",
    "monitor blood pressure": "रक्तचाप (बीपी) की नियमित निगरानी करें",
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
    // Clinical monitoring & note phrases
    "check liver enzymes": "लिव्हर एन्झाईम्सची तपासणी करा",
    "liver enzymes": "लिव्हर एन्झाईम्स",
    "check liver function": "लिव्हर फंक्शन टेस्ट करा (LFT)",
    "check lft": "लिव्हर फंक्शन टेस्ट (LFT) करा",
    "lft": "लिव्हर फंक्शन टेस्ट (LFT)",
    "check kidney function": "किडनी फंक्शन टेस्ट करा (KFT)",
    "check kft": "किडनी फंक्शन टेस्ट (KFT) करा",
    "kft": "किडनी फंक्शन टेस्ट (KFT)",
    "check rft": "रेनल फंक्शन टेस्ट (RFT) करा",
    "check renal function": "किडनीच्या कार्याची तपासणी करा",
    "check serum creatinine": "सिरम क्रिएटिनिनची तपासणी करा",
    "serum creatinine": "सिरम क्रिएटिनिन",
    "check blood sugar": "रक्तातील साखरेची तपासणी करा",
    "blood sugar": "रक्तातील साखर",
    "check fasting blood sugar": "उपाशीपोटी साखरेची तपासणी करा",
    "check hba1c": "HbA1c तपासणी करा",
    "hba1c": "HbA1c",
    "check blood pressure": "रक्तदाबाची (BP) तपासणी करा",
    "check bp": "रक्तदाब (BP) तपासा",
    "monitor bp": "रक्तदाबावर नियमित लक्ष ठेवा",
    "monitor blood sugar": "रक्तातील साखरेवर नियमित लक्ष ठेवा",
    "check cbc": "सीबीसी (CBC) तपासणी करा",
    "cbc": "सीबीसी (CBC)",
    "check complete blood count": "सीबीसी तपासणी करा",
    "check hemoglobin": "हिमोग्लोबिनची तपासणी करा",
    "check hb": "हिमोग्लोबिन (Hb) तपासा",
    "check lipid profile": "लिपिड प्रोफाइल तपासणी करा",
    "lipid profile": "लिपिड प्रोफाइल",
    "check thyroid": "थायरॉईडची तपासणी करा",
    "check tsh": "TSH तपासणी करा",
    "check electrolytes": "इलेक्ट्रोलाइट्सची तपासणी करा",
    "check urine routine": "लघवीची नियमित तपासणी करा",
    "shake well before use": "वापरण्यापूर्वी बाटली चांगली हलवा",
    "swallow whole": "गोळी न चावता गिळा",
    "do not crush or chew": "गोळी बारीक करू नका किंवा चावू नका",
    "keep in refrigerator": "फ्रीजमध्ये ठेवा",
    "oral": "तोंडावाटे (ओरल)",
    "topical": "त्वचेवर लावण्यासाठी",
    "route": "मार्ग",
    "note": "टीप",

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
    // Clinical monitoring & note phrases
    "check liver enzymes": "લિવર એન્ઝાઇમ્સની તપાસ કરાવો",
    "liver enzymes": "લિવર એન્ઝાઇમ્સ",
    "check liver function": "લિવર ફંક્શન ટેસ્ટ કરાવો (LFT)",
    "check lft": "લિવર ફંક્શન ટેસ્ટ (LFT) કરાવો",
    "lft": "લિવર ફંક્શન ટેસ્ટ (LFT)",
    "check kidney function": "કિડની ફંક્શન ટેસ્ટ કરાવો (KFT)",
    "check kft": "કિડની ફંક્શન ટેસ્ટ (KFT) કરાવો",
    "kft": "કિડની ફંક્શન ટેસ્ટ (KFT)",
    "check rft": "રીનલ ફંક્શન ટેસ્ટ (RFT) કરાવો",
    "check renal function": "કિડનીની કાર્યક્ષમતાની તપાસ કરાવો",
    "check serum creatinine": "સીરમ ક્રિએટિનાઇન તપાસ કરાવો",
    "serum creatinine": "સીરમ ક્રિએટિનાઇન",
    "check blood sugar": "બ્લડ સુગર તપાસ કરાવો",
    "blood sugar": "બ્લડ સુગર",
    "check fasting blood sugar": "ખાલી પેટે બ્લડ સુગર તપાસ કરાવો",
    "check hba1c": "HbA1c ટેસ્ટ કરાવો",
    "hba1c": "HbA1c",
    "check blood pressure": "બ્લડ પ્રેશર (BP) તપાસ કરાવો",
    "check bp": "બ્લડ પ્રેશર (BP) તપાસો",
    "monitor bp": "નિયમિતપણે બ્લડ પ્રેશર તપાસો",
    "monitor blood sugar": "બ્લડ સુગરનું નિયમિત મોનિટરિંગ કરો",
    "check cbc": "CBC તપાસ કરાવો",
    "cbc": "CBC ટેસ્ટ",
    "check complete blood count": "કમ્પ્લીટ બ્લડ કાઉન્ટ તપાસ કરાવો",
    "check hemoglobin": "હિમોગ્લોબિન તપાસ કરાવો",
    "check hb": "હિમોગ્લોબિન (Hb) તપાસો",
    "check lipid profile": "લિપિડ પ્રોફાઇલ તપાસ કરાવો",
    "lipid profile": "લિપિડ પ્રોફાઇલ",
    "check thyroid": "થાઇરોઇડ તપાસ કરાવો",
    "check tsh": "TSH ટેસ્ટ કરાવો",
    "check electrolytes": "ઇલેક્ટ્રોલાઇટ્સ તપાસ કરાવો",
    "check urine routine": "પેશાબની નિયમિત તપાસ કરાવો",
    "shake well before use": "વાપરતા પહેલાં બરાબર હલાવો",
    "swallow whole": "આખી ગોળી ગળી જાઓ (ચાવવી નહીં)",
    "do not crush or chew": "ગોળી તોડવી કે ચાવવી નહીં",
    "keep in refrigerator": "ફ્રિજમાં રાખો",
    "oral": "મોં દ્વારા (ઓરલ)",
    "topical": "ત્વચા પર લગાવવા માટે",
    "route": "માર્ગ",
    "note": "નોંધ",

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
    // Clinical monitoring & note phrases
    "check liver enzymes": "கல்லீரல் நொதிகளை பரிசோதிக்கவும்",
    "liver enzymes": "கல்லீரல் நொதிகள்",
    "check liver function": "கல்லீரல் செயல்பாட்டு பரிசோதனை (LFT)",
    "check lft": "கல்லீரல் செயல்பாட்டு பரிசோதனை (LFT) செய்யவும்",
    "lft": "கல்லீரல் செயல்பாடு சோதனை",
    "check kidney function": "சிறுநீரக செயல்பாடு பரிசோதனை (KFT)",
    "check kft": "சிறுநீரக செயல்பாடு பரிசோதனை (KFT) செய்யவும்",
    "kft": "சிறுநீரக செயல்பாடு சோதனை",
    "check rft": "சிறுநீரக செயல்பாடு பரிசோதனை (RFT) செய்யவும்",
    "check renal function": "சிறுநீரக செயல்பாட்டை பரிசோதிக்கவும்",
    "check serum creatinine": "சீரம் கிரியேட்டினின் பரிசோதிக்கவும்",
    "serum creatinine": "சீரம் கிரியேட்டினின்",
    "check blood sugar": "இரத்த சர்க்கரை அளவை பரிசோதிக்கவும்",
    "blood sugar": "இரத்த சர்க்கரை",
    "check fasting blood sugar": "வெறும் வயிற்றில் இரத்த சர்க்கரை அளவை பரிசோதிக்கவும்",
    "check hba1c": "HbA1c பரிசோதிக்கவும்",
    "hba1c": "HbA1c",
    "check blood pressure": "இரத்த அழுத்தத்தை (BP) பரிசோதிக்கவும்",
    "check bp": "இரத்த அழுத்தம் (BP) பரிசோதிக்கவும்",
    "monitor bp": "இரத்த அழுத்தத்தை தொடர்ந்து கண்காணிக்கவும்",
    "monitor blood sugar": "இரத்த சர்க்கரையை தொடர்ந்து கண்காணிக்கவும்",
    "check cbc": "CBC பரிசோதனை செய்யவும்",
    "cbc": "CBC பரிசோதனை",
    "check complete blood count": "முழுமையான இரத்த எண்ணிக்கை பரிசோதனை செய்யவும்",
    "check hemoglobin": "ஹீமோகுளோபின் அளவை பரிசோதிக்கவும்",
    "check hb": "ஹீமோகுளோபின் (Hb) பரிசோதிக்கவும்",
    "check lipid profile": "லிப்பிட் சுயவிவர பரிசோதனை செய்யவும்",
    "lipid profile": "லிப்பிட் சுயவிவரம்",
    "check thyroid": "தைராய்டு பரிசோதனை செய்யவும்",
    "check tsh": "TSH பரிசோதனை செய்யவும்",
    "check electrolytes": "எலக்ட்ரோலைட்டுகளை பரிசோதிக்கவும்",
    "check urine routine": "சிறுநீர் வழக்கமான பரிசோதனை செய்யவும்",
    "shake well before use": "பயன்படுத்துவதற்கு முன் நன்றாக குலுக்கவும்",
    "swallow whole": "முழு மாத்திரையை விழுங்கவும்",
    "do not crush or chew": "நசுக்கவோ மெல்லவோ கூடாது",
    "keep in refrigerator": "குளிர்பதன பெட்டியில் வைக்கவும்",
    "oral": "வாய்வழியாக (Oral)",
    "topical": "வெளிப்புற பயன்பாடு",
    "route": "முறை",
    "note": "குறிப்பு",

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
    // Clinical monitoring & note phrases
    "check liver enzymes": "కాలేయ ఎంజైమ్‌లను పరీక్షించండి",
    "liver enzymes": "కాలేయ ఎంజైమ్‌లు",
    "check liver function": "కాలేయ పనితీరు పరీక్ష (LFT) చేయించండి",
    "check lft": "కాలేయ పనితీరు పరీక్ష (LFT) చేయించండి",
    "lft": "కాలేయ పనితీరు పరీక్ష (LFT)",
    "check kidney function": "కిడ్నీ పనితీరు పరీక్ష (KFT) చేయించండి",
    "check kft": "కిడ్నీ పనితీరు పరీక్ష (KFT) చేయించండి",
    "kft": "కిడ్నీ పనితీరు పరీక్ష (KFT)",
    "check rft": "రీనల్ ఫంక్షన్ టెస్ట్ (RFT) చేయించండి",
    "check renal function": "కిడ్నీ పనితీరును పరీక్షించండి",
    "check serum creatinine": "సీరమ్ క్రియాటినిన్ పరీక్షించండి",
    "serum creatinine": "సీరమ్ క్రియాటినిన్",
    "check blood sugar": "రక్తంలో చక్కెర స్థాయిని పరీక్షించండి",
    "blood sugar": "రక్తంలో చక్కెర",
    "check fasting blood sugar": "ఖాళీ కడుపుతో బ్లడ్ షుగర్ పరీక్షించండి",
    "check hba1c": "HbA1c పరీక్ష చేయించండి",
    "hba1c": "HbA1c",
    "check blood pressure": "రక్తపోటు (BP) పరీక్షించండి",
    "check bp": "రక్తపోటు (BP) తనిఖీ చేయండి",
    "monitor bp": "రక్తపోటును క్రమం తప్పకుండా పర్యవేక్షించండి",
    "monitor blood sugar": "రక్తంలో చక్కెరను క్రమం తప్పకుండా పర్యవేక్షించండి",
    "check cbc": "CBC పరీక్ష చేయించండి",
    "cbc": "CBC పరీక్ష",
    "check complete blood count": "కంప్లీట్ బ్లడ్ కౌంట్ పరీక్ష చేయించండి",
    "check hemoglobin": "హిమోగ్లోబిన్ పరీక్షించండి",
    "check hb": "హిమోగ్లోబిన్ (Hb) పరీక్షించండి",
    "check lipid profile": "లిపిడ్ ప్రొఫైల్ పరీక్ష చేయించండి",
    "lipid profile": "లిపిడ్ ప్రొఫైల్",
    "check thyroid": "థైరాయిడ్ పరీక్ష చేయించండి",
    "check tsh": "TSH పరీక్ష చేయించండి",
    "check electrolytes": "ఎలక్ట్రోలైట్ల పరీక్ష చేయించండి",
    "check urine routine": "మూత్ర సాధారణ పరీక్ష చేయించండి",
    "shake well before use": "ఉపయోగించే ముందు బాగా కదిలించండి",
    "swallow whole": "మాత్రను నమలకుండా మింగండి",
    "do not crush or chew": "మాత్రను పొడి చేయవద్దు లేదా నమలవద్దు",
    "keep in refrigerator": "ఫ్రిజ్‌లో ఉంచండి",
    "oral": "నోటి ద్వారా (Oral)",
    "topical": "బాహ్యంగా పూసేందుకు",
    "route": "మార్గం",
    "note": "గమనిక",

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
    // Clinical monitoring & note phrases
    "check liver enzymes": "ಯಕೃತ್ತಿನ ಕಿಣ್ವಗಳನ್ನು ಪರೀಕ್ಷಿಸಿ",
    "liver enzymes": "ಯಕೃತ್ತಿನ ಕಿಣ್ವಗಳು",
    "check liver function": "ಲಿವರ್ ಕಾರ್ಯವೈಖರಿ ಪರೀಕ್ಷೆ (LFT) ಮಾಡಿಸಿ",
    "check lft": "ಲಿವರ್ ಫಂಕ್ಷನ್ ಟೆಸ್ಟ್ (LFT) ಮಾಡಿಸಿ",
    "lft": "ಲಿವರ್ ಫಂಕ್ಷನ್ ಟೆಸ್ಟ್ (LFT)",
    "check kidney function": "ಮೂತ್ರಪಿಂಡದ ಕಾರ್ಯವೈಖರಿ ಪರೀಕ್ಷೆ (KFT) ಮಾಡಿಸಿ",
    "check kft": "ಕಿಡ್ನಿ ಫಂಕ್ಷನ್ ಟೆಸ್ಟ್ (KFT) ಮಾಡಿಸಿ",
    "kft": "ಕಿಡ್ನಿ ಫಂಕ್ಷನ್ ಟೆಸ್ಟ್ (KFT)",
    "check rft": "ರೀನಲ್ ಫಂಕ್ಷನ್ ಟೆಸ್ಟ್ (RFT) ಮಾಡಿಸಿ",
    "check renal function": "ಮೂತ್ರಪಿಂಡದ ಕಾರ್ಯವನ್ನು ಪರೀಕ್ಷಿಸಿ",
    "check serum creatinine": "ಸೀರಮ್ ಕ್ರಿಯೇಟಿನೈನ್ ಪರೀಕ್ಷಿಸಿ",
    "serum creatinine": "ಸೀರಮ್ ಕ್ರಿಯೇಟಿನೈನ್",
    "check blood sugar": "ರಕ್ತದಲ್ಲಿನ ಸಕ್ಕರೆ ಮಟ್ಟವನ್ನು ಪರೀಕ್ಷಿಸಿ",
    "blood sugar": "ರಕ್ತದಲ್ಲಿನ ಸಕ್ಕರೆ",
    "check fasting blood sugar": "ಖಾಲಿ ಹೊಟ್ಟೆಯಲ್ಲಿ ರಕ್ತದ ಸಕ್ಕರೆ ಪರೀಕ್ಷಿಸಿ",
    "check hba1c": "HbA1c ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ",
    "hba1c": "HbA1c",
    "check blood pressure": "ರಕ್ತದೊತ್ತಡ (BP) ಪರೀಕ್ಷಿಸಿ",
    "check bp": "ರಕ್ತದೊತ್ತಡ (BP) ಪರೀಕ್ಷಿಸಿ",
    "monitor bp": "ರಕ್ತದೊತ್ತಡವನ್ನು ನಿಯಮಿತವಾಗಿ ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ",
    "monitor blood sugar": "ರಕ್ತದ ಸಕ್ಕರೆಯನ್ನು ನಿಯಮಿತವಾಗಿ ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ",
    "check cbc": "CBC ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ",
    "cbc": "CBC ಪರೀಕ್ಷೆ",
    "check complete blood count": "ಕಂಪ್ಲೀಟ್ ಬ್ಲಡ್ ಕೌಂಟ್ ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ",
    "check hemoglobin": "ಹಿಮೋಗ್ಲೋಬಿನ್ ಪರೀಕ್ಷಿಸಿ",
    "check hb": "ಹಿಮೋಗ್ಲೋಬಿನ್ (Hb) ಪರೀಕ್ಷಿಸಿ",
    "check lipid profile": "ಲಿಪಿಡ್ ಪ್ರೊಫೈಲ್ ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ",
    "lipid profile": "ಲಿಪಿಡ್ ಪ್ರೊಫೈಲ್",
    "check thyroid": "ಥೈರಾಯ್ಡ್ ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ",
    "check tsh": "TSH ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ",
    "check electrolytes": "ಎಲೆಕ್ಟ್ರೋಲೈಟ್‌ಗಳನ್ನು ಪರೀಕ್ಷಿಸಿ",
    "check urine routine": "ಮೂತ್ರದ ವಾಡಿಕೆಯ ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ",
    "shake well before use": "ಬಳಸುವ ಮೊದಲು ಚೆನ್ನಾಗಿ ಕಲಕಿ",
    "swallow whole": "ಮಾತ್ರೆಯನ್ನು ಜಗಿಯದೆ ನುಂಗಿ",
    "do not crush or chew": "ಮಾತ್ರೆಯನ್ನು ಪುಡಿಮಾಡಬೇಡಿ ಅಥವಾ ಜಗಿಯಬೇಡಿ",
    "keep in refrigerator": "ಫ್ರಿಡ್ಜ್‌ನಲ್ಲಿ ಇರಿಸಿ",
    "oral": "ಬಾಯಿಯ ಮೂಲಕ (Oral)",
    "topical": "ಮೇಲ್ಮೈ ಲೇಪನಕ್ಕೆ",
    "route": "ಮಾರ್ಗ",
    "note": "ಸೂಚನೆ",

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
    // Clinical monitoring & note phrases
    "check liver enzymes": "লিভার এনজাইম পরীক্ষা করান",
    "liver enzymes": "লিভার এনজাইম",
    "check liver function": "লিভার ফাংশন টেস্ট (LFT) করান",
    "check lft": "লিভার ফাংশন টেস্ট (LFT) করান",
    "lft": "লিভার ফাংশন টেস্ট (LFT)",
    "check kidney function": "কিডনি ফাংশন টেস্ট (KFT) করান",
    "check kft": "কিডনি ফাংশন টেস্ট (KFT) করান",
    "kft": "কিডনি ফাংশন টেস্ট (KFT)",
    "check rft": "রেনাল ফাংশন টেস্ট (RFT) করান",
    "check renal function": "কিডনির কার্যকারিতা পরীক্ষা করান",
    "check serum creatinine": "সিরাম ক্রিয়েটিনিন পরীক্ষা করান",
    "serum creatinine": "সিরাম ক্রিয়েটিনিন",
    "check blood sugar": "রক্তের শর্করা (ব্লাড সুগার) পরীক্ষা করান",
    "blood sugar": "রক্তের শর্করা",
    "check fasting blood sugar": "খালি পেটে ব্লাড সুগার পরীক্ষা করান",
    "check hba1c": "HbA1c পরীক্ষা করান",
    "hba1c": "HbA1c",
    "check blood pressure": "রক্তচাপ (BP) পরীক্ষা করান",
    "check bp": "রক্তচাপ (BP) মাপুন",
    "monitor bp": "নিয়মিত রক্তচাপ পর্যবেক্ষণ করুন",
    "monitor blood sugar": "নিয়মিত ব্লাড সুগার পর্যবেক্ষণ করুন",
    "check cbc": "CBC পরীক্ষা করান",
    "cbc": "CBC পরীক্ষা",
    "check complete blood count": "কমপ্লিট ব্লাড কাউন্ট পরীক্ষা করান",
    "check hemoglobin": "হিমোগ্লোবিন পরীক্ষা করান",
    "check hb": "হিমোগ্লোবিন (Hb) পরীক্ষা করান",
    "check lipid profile": "লিপিড প্রোফাইল পরীক্ষা করান",
    "lipid profile": "লিপিড প্রোফাইল",
    "check thyroid": "থাইরয়েড পরীক্ষা করান",
    "check tsh": "TSH পরীক্ষা করান",
    "check electrolytes": "ইলেক্ট্রোলাইট পরীক্ষা করান",
    "check urine routine": "ইউরিন রুটিন পরীক্ষা করান",
    "shake well before use": "ব্যবহারের আগে ভালো করে ঝাঁকিয়ে নিন",
    "swallow whole": "চিবিয়ে নয়, পুরো ট্যাবলেট গিলে নিন",
    "do not crush or chew": "ট্যাবলেট গুঁড়ো করবেন না বা চিবিয়ে খাবেন না",
    "keep in refrigerator": "ফ্রিজে রাখুন",
    "oral": "মুখ দিয়ে (Oral)",
    "topical": "ত্বকে ব্যবহারের জন্য",
    "route": "মাধ্যম",
    "note": "নোট",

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
    // Clinical monitoring & note phrases
    "check liver enzymes": "ਲਿਵਰ ਐਨਜ਼ਾਈਮਜ਼ ਦੀ ਜਾਂਚ ਕਰਵਾਓ",
    "liver enzymes": "ਲਿਵਰ ਐਨਜ਼ਾਈਮਜ਼",
    "check liver function": "ਲਿਵਰ ਫੰਕਸ਼ਨ ਟੈਸਟ (LFT) ਕਰਵਾਓ",
    "check lft": "ਲਿਵਰ ਫੰਕਸ਼ਨ ਟੈਸਟ (LFT) ਕਰਵਾਓ",
    "lft": "ਲਿਵਰ ਫੰਕਸ਼ਨ ਟੈਸਟ (LFT)",
    "check kidney function": "ਗੁਰਦੇ ਦੀ ਜਾਂਚ (KFT) ਕਰਵਾਓ",
    "check kft": "ਕਿਡਨੀ ਫੰਕਸ਼ਨ ਟੈਸਟ (KFT) ਕਰਵਾਓ",
    "kft": "ਕਿਡਨੀ ਫੰਕਸ਼ਨ ਟੈਸਟ (KFT)",
    "check rft": "ਰੀਨਲ ਫੰਕਸ਼ਨ ਟੈਸਟ (RFT) ਕਰਵਾਓ",
    "check renal function": "ਗੁਰਦਿਆਂ ਦੀ ਕਾਰਜਸ਼ੀਲਤਾ ਦੀ ਜਾਂਚ ਕਰਵਾਓ",
    "check serum creatinine": "ਸੀਰਮ ਕ੍ਰੀਏਟਿਨਿਨ ਦੀ ਜਾਂਚ ਕਰਵਾਓ",
    "serum creatinine": "ਸੀਰਮ ਕ੍ਰੀਏਟਿਨਿਨ",
    "check blood sugar": "ਬਲੱਡ ਸ਼ੂਗਰ ਦੀ ਜਾਂਚ ਕਰਵਾਓ",
    "blood sugar": "ਬਲੱਡ ਸ਼ੂਗਰ",
    "check fasting blood sugar": "ਖਾਲੀ ਪੇਟ ਬਲੱਡ ਸ਼ੂਗਰ ਚੈੱਕ ਕਰਵਾਓ",
    "check hba1c": "HbA1c ਟੈਸਟ ਕਰਵਾਓ",
    "hba1c": "HbA1c",
    "check blood pressure": "ਬਲੱਡ ਪ੍ਰੈਸ਼ਰ (BP) ਦੀ ਜਾਂਚ ਕਰਵਾਓ",
    "check bp": "ਬਲੱਡ ਪ੍ਰੈਸ਼ਰ (BP) ਚੈੱਕ ਕਰੋ",
    "monitor bp": "ਬਲੱਡ ਪ੍ਰੈਸ਼ਰ ਦੀ ਨਿਯਮਿਤ ਨਿਗਰਾਨੀ ਕਰੋ",
    "monitor blood sugar": "ਬਲੱਡ ਸ਼ੂਗਰ ਦੀ ਨਿਯਮਿਤ ਨਿਗਰਾਨੀ ਕਰੋ",
    "check cbc": "CBC ਟੈਸਟ ਕਰਵਾਓ",
    "cbc": "CBC ਟੈਸਟ",
    "check complete blood count": "ਕੰਪਲੀਟ ਬਲੱਡ ਕਾਊਂਟ ਟੈਸਟ ਕਰਵਾਓ",
    "check hemoglobin": "ਹੀਮੋਗਲੋਬਿਨ ਦੀ ਜਾਂਚ ਕਰਵਾਓ",
    "check hb": "ਹੀਮੋਗਲੋਬਿਨ (Hb) ਚੈੱਕ ਕਰੋ",
    "check lipid profile": "ਲਿਪਿਡ ਪ੍ਰੋਫਾਈਲ ਟੈਸਟ ਕਰਵਾਓ",
    "lipid profile": "ਲਿਪਿਡ ਪ੍ਰੋਫਾਈਲ",
    "check thyroid": "ਥਾਇਰਾਇਡ ਦੀ ਜਾਂਚ ਕਰਵਾਓ",
    "check tsh": "TSH ਟੈਸਟ ਕਰਵਾਓ",
    "check electrolytes": "ਇਲੈਕਟ੍ਰੋਲਾਈਟਸ ਦੀ ਜਾਂਚ ਕਰਵਾਓ",
    "check urine routine": "ਪਿਸ਼ਾਬ ਦਾ ਰੂਟੀਨ ਟੈਸਟ ਕਰਵਾਓ",
    "shake well before use": "ਵਰਤਣ ਤੋਂ ਪਹਿਲਾਂ ਚੰਗੀ ਤਰ੍ਹਾਂ ਹਿਲਾਓ",
    "swallow whole": "ਗੋਲੀ ਚਬਾਏ ਬਿਨਾਂ ਪੂਰੀ ਨਿਗਲੋ",
    "do not crush or chew": "ਗੋਲੀ ਤੋੜੋ ਜਾਂ ਚਬਾਓ ਨਾ",
    "keep in refrigerator": "ਫਰਿੱਜ ਵਿੱਚ ਰੱਖੋ",
    "oral": "ਮੂੰਹ ਰਾਹੀਂ (Oral)",
    "topical": "ਚਮੜੀ 'ਤੇ ਲਗਾਉਣ ਲਈ",
    "route": "ਤਰੀਕਾ",
    "note": "ਨੋਟ",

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
    // Clinical monitoring & note phrases
    "check liver enzymes": "جگر کے انزائمز کا ٹیسٹ کروائیں",
    "liver enzymes": "جگر کے انزائمز",
    "check liver function": "جگر کے افعال کا ٹیسٹ کروائیں (LFT)",
    "check lft": "لیور فنکশন ٹیسٹ (LFT) کروائیں",
    "lft": "لیور فنکشن ٹیسٹ (LFT)",
    "check kidney function": "گردے کے افعال کا ٹیسٹ کروائیں (KFT)",
    "check kft": "کڈنی فنکশন ٹیسٹ (KFT) کروائیں",
    "kft": "کڈنی فنکশন ٹیسٹ (KFT)",
    "check rft": "رینل فنکশন ٹیسٹ (RFT) کروائیں",
    "check renal function": "گردوں کے افعال کی جانچ کروائیں",
    "check serum creatinine": "سیرم کریٹائنین کا ٹیسٹ کروائیں",
    "serum creatinine": "سیرم کریٹائنین",
    "check blood sugar": "بلڈ شوگر چیک کروائیں",
    "blood sugar": "بلڈ شوگر",
    "check fasting blood sugar": "نہار منہ بلڈ شوگر چیک کروائیں",
    "check hba1c": "HbA1c ٹیسٹ کروائیں",
    "hba1c": "HbA1c",
    "check blood pressure": "بلڈ پریشر (BP) چیک کروائیں",
    "check bp": "بلڈ پریشر (BP) چیک کریں",
    "monitor bp": "بلڈ پریشر کی باقاعدہ نگرانی کریں",
    "monitor blood sugar": "بلڈ شوگر کی باقاعدہ نگرانی کریں",
    "check cbc": "سی بی سی (CBC) ٹیسٹ کروائیں",
    "cbc": "سی بی سی (CBC)",
    "check complete blood count": "مکمل بلڈ کاؤنٹ ٹیسٹ کروائیں",
    "check hemoglobin": "ہیموگلوبن چیک کروائیں",
    "check hb": "ہیموگلوبن (Hb) چیک کریں",
    "check lipid profile": "لپڈ پروفائل ٹیسٹ کروائیں",
    "lipid profile": "لپڈ پروفائل",
    "check thyroid": "تھائیرائیڈ کا ٹیسٹ کروائیں",
    "check tsh": "TSH ٹیسٹ کروائیں",
    "check electrolytes": "الیکٹرولائٹس کا ٹیسٹ کروائیں",
    "check urine routine": "پیشاب کا معمول کا ٹیسٹ کروائیں",
    "shake well before use": "استعمال سے پہلے اچھی طرح ہلائیں",
    "swallow whole": "گولی کو بغیر چبائے پورا نگل لیں",
    "do not crush or chew": "گولی کو نہ توڑیں اور نہ چبائیں",
    "keep in refrigerator": "فرج میں رکھیں",
    "oral": "منہ کے ذریعے (Oral)",
    "topical": "جلد پر لگانے کے لیے",
    "route": "طریقہ",
    "note": "نوٹ",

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
    // Clinical monitoring & note phrases
    "check liver enzymes": "കരൾ എൻസൈമുകൾ പരിശോധിക്കുക",
    "liver enzymes": "കരൾ എൻസൈമുകൾ",
    "check liver function": "കരൾ പ്രവർത്തന പരിശോധന (LFT) നടത്തുക",
    "check lft": "ലിവർ ഫംഗ്ഷൻ ടെസ്റ്റ് (LFT) നടത്തുക",
    "lft": "ലിവർ ഫംഗ്ഷൻ ടെസ്റ്റ് (LFT)",
    "check kidney function": "വൃക്ക പ്രവർത്തന പരിശോധന (KFT) നടത്തുക",
    "check kft": "കിഡ്നി ഫംഗ്ഷൻ ടെസ്റ്റ് (KFT) നടത്തുക",
    "kft": "കിഡ്നി ഫംഗ്ഷൻ ടെസ്റ്റ് (KFT)",
    "check rft": "റീനൽ ഫംഗ്ഷൻ ടെസ്റ്റ് (RFT) നടത്തുക",
    "check renal function": "വൃക്കകളുടെ പ്രവർത്തനം പരിശോധിക്കുക",
    "check serum creatinine": "സീറം ക്രിയാറ്റിനിൻ പരിശോധിക്കുക",
    "serum creatinine": "സീറം ക്രിയാറ്റിനിൻ",
    "check blood sugar": "രക്തത്തിലെ പഞ്ചസാര പരിശോധിക്കുക",
    "blood sugar": "രക്തത്തിലെ പഞ്ചസാര",
    "check fasting blood sugar": "വെറുംവയറ്റിലെ രക്തത്തിലെ പഞ്ചസാര പരിശോധിക്കുക",
    "check hba1c": "HbA1c പരിശോധന നടത്തുക",
    "hba1c": "HbA1c",
    "check blood pressure": "രക്തസമ്മർദ്ദം (BP) പരിശോധിക്കുക",
    "check bp": "രക്തസമ്മർദ്ദം (BP) പരിശോധിക്കുക",
    "monitor bp": "രക്തസമ്മർദ്ദം കൃത്യമായി നിരീക്ഷിക്കുക",
    "monitor blood sugar": "രക്തത്തിലെ പഞ്ചസാര കൃത്യമായി നിരീക്ഷിക്കുക",
    "check cbc": "CBC പരിശോധന നടത്തുക",
    "cbc": "CBC പരിശോധന",
    "check complete blood count": "കംപ്ലീറ്റ് ബ്ലഡ് കൗണ്ട് പരിശോധന നടത്തുക",
    "check hemoglobin": "ഹീമോഗ്ലോബിൻ പരിശോധിക്കുക",
    "check hb": "ഹീമോഗ്ലോബിൻ (Hb) പരിശോധിക്കുക",
    "check lipid profile": "ലിപിഡ് പ്രൊഫൈൽ പരിശോധന നടത്തുക",
    "lipid profile": "ലിപിഡ് പ്രൊഫൈൽ",
    "check thyroid": "തൈറോയ്ഡ് പരിശോധന നടത്തുക",
    "check tsh": "TSH പരിശോധന നടത്തുക",
    "check electrolytes": "ഇലക്ട്രോലൈറ്റുകൾ പരിശോധിക്കുക",
    "check urine routine": "മൂത്ര പരിശോധന നടത്തുക",
    "shake well before use": "ഉപയോഗിക്കുന്നതിന് മുൻപ് നന്നായി കുലുക്കുക",
    "swallow whole": "ഗുളിക ചവയ്ക്കാതെ വിഴുങ്ങുക",
    "do not crush or chew": "ഗുളിക പൊടിക്കുകയോ ചവയ്ക്കുകയോ ചെയ്യരുത്",
    "keep in refrigerator": "ഫ്രിഡ്ജിൽ സൂക്ഷിക്കുക",
    "oral": "വായ വഴി (Oral)",
    "topical": "പുറമെ പുരട്ടാൻ",
    "route": "രീതി",
    "note": "കുറിപ്പ്",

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

export const CLINICAL_PHRASE_TRANSLATIONS = {
  hi: { ...RAW_CLINICAL_PHRASE_TRANSLATIONS.hi, ...BASE_INSTRUCTION_TRANSLATIONS.hi, ...BASE_FREQUENCY_TRANSLATIONS.hi },
  mr: { ...RAW_CLINICAL_PHRASE_TRANSLATIONS.mr, ...BASE_INSTRUCTION_TRANSLATIONS.mr, ...BASE_FREQUENCY_TRANSLATIONS.mr },
  gu: { ...RAW_CLINICAL_PHRASE_TRANSLATIONS.gu, ...BASE_INSTRUCTION_TRANSLATIONS.gu, ...BASE_FREQUENCY_TRANSLATIONS.gu },
  ta: { ...RAW_CLINICAL_PHRASE_TRANSLATIONS.ta, ...BASE_INSTRUCTION_TRANSLATIONS.ta, ...BASE_FREQUENCY_TRANSLATIONS.ta },
  te: { ...RAW_CLINICAL_PHRASE_TRANSLATIONS.te, ...BASE_INSTRUCTION_TRANSLATIONS.te, ...BASE_FREQUENCY_TRANSLATIONS.te },
  kn: { ...RAW_CLINICAL_PHRASE_TRANSLATIONS.kn, ...BASE_INSTRUCTION_TRANSLATIONS.kn, ...BASE_FREQUENCY_TRANSLATIONS.kn },
  bn: { ...RAW_CLINICAL_PHRASE_TRANSLATIONS.bn, ...BASE_INSTRUCTION_TRANSLATIONS.bn, ...BASE_FREQUENCY_TRANSLATIONS.bn },
  pa: { ...RAW_CLINICAL_PHRASE_TRANSLATIONS.pa, ...BASE_INSTRUCTION_TRANSLATIONS.pa, ...BASE_FREQUENCY_TRANSLATIONS.pa },
  ur: { ...RAW_CLINICAL_PHRASE_TRANSLATIONS.ur, ...BASE_INSTRUCTION_TRANSLATIONS.ur, ...BASE_FREQUENCY_TRANSLATIONS.ur },
  ml: { ...RAW_CLINICAL_PHRASE_TRANSLATIONS.ml, ...BASE_INSTRUCTION_TRANSLATIONS.ml, ...BASE_FREQUENCY_TRANSLATIONS.ml },
};

/**
 * Format and translate duration string (e.g. rawNum=8, rawDur="days", lang="hi" -> "8 दिन")
 * Translates week -> hafta, month -> mahina, day -> din, etc.
 */
export const formatDurationWithLanguage = (rawNum, rawDur, language = "en") => {
  let num = String(rawNum || "").trim();
  let unit = String(rawDur || "").trim();

  // Deduplicate repeated words from unit (e.g. "Days Days" -> "Days")
  unit = unit.replace(/\b(\w+)\b(?:\s+\1\b)+/gi, '$1').trim();

  // If rawDur contains both number and unit (e.g. "8 days", "6 weeks", "45 hourly")
  const match = unit.match(/^(\d+)\s*(.*)$/);
  if (match) {
    if (!num) num = match[1];
    unit = (match[2] || "").trim();
  }

  // Remove leading numbers from unit
  unit = unit.replace(/^\d+\s*/, "");
  unit = unit.replace(/\b(\w+)\b(?:\s+\1\b)+/gi, '$1').trim();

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

  if (!num && !normalizedKey) return "";
  if (!normalizedKey) {
    normalizedKey = !isNaN(count) && count === 1 ? "day" : "days";
  }

  // Translation lookup for unit
  let displayUnit = "";
  if (language && language !== "en") {
    const langDict = DURATION_UNIT_TRANSLATIONS[language] || DURATION_UNIT_TRANSLATIONS.hi;
    if (langDict && langDict[normalizedKey]) {
      displayUnit = langDict[normalizedKey];
    }
  }

  if (!displayUnit) {
    // English proper capitalization: Days, Weeks, Months, etc.
    const capMap = {
      day: "Day",
      days: "Days",
      week: "Week",
      weeks: "Weeks",
      month: "Month",
      months: "Months",
      year: "Year",
      years: "Years",
      hour: "Hour",
      hours: "Hours",
    };
    displayUnit = capMap[normalizedKey] || (normalizedKey.charAt(0).toUpperCase() + normalizedKey.slice(1));
  }

  if (!num) return displayUnit;
  const out = `${num} ${displayUnit}`.replace(/\b(\w+)\b(?:\s+\1\b)+/gi, '$1').trim();
  return out;
};

/**
 * Dynamically translates a single clinical phrase or short sentence using dictionaries.
 */
export const translateSinglePhrase = (phrase, language = "en") => {
  if (!phrase || typeof phrase !== "string") return phrase || "";
  const trimmed = phrase.trim();
  if (!trimmed || !language || language === "en") return trimmed;

  const langDict = CLINICAL_PHRASE_TRANSLATIONS[language] || CLINICAL_PHRASE_TRANSLATIONS.hi;
  const lower = trimmed.toLowerCase();
  const cleanLower = lower.replace(/^[:\s\-•]+|[:\s\-•.]+$/g, "");

  if (langDict) {
    if (langDict[lower]) return langDict[lower];
    if (langDict[cleanLower]) return langDict[cleanLower];
  }

  // Check frequency translations dict as well
  const freqDict = DOSAGE_FREQUENCY_TRANSLATIONS?.[language] || DOSAGE_FREQUENCY_TRANSLATIONS?.hi;
  if (freqDict) {
    if (freqDict[lower]) return freqDict[lower];
    if (freqDict[cleanLower]) return freqDict[cleanLower];
    const strippedParen = cleanLower.replace(/^\((.*)\)$/, '$1').trim();
    if (freqDict[strippedParen]) return freqDict[strippedParen];
  }

  // Fallback to translateClinicalText
  const clinicalResult = translateClinicalText(trimmed, language);
  if (clinicalResult && clinicalResult !== trimmed) {
    return clinicalResult;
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
      // If transRest already contains suffix or regional non-latin text ending, avoid redundant append
      if (transRest.includes(suffix)) {
        return transRest;
      }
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
/**
 * Safely extracts a clean string from any value (string, object with title/name/label/value/etc., array, number).
 * Prevents TypeError when properties like med.intake or med.instructions are objects or arrays.
 */
export const safeExtractString = (val) => {
  if (val == null) return "";
  if (typeof val === "string") return val.trim();
  if (typeof val === "number" || typeof val === "boolean") return String(val).trim();
  if (Array.isArray(val)) {
    return val
      .map(safeExtractString)
      .filter(Boolean)
      .join(", ")
      .trim();
  }
  if (typeof val === "object") {
    const candidate =
      val.title ||
      val.name ||
      val.label ||
      val.value ||
      val.instruction ||
      val.instructions ||
      val.intake ||
      val.timing ||
      val.text ||
      val.description ||
      "";
    if (candidate && typeof candidate === "object") {
      return safeExtractString(candidate);
    }
    return String(candidate || "").trim();
  }
  return String(val).trim();
};

/**
 * Extracts unified medicine instruction (intake + specific instruction + timing)
 * and translates it into the specified language if available.
 * 
 * @param {object} med - Medicine object
 * @param {string} language - Target language code
 * @returns {string} The unified instruction string to display in the Instructions column
 */
export const getMedicineInstruction = (med, language = "en") => {
  if (!med) return "";

  const isNonEn = Boolean(language && language !== "en");

  // 1. Gather all potential intake / instruction / timing texts safely
  const intakeText = (
    safeExtractString(med.intake) ||
    safeExtractString(med.Intake) ||
    safeExtractString(med.Intake_obj) ||
    safeExtractString(med.intake_obj) ||
    ""
  );

  const specificInstruction = (
    safeExtractString(med.instructions) ||
    safeExtractString(med.instruction) ||
    safeExtractString(med.instructions_obj) ||
    safeExtractString(med.instruction_obj) ||
    safeExtractString(med.timing) ||
    safeExtractString(med.new_instruction) ||
    ""
  );

  const timingOnly = safeExtractString(med.timing);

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
    return safeExtractString(med.translated_instructions);
  }

  // If no parts found, check frequency suffix (e.g. "1-0-1 (After Food)")
  if (parts.length === 0) {
    const freq = safeExtractString(med.frequency_obj) || safeExtractString(med.frequency);
    if (freq && freq.includes(")")) {
      const suffix = freq.split(")")[1]?.trim();
      if (suffix) parts.push(suffix);
    }
  }

  if (parts.length === 0) return "—";

  // Translate each part dynamically if non-English
  const displayParts = parts.map((part) => {
    if (!isNonEn) return part;
    const translated = translateSinglePhrase(part, language) || translateClinicalText(part, language);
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

  if (uniqueDisplay.length === 0) return "";
  if (uniqueDisplay.length === 1) return uniqueDisplay[0];

  // If two parts (e.g. "Before Food" and "2 Spoon In Water" -> "Before Food (2 Spoon In Water)")
  return `${uniqueDisplay[0]} (${uniqueDisplay[1]})`;
};



/**
 * Extracts and optionally translates internal notes / medicine notes.
 */
export const getMedicineNotes = (med, language = "en") => {
  if (!med) return "";
  let note = (
    med.internal_notes ||
    med.internalNotes ||
    med.note ||
    med.notes ||
    med.instruction_note ||
    med.special_instructions ||
    med.patient_instruction ||
    med.comments ||
    ""
  );
  note = safeExtractString(note);

  // Avoid duplicating if note is identical to intake/instruction
  const inst = (
    safeExtractString(med.instructions) ||
    safeExtractString(med.instruction) ||
    safeExtractString(med.intake)
  ).toLowerCase();

  if (note && inst && note.toLowerCase() === inst) {
    return "";
  }

  if (note && language && language !== "en") {
    return translateClinicalText(note, language);
  }
  return note;
};

export const NOTE_LABELS = {
  en: "Note",
  hi: "नोट",
  mr: "टीप",
  gu: "નોંધ",
  ta: "குறிப்பு",
  te: "గమనిక",
  kn: "ಸೂಚನೆ",
  bn: "নোট",
  pa: "ਨੋਟ",
  ur: "نوٹ",
  ml: "കുറിപ്പ്",
};

export const ROUTE_LABELS = {
  en: "Route",
  hi: "मार्ग",
  mr: "मार्ग",
  gu: "માર્ગ",
  ta: "முறை",
  te: "మార్గం",
  kn: "ಮಾರ್ಗ",
  bn: "মাধ্যম",
  pa: "ਤਰੀਕਾ",
  ur: "طریقہ",
  ml: "രീതി",
};

export const getNoteLabel = (language = "en") => {
  const l = String(language || "en").toLowerCase().trim();
  return NOTE_LABELS[l] || NOTE_LABELS.en;
};

export const getRouteLabel = (language = "en") => {
  const l = String(language || "en").toLowerCase().trim();
  return ROUTE_LABELS[l] || ROUTE_LABELS.en;
};

export const ROUTE_TRANSLATIONS = {
  hi: {
    oral: "मुंह से (ओरल)",
    topical: "त्वचा पर लगाने के लिए (टॉपिकल)",
    inhalation: "सांस द्वारा (इनहेलेशन)",
    intravenous: "नस के माध्यम से (IV)",
    iv: "नस में (IV)",
    intramuscular: "मांसपेशी में (IM)",
    im: "मांसपेशी में (IM)",
    subcutaneous: "त्वचा के नीचे (SC)",
    sc: "त्वचा के नीचे (SC)",
    sublingual: "जीभ के नीचे (सब्लिंगुअल)",
    nasal: "नाक द्वारा (नेज़ल)",
    ophthalmic: "आंखों में (आई ड्रॉप्स)",
    eye: "आंखों में",
    otic: "कान में (इयर ड्रॉप्स)",
    ear: "कान में",
    rectal: "गुदा मार्ग से (रेक्टल)",
    vaginal: "योनि मार्ग से",
    buccal: "गाल के अंदर (बकल)",
    external: "बाहरी उपयोग के लिए",
  },
  mr: {
    oral: "तोंडावाटे (ओरल)",
    topical: "त्वचेवर लावण्यासाठी",
    inhalation: "श्वासावाटे (इनहेलेशन)",
    intravenous: "शिरेवाटे (IV)",
    iv: "शिरेवाटे (IV)",
    intramuscular: "स्नायूमध्ये (IM)",
    im: "स्नायूमध्ये (IM)",
    subcutaneous: "त्वचेखाली (SC)",
    sc: "त्वचेखाली (SC)",
    sublingual: "जिभेखाली",
    nasal: "नाकावाटे (नेझल)",
    ophthalmic: "डोळ्यात",
    eye: "डोळ्यात",
    otic: "कानात",
    ear: "कानात",
    rectal: "गुदद्वारातून",
    vaginal: "योनिमार्गाने",
    buccal: "गालाच्या आत",
    external: "बाह्य वापरासाठी",
  },
  gu: {
    oral: "મોં દ્વારા (ઓરલ)",
    topical: "ત્વચા પર લગાવવા માટે",
    inhalation: "શ્વાસ દ્વારા (ઇનહેલેશન)",
    intravenous: "નસ દ્વારા (IV)",
    iv: "નસ દ્વારા (IV)",
    intramuscular: "સ્નાયુમાં (IM)",
    im: "સ્નાયુમાં (IM)",
    subcutaneous: "ત્વચાની નીચે (SC)",
    sc: "ત્વચાની નીચે (SC)",
    sublingual: "જીભ નીચે",
    nasal: "નાક દ્વારા",
    ophthalmic: "આંખમાં",
    eye: "આંખમાં",
    otic: "કાનમાં",
    ear: "કાનમાં",
    rectal: "ગુદામાર્ગે",
    vaginal: "યોનિમાર્ગે",
    buccal: "ગાલની અંદર",
    external: "બાહ્ય ઉપયોગ માટે",
  },
  ta: {
    oral: "வாய்வழியாக (Oral)",
    topical: "வெளிப்புற பயன்பாடு",
    inhalation: "சுவாசம் மூலம்",
    intravenous: "நரம்பு வழியாக (IV)",
    iv: "நரம்பு வழியாக (IV)",
    intramuscular: "தசை வழியாக (IM)",
    im: "தசை வழியாக (IM)",
    subcutaneous: "தோலின் கீழ் (SC)",
    sc: "தோலின் கீழ் (SC)",
    sublingual: "நாக்கின் கீழ்",
    nasal: "மூக்கு வழியாக",
    ophthalmic: "கண்களில்",
    eye: "கண்களில்",
    otic: "காதுகளில்",
    ear: "காதுகளில்",
    rectal: "மலக்குடல் வழியாக",
    vaginal: "யோனி வழியாக",
    buccal: "கன்னத்தில்",
    external: "வெளிப்புற பயன்பாட்டிற்கு",
  },
  te: {
    oral: "నోటి ద్వారా (Oral)",
    topical: "బాహ్యంగా పూసేందుకు",
    inhalation: "పీల్చడం ద్వారా",
    intravenous: "నరం ద్వారా (IV)",
    iv: "నరం ద్వారా (IV)",
    intramuscular: "కండరంలో (IM)",
    im: "కండరంలో (IM)",
    subcutaneous: "చర్మం కింద (SC)",
    sc: "చర్మం కింద (SC)",
    sublingual: "నాలుక కింద",
    nasal: "ముక్కు ద్వారా",
    ophthalmic: "కళ్లలో",
    eye: "కళ్లలో",
    otic: "చెవిలో",
    ear: "చెవిలో",
    rectal: "మలమార్గం ద్వారా",
    vaginal: "యోని ద్వారా",
    buccal: "బుగ్గ లోపల",
    external: "బాహ్య ఉపయోగం కోసం",
  },
  kn: {
    oral: "ಬಾಯಿಯ ಮೂಲಕ (Oral)",
    topical: "ಮೇಲ್ಮೈ ಲೇಪನಕ್ಕೆ",
    inhalation: "ಉಸಿರಾಟದ ಮೂಲಕ",
    intravenous: "ರಕ್ತನಾಳದ ಮೂಲಕ (IV)",
    iv: "ರಕ್ತನಾಳದ ಮೂಲಕ (IV)",
    intramuscular: "ಸ್ನಾಯುವಿನ ಮೂಲಕ (IM)",
    im: "ಸ್ನಾಯುವಿನ ಮೂಲಕ (IM)",
    subcutaneous: "ಚರ್ಮದ ಕೆಳಗೆ (SC)",
    sc: "ಚರ್ಮದ ಕೆಳಗೆ (SC)",
    sublingual: "ನಾಲಿಗೆಯ ಕೆಳಗೆ",
    nasal: "ಮೂಗಿನ ಮೂಲಕ",
    ophthalmic: "ಕಣ್ಣುಗಳಲ್ಲಿ",
    eye: "ಕಣ್ಣುಗಳಲ್ಲಿ",
    otic: "ಕಿವಿಯಲ್ಲಿ",
    ear: "ಕಿವಿಯಲ್ಲಿ",
    rectal: "ಗುದನಾಳದ ಮೂಲಕ",
    vaginal: "ಯೋನಿಯ ಮೂಲಕ",
    buccal: "ಕೆನ್ನೆಯ ಒಳಗೆ",
    external: "ಬಾಹ್ಯ ಬಳಕೆಗೆ",
  },
  bn: {
    oral: "মুখ দিয়ে (Oral)",
    topical: "ত্বকে ব্যবহারের জন্য",
    inhalation: "নিশ্বাসের মাধ্যমে",
    intravenous: "শিরার মাধ্যমে (IV)",
    iv: "শিরার মাধ্যমে (IV)",
    intramuscular: "মাংসপেশিতে (IM)",
    im: "মাংসপেশিতে (IM)",
    subcutaneous: "ত্বকের নিচে (SC)",
    sc: "ত্বকের নিচে (SC)",
    sublingual: "জিহ্বার নিচে",
    nasal: "নাকের মাধ্যমে",
    ophthalmic: "চোখে",
    eye: "চোখে",
    otic: "কানে",
    ear: "কানে",
    rectal: "মলদ্বারে",
    vaginal: "যোনিপথে",
    buccal: "গালের ভেতরে",
    external: "বাহ্যিক ব্যবহারের জন্য",
  },
  pa: {
    oral: "ਮੂੰਹ ਰਾਹੀਂ (Oral)",
    topical: "ਚਮੜੀ 'ਤੇ ਲਗਾਉਣ ਲਈ",
    inhalation: "ਸਾਹ ਰਾਹੀਂ",
    intravenous: "ਨਾੜੀ ਰਾਹੀਂ (IV)",
    iv: "ਨਾੜੀ ਰਾਹੀਂ (IV)",
    intramuscular: "ਮਾਸਪੇਸ਼ੀ ਵਿੱਚ (IM)",
    im: "ਮਾਸਪੇਸ਼ੀ ਵਿੱਚ (IM)",
    subcutaneous: "ਚਮੜੀ ਹੇਠਾਂ (SC)",
    sc: "ਚਮੜੀ ਹੇਠਾਂ (SC)",
    sublingual: "ਜੀਭ ਦੇ ਹੇਠਾਂ",
    nasal: "ਨੱਕ ਰਾਹੀਂ",
    ophthalmic: "ਅੱਖਾਂ ਵਿੱਚ",
    eye: "ਅੱਖਾਂ ਵਿੱਚ",
    otic: "ਕੰਨ ਵਿੱਚ",
    ear: "ਕੰਨ ਵਿੱਚ",
    rectal: "ਗੁਦਾ ਰਾਹੀਂ",
    vaginal: "ਯੋਨੀ ਰਾਹੀਂ",
    buccal: "ਗੱਲ੍ਹ ਦੇ ਅੰਦਰ",
    external: "ਬਾਹਰੀ ਵਰਤੋਂ ਲਈ",
  },
  ur: {
    oral: "منہ کے ذریعے (Oral)",
    topical: "جلد پر لگانے کے لیے",
    inhalation: "سانس کے ذریعے",
    intravenous: "نس کے ذریعے (IV)",
    iv: "نس کے ذریعے (IV)",
    intramuscular: "عضلات میں (IM)",
    im: "عضلات میں (IM)",
    subcutaneous: "جلد کے نیچے (SC)",
    sc: "جلد کے نیچے (SC)",
    sublingual: "زبان کے نیچے",
    nasal: "ناک کے ذریعے",
    ophthalmic: "آنکھوں میں",
    eye: "آنکھوں میں",
    otic: "کان میں",
    ear: "کان میں",
    rectal: "مقعد کے ذریعے",
    vaginal: "اندام نہانی کے ذریعے",
    buccal: "گال کے اندر",
    external: "بیرونی استعمال کے لیے",
  },
  ml: {
    oral: "വായ വഴി (Oral)",
    topical: "പുറമെ പുരട്ടാൻ",
    inhalation: "ശ്വാസോച്ഛ്വാസം വഴി",
    intravenous: "സിര വഴി (IV)",
    iv: "സിര വഴി (IV)",
    intramuscular: "പേശി വഴി (IM)",
    im: "പേശി വഴി (IM)",
    subcutaneous: "ചർമ്മത്തിന് താഴെ (SC)",
    sc: "ചർമ്മത്തിന് താഴെ (SC)",
    sublingual: "നാക്കിനടിയിൽ",
    nasal: "മൂക്ക് വഴി",
    ophthalmic: "കണ്ണിൽ",
    eye: "കണ്ണിൽ",
    otic: "ചെവിയിൽ",
    ear: "ചെവിയിൽ",
    rectal: "മലദ്വാരം വഴി",
    vaginal: "യോനി വഴി",
    buccal: "കവിളിനുള്ളിൽ",
    external: "ബാഹ്യ ഉപയോഗത്തിന്",
  },
};

export const translateRoute = (route, language = "en") => {
  if (!route || !language || language === "en") return route;
  const l = String(language).toLowerCase().trim();
  const dict = ROUTE_TRANSLATIONS[l];
  if (!dict) return route;
  const clean = String(route).trim().toLowerCase();
  return dict[clean] || dict[clean.replace(/\s+/g, "")] || route;
};


export const getMedicineRoute = (med, language = 'en') => {
  if (!med) return '';
  let route = (
    med.route_of_administration ||
    med.route ||
    med.Route ||
    med.route_obj?.title ||
    med.route_obj?.label ||
    med.route_obj?.value ||
    med.route_obj?.name ||
    med.route_name ||
    ''
  );
  if (typeof route === 'object' && route !== null) {
    route = route.title || route.label || route.value || route.name || '';
  }
  route = String(route || '').trim();
  if (!route) return '';
  if (language && language !== 'en') {
    return translateRoute(route, language);
  }
  return route;
};

export const DOSAGE_UNIT_TRANSLATIONS = {
  hi: {
    ml: "मिली",
    mg: "मि.ग्रा.",
    gm: "ग्राम",
    g: "ग्राम",
    tab: "गोली",
    tablet: "गोली",
    tablets: "गोलियां",
    cap: "कैप्सूल",
    capsule: "कैप्सूल",
    capsules: "कैप्सूल",
    drop: "बूंद",
    drops: "बूंदें",
    puff: "पफ",
    puffs: "पफ",
    spoon: "चम्मच",
    spoons: "चम्मच",
    tsp: "चम्मच",
    tbsp: "बड़ा चम्मच",
    teaspoon: "चम्मच",
    tablespoon: "बड़ा चम्मच",
    sachet: "पाउच",
    sachets: "पाउच",
    unit: "यूनिट",
    units: "यूनिट",
    iu: "IU",
  },
  mr: {
    ml: "मिली",
    mg: "मि.ग्रॅ.",
    gm: "ग्रॅम",
    g: "ग्रॅम",
    tab: "गोळी",
    tablet: "गोळी",
    tablets: "गोळ्या",
    cap: "कॅप्सूल",
    capsule: "कॅप्सूल",
    capsules: "कॅप्सूल",
    drop: "थेंब",
    drops: "थेंब",
    puff: "पफ",
    puffs: "पफ",
    spoon: "चमचा",
    spoons: "चमचे",
    tsp: "चमचा",
    tbsp: "मोठा चमचा",
    teaspoon: "चमचा",
    tablespoon: "मोठा चमचा",
    sachet: "पाकीट",
    sachets: "पाकीट",
    unit: "युनिट",
    units: "युनिट",
    iu: "IU",
  },
  gu: {
    ml: "મિલી",
    mg: "મિ.ગ્રા.",
    gm: "ગ્રામ",
    g: "ગ્રામ",
    tab: "ગોળી",
    tablet: "ગોળી",
    tablets: "ગોળીઓ",
    cap: "કેપ્સ્યુલ",
    capsule: "કેપ્સ્યુલ",
    capsules: "કેપ્સ્યુલ",
    drop: "ટીપું",
    drops: "ટીપાં",
    puff: "પફ",
    puffs: "પફ",
    spoon: "ચમચી",
    spoons: "ચમચી",
    tsp: "ચમચી",
    tbsp: "મોટી ચમચી",
    teaspoon: "ચમચી",
    tablespoon: "મોટી ચમચી",
    sachet: "પાઉચ",
    sachets: "પાઉચ",
    unit: "યુનિટ",
    units: "યુનિટ",
    iu: "IU",
  },
  ta: {
    ml: "மி.லி",
    mg: "மி.கி",
    gm: "கிராம்",
    g: "கிராம்",
    tab: "மாத்திரை",
    tablet: "மாத்திரை",
    tablets: "மாத்திரைகள்",
    cap: "காப்ஸ்யூல்",
    capsule: "காப்ஸ்யூல்",
    capsules: "காப்ஸ்யூல்கள்",
    drop: "துளி",
    drops: "துளிகள்",
    puff: "பஃப்",
    puffs: "பஃப்",
    spoon: "தேக்கரண்டி",
    spoons: "தேக்கரண்டி",
    tsp: "தேக்கரண்டி",
    tbsp: "பெரிய தேக்கரண்டி",
    teaspoon: "தேக்கரண்டி",
    tablespoon: "பெரிய தேக்கரண்டி",
    sachet: "சாச்செட்",
    sachets: "சாச்செட்கள்",
    unit: "அலகு",
    units: "அலகுகள்",
    iu: "IU",
  },
  te: {
    ml: "మి.లీ",
    mg: "మి.గ్రా",
    gm: "గ్రాములు",
    g: "గ్రాములు",
    tab: "మాత్ర",
    tablet: "మాత్ర",
    tablets: "మాత్రలు",
    cap: "క్యాప్సూల్",
    capsule: "క్యాప్సూల్",
    capsules: "క్యాప్సూల్స్",
    drop: "చుక్క",
    drops: "చుక్కలు",
    puff: "పఫ్",
    puffs: "పఫ్స్",
    spoon: "స్పూన్",
    spoons: "స్పూన్లు",
    tsp: "టీస్పూన్",
    tbsp: "టేబుల్ స్పూన్",
    teaspoon: "టీస్పూన్",
    tablespoon: "టేబుల్ స్పూన్",
    sachet: "శాచెట్",
    sachets: "శాచెట్లు",
    unit: "యూనిట్",
    units: "యూనిట్లు",
    iu: "IU",
  },
  kn: {
    ml: "ಮಿ.ಲೀ",
    mg: "ಮಿ.ಗ್ರಾಂ",
    gm: "ಗ್ರಾಂ",
    g: "ಗ್ರಾಂ",
    tab: "ಮಾತ್ರೆ",
    tablet: "ಮಾತ್ರೆ",
    tablets: "ಮಾತ್ರೆಗಳು",
    cap: "ಕ್ಯಾಪ್ಸುಲ್",
    capsule: "ಕ್ಯಾಪ್ಸುಲ್",
    capsules: "ಕ್ಯಾಪ್ಸುಲ್‌ಗಳು",
    drop: "ಹನಿ",
    drops: "ಹನಿಗಳು",
    puff: "ಪಫ್",
    puffs: "ಪಫ್ಸ್",
    spoon: "ಚಮಚ",
    spoons: "ಚಮಚಗಳು",
    tsp: "ಟೀಚಮಚ",
    tbsp: "ದೊಡ್ಡ ಚಮಚ",
    teaspoon: "ಟೀಚಮಚ",
    tablespoon: "ದೊಡ್ಡ ಚಮಚ",
    sachet: "ಸ್ಯಾಚೆಟ್",
    sachets: "ಸ್ಯಾಚೆಟ್‌ಗಳು",
    unit: "ಯೂನಿಟ್",
    units: "ಯೂನಿಟ್‌ಗಳು",
    iu: "IU",
  },
  bn: {
    ml: "মিলি",
    mg: "মি.গ্রা.",
    gm: "গ্রাম",
    g: "গ্রাম",
    tab: "ট্যাবলেট",
    tablet: "ট্যাবলেট",
    tablets: "ট্যাবলেট",
    cap: "ক্যাপসুল",
    capsule: "ক্যাপসুল",
    capsules: "ক্যাপসুল",
    drop: "ফোঁটা",
    drops: "ফোঁটা",
    puff: "পাফ",
    puffs: "পাফ",
    spoon: "চামচ",
    spoons: "চামচ",
    tsp: "চা চামচ",
    tbsp: "টেবিল চামচ",
    teaspoon: "চা চামচ",
    tablespoon: "টেবিল চামচ",
    sachet: "স্যাচেট",
    sachets: "স্যাচেট",
    unit: "ইউনিট",
    units: "ইউনিট",
    iu: "IU",
  },
  pa: {
    ml: "ਮਿਲੀ",
    mg: "ਮਿ.ਗ੍ਰਾ.",
    gm: "ਗ੍ਰਾਮ",
    g: "ਗ੍ਰਾਮ",
    tab: "ਗੋਲੀ",
    tablet: "ਗੋਲੀ",
    tablets: "ਗੋਲੀਆਂ",
    cap: "ਕੈਪਸੂਲ",
    capsule: "ਕੈਪਸੂਲ",
    capsules: "ਕੈਪਸੂਲ",
    drop: "ਬੂੰਦ",
    drops: "ਬੂੰਦਾਂ",
    puff: "ਪਫ",
    puffs: "ਪਫ",
    spoon: "ਚਮਚ",
    spoons: "ਚਮਚ",
    tsp: "ਚਮਚ",
    tbsp: "ਵੱਡਾ ਚਮਚ",
    teaspoon: "ਚਮਚ",
    tablespoon: "ਵੱਡਾ ਚਮਚ",
    sachet: "ਪਾਊਚ",
    sachets: "ਪਾਊਚ",
    unit: "ਯੂਨਿਟ",
    units: "ਯੂਨਿਟ",
    iu: "IU",
  },
  ur: {
    ml: "ملی لیٹر",
    mg: "ملی گرام",
    gm: "گرام",
    g: "گرام",
    tab: "گولی",
    tablet: "گولی",
    tablets: "गोलियां",
    cap: "کیپسول",
    capsule: "کیپسول",
    capsules: "کیپسول",
    drop: "قطرہ",
    drops: "قطرے",
    puff: "پف",
    puffs: "پف",
    spoon: "چمچ",
    spoons: "چمچ",
    tsp: "چمچ",
    tbsp: "بڑا چمچ",
    teaspoon: "چمچ",
    tablespoon: "بڑا چمچ",
    sachet: "ساشے",
    sachets: "ساشے",
    unit: "یونٹ",
    units: "یونٹ",
    iu: "IU",
  },
  ml: {
    ml: "മി.ലി",
    mg: "മി.ഗ്രാം",
    gm: "ഗ്രാം",
    g: "ഗ്രാം",
    tab: "ഗുളിക",
    tablet: "ഗുളിക",
    tablets: "ഗുളികകൾ",
    cap: "ക്യാപ്സ്യൂൾ",
    capsule: "ക്യാപ്സ്യൂൾ",
    capsules: "ക്യാപ്സ്യൂളുകൾ",
    drop: "തുള്ളി",
    drops: "തുള്ളികൾ",
    puff: "പഫ്",
    puffs: "പഫ്",
    spoon: "സ്പൂൺ",
    spoons: "സ്പൂൺ",
    tsp: "ടീസ്പൂൺ",
    tbsp: "ടേബിൾസ്പൂൺ",
    teaspoon: "ടീസ്പൂൺ",
    tablespoon: "ടേബിൾസ്പൂൺ",
    sachet: "സാഷെറ്റ്",
    sachets: "സാഷെറ്റുകൾ",
    unit: "യൂണിറ്റ്",
    units: "യൂണിറ്റുകൾ",
    iu: "IU",
  },
};

const RAW_DOSAGE_FREQUENCY_TRANSLATIONS = {
  hi: {
    od: "OD (दिन में 1 बार)",
    "o.d.": "OD (दिन में 1 बार)",
    bd: "BD (दिन में 2 बार)",
    "b.d.": "BD (दिन में 2 बार)",
    bid: "BD (दिन में 2 बार)",
    "b.i.d.": "BD (दिन में 2 बार)",
    tds: "TDS (दिन में 3 बार)",
    "t.d.s.": "TDS (दिन में 3 बार)",
    tid: "TDS (दिन में 3 बार)",
    "t.i.d.": "TDS (दिन में 3 बार)",
    qid: "QID (दिन में 4 बार)",
    "q.i.d.": "QID (दिन में 4 बार)",
    sos: "SOS (जरूरत पड़ने पर)",
    "s.o.s.": "SOS (जरूरत पड़ने पर)",
    hs: "HS (सोते समय)",
    "h.s.": "HS (सोते समय)",
    stat: "STAT (तुरंत)",
    prn: "PRN (जरूरत पड़ने पर)",
    "once daily": "दिन में 1 बार (OD)",
    "once a day": "दिन में 1 बार (OD)",
    "twice daily": "दिन में 2 बार (BD)",
    "twice a day": "दिन में 2 बार (BD)",
    "thrice daily": "दिन में 3 बार (TDS)",
    "three times a day": "दिन में 3 बार (TDS)",
    "four times a day": "दिन में 4 बार (QID)",
    "as needed": "जरूरत पड़ने पर (SOS)",
    "before sleep": "सोने से पहले (HS)",
    "before sleeping": "सोने से पहले (HS)",
    "at bedtime": "सोते समय (HS)",
    "bedtime": "सोते समय (HS)",
  },
  mr: {
    od: "OD (दिवसातून 1 वेळा)",
    "o.d.": "OD (दिवसातून 1 वेळा)",
    bd: "BD (दिवसातून 2 वेळा)",
    "b.d.": "BD (दिवसातून 2 वेळा)",
    bid: "BD (दिवसातून 2 वेळा)",
    "b.i.d.": "BD (दिवसातून 2 वेळा)",
    tds: "TDS (दिवसातून 3 वेळा)",
    "t.d.s.": "TDS (दिवसातून 3 वेळा)",
    tid: "TDS (दिवसातून 3 वेळा)",
    "t.i.d.": "TDS (दिवसातून 3 वेळा)",
    qid: "QID (दिवसातून 4 वेळा)",
    "q.i.d.": "QID (दिवसातून 4 वेळा)",
    sos: "SOS (गरज भासल्यास)",
    "s.o.s.": "SOS (गरज भासल्यास)",
    hs: "HS (झोपताना)",
    "h.s.": "HS (झोपताना)",
    stat: "STAT (तात्काळ)",
    prn: "PRN (गरज भासल्यास)",
    "once daily": "दिवसातून 1 वेळा (OD)",
    "once a day": "दिवसातून 1 वेळा (OD)",
    "twice daily": "दिवसातून 2 वेळा (BD)",
    "twice a day": "दिवसातून 2 वेळा (BD)",
    "thrice daily": "दिवसातून 3 वेळा (TDS)",
    "three times a day": "दिवसातून 3 वेळा (TDS)",
    "four times a day": "दिवसातून 4 वेळा (QID)",
    "as needed": "गरज भासल्यास (SOS)",
    "before sleep": "झोपण्यापूर्वी (HS)",
    "before sleeping": "झोपण्यापूर्वी (HS)",
    "at bedtime": "झोपताना (HS)",
    "bedtime": "झोपताना (HS)",
  },
  gu: {
    od: "OD (દિવસમાં 1 વાર)",
    "o.d.": "OD (દિવસમાં 1 વાર)",
    bd: "BD (દિવસમાં 2 વાર)",
    "b.d.": "BD (દિવસમાં 2 વાર)",
    bid: "BD (દિવસમાં 2 વાર)",
    "b.i.d.": "BD (દિવસમાં 2 વાર)",
    tds: "TDS (દિવસમાં 3 વાર)",
    "t.d.s.": "TDS (દિવસમાં 3 વાર)",
    tid: "TDS (દિવસમાં 3 વાર)",
    "t.i.d.": "TDS (દિવસમાં 3 વાર)",
    qid: "QID (દિવસમાં 4 વાર)",
    "q.i.d.": "QID (દિવસમાં 4 વાર)",
    sos: "SOS (જરૂર પડે ત્યારે)",
    "s.o.s.": "SOS (જરૂર પડે ત્યારે)",
    hs: "HS (સૂતી વખતે)",
    "h.s.": "HS (સૂતી વખતે)",
    stat: "STAT (તરત જ)",
    prn: "PRN (જરૂર પડે ત્યારે)",
    "once daily": "દિવસમાં 1 વાર (OD)",
    "once a day": "દિવસમાં 1 વાર (OD)",
    "twice daily": "દિવસમાં 2 વાર (BD)",
    "twice a day": "દિવસમાં 2 વાર (BD)",
    "thrice daily": "દિવસમાં 3 વાર (TDS)",
    "three times a day": "દિવસમાં 3 વાર (TDS)",
    "four times a day": "દિવસમાં 4 વાર (QID)",
    "as needed": "જરૂર પડે ત્યારે (SOS)",
    "before sleep": "સૂતા પહેલા (HS)",
    "before sleeping": "સૂતા પહેલા (HS)",
    "at bedtime": "સૂતી વખતે (HS)",
    "bedtime": "સૂતી વખતે (HS)",
  },
  ta: {
    od: "OD (ஒரு நாளைக்கு 1 முறை)",
    "o.d.": "OD (ஒரு நாளைக்கு 1 முறை)",
    bd: "BD (ஒரு நாளைக்கு 2 முறை)",
    "b.d.": "BD (ஒரு நாளைக்கு 2 முறை)",
    bid: "BD (ஒரு நாளைக்கு 2 முறை)",
    "b.i.d.": "BD (ஒரு நாளைக்கு 2 முறை)",
    tds: "TDS (ஒரு நாளைக்கு 3 முறை)",
    "t.d.s.": "TDS (ஒரு நாளைக்கு 3 முறை)",
    tid: "TDS (ஒரு நாளைக்கு 3 முறை)",
    "t.i.d.": "TDS (ஒரு நாளைக்கு 3 முறை)",
    qid: "QID (ஒரு நாளைக்கு 4 முறை)",
    "q.i.d.": "QID (ஒரு நாளைக்கு 4 முறை)",
    sos: "SOS (தேவைப்படும் போது)",
    "s.o.s.": "SOS (தேவைப்படும் போது)",
    hs: "HS (படுக்கைக்கு முன்)",
    "h.s.": "HS (படுக்கைக்கு முன்)",
    stat: "STAT (உடனடியாக)",
    prn: "PRN (தேவைப்படும் போது)",
    "once daily": "ஒரு நாளைக்கு 1 முறை (OD)",
    "once a day": "ஒரு நாளைக்கு 1 முறை (OD)",
    "twice daily": "ஒரு நாளைக்கு 2 முறை (BD)",
    "twice a day": "ஒரு நாளைக்கு 2 முறை (BD)",
    "thrice daily": "ஒரு நாளைக்கு 3 முறை (TDS)",
    "three times a day": "ஒரு நாளைக்கு 3 முறை (TDS)",
    "four times a day": "ஒரு நாளைக்கு 4 முறை (QID)",
    "as needed": "தேவைப்படும் போது (SOS)",
    "before sleep": "தூங்குவதற்கு முன் (HS)",
    "before sleeping": "தூங்குவதற்கு முன் (HS)",
    "at bedtime": "படுக்கைக்கு முன் (HS)",
    "bedtime": "படுக்கைக்கு முன் (HS)",
  },
  te: {
    od: "OD (రోజుకు 1 సారి)",
    "o.d.": "OD (రోజుకు 1 సారి)",
    bd: "BD (రోజుకు 2 సార్లు)",
    "b.d.": "BD (రోజుకు 2 సార్లు)",
    bid: "BD (రోజుకు 2 సార్లు)",
    "b.i.d.": "BD (రోజుకు 2 సార్లు)",
    tds: "TDS (రోజుకు 3 సార్లు)",
    "t.d.s.": "TDS (రోజుకు 3 సార్లు)",
    tid: "TDS (రోజుకు 3 సార్లు)",
    "t.i.d.": "TDS (రోజుకు 3 సార్లు)",
    qid: "QID (రోజుకు 4 సార్లు)",
    "q.i.d.": "QID (రోజుకు 4 సార్లు)",
    sos: "SOS (అవసరమైనప్పుడు)",
    "s.o.s.": "SOS (అవసరమైనప్పుడు)",
    hs: "HS (పడుకునే ముందు)",
    "h.s.": "HS (పడుకునే ముందు)",
    stat: "STAT (వెంటనే)",
    prn: "PRN (అవసరమైనప్పుడు)",
    "once daily": "రోజుకు 1 సారి (OD)",
    "once a day": "రోజుకు 1 సారి (OD)",
    "twice daily": "రోజుకు 2 సార్లు (BD)",
    "twice a day": "రోజుకు 2 సార్లు (BD)",
    "thrice daily": "రోజుకు 3 సార్లు (TDS)",
    "three times a day": "రోజుకు 3 సార్లు (TDS)",
    "four times a day": "రోజుకు 4 సార్లు (QID)",
    "as needed": "అవసరమైనప్పుడు (SOS)",
    "before sleep": "పడుకునే ముందు (HS)",
    "before sleeping": "పడుకునే ముందు (HS)",
    "at bedtime": "పడుకునే ముందు (HS)",
    "bedtime": "పడుకునే ముందు (HS)",
  },
  kn: {
    od: "OD (ದಿನಕ್ಕೆ 1 ಬಾರಿ)",
    "o.d.": "OD (ದಿನಕ್ಕೆ 1 ಬಾರಿ)",
    bd: "BD (ದಿನಕ್ಕೆ 2 ಬಾರಿ)",
    "b.d.": "BD (ದಿನಕ್ಕೆ 2 ಬಾರಿ)",
    bid: "BD (ದಿನಕ್ಕೆ 2 ಬಾರಿ)",
    "b.i.d.": "BD (ದಿನಕ್ಕೆ 2 ಬಾರಿ)",
    tds: "TDS (ದಿನಕ್ಕೆ 3 ಬಾರಿ)",
    "t.d.s.": "TDS (ದಿನಕ್ಕೆ 3 ಬಾರಿ)",
    tid: "TDS (ದಿನಕ್ಕೆ 3 ಬಾರಿ)",
    "t.i.d.": "TDS (ದಿನಕ್ಕೆ 3 ಬಾರಿ)",
    qid: "QID (ದಿನಕ್ಕೆ 4 ಬಾರಿ)",
    "q.i.d.": "QID (ದಿನಕ್ಕೆ 4 ಬಾರಿ)",
    sos: "SOS (ಅಗತ್ಯವಿದ್ದಾಗ)",
    "s.o.s.": "SOS (ಅಗತ್ಯವಿದ್ದಾಗ)",
    hs: "HS (ಮಲಗುವ ಮುನ್ನ)",
    "h.s.": "HS (ಮಲಗುವ ಮುನ್ನ)",
    stat: "STAT (ತಕ್ಷಣ)",
    prn: "PRN (ಅಗತ್ಯವಿದ್ದಾಗ)",
    "once daily": "ದಿನಕ್ಕೆ 1 ಬಾರಿ (OD)",
    "once a day": "ದಿನಕ್ಕೆ 1 ಬಾರಿ (OD)",
    "twice daily": "ದಿನಕ್ಕೆ 2 ಬಾರಿ (BD)",
    "twice a day": "ದಿನಕ್ಕೆ 2 ಬಾರಿ (BD)",
    "thrice daily": "ದಿನಕ್ಕೆ 3 ಬಾರಿ (TDS)",
    "three times a day": "ದಿನಕ್ಕೆ 3 ಬಾರಿ (TDS)",
    "four times a day": "ದಿನಕ್ಕೆ 4 ಬಾರಿ (QID)",
    "as needed": "ಅಗತ್ಯವಿದ್ದಾಗ (SOS)",
    "before sleep": "ಮಲಗುವ ಮುನ್ನ (HS)",
    "before sleeping": "ಮಲಗುವ ಮುನ್ನ (HS)",
    "at bedtime": "ಮಲಗುವ ಮುನ್ನ (HS)",
    "bedtime": "ಮಲಗುವ ಮುನ್ನ (HS)",
  },
  bn: {
    od: "OD (দিনে 1 বার)",
    "o.d.": "OD (দিনে 1 বার)",
    bd: "BD (দিনে 2 বার)",
    "b.d.": "BD (দিনে 2 বার)",
    bid: "BD (দিনে 2 বার)",
    "b.i.d.": "BD (দিনে 2 বার)",
    tds: "TDS (দিনে 3 বার)",
    "t.d.s.": "TDS (দিনে 3 বার)",
    tid: "TDS (দিনে 3 বার)",
    "t.i.d.": "TDS (দিনে 3 বার)",
    qid: "QID (দিনে 4 বার)",
    "q.i.d.": "QID (দিনে 4 বার)",
    sos: "SOS (প্রয়োজনে)",
    "s.o.s.": "SOS (প্রয়োজনে)",
    hs: "HS (ঘুমানোর আগে)",
    "h.s.": "HS (ঘুমানোর আগে)",
    stat: "STAT (অবিলম্বে)",
    prn: "PRN (প্রয়োজনে)",
    "once daily": "দিনে 1 বার (OD)",
    "once a day": "দিনে 1 বার (OD)",
    "twice daily": "দিনে 2 বার (BD)",
    "twice a day": "দিনে 2 বার (BD)",
    "thrice daily": "দিনে 3 বার (TDS)",
    "three times a day": "দিনে 3 বার (TDS)",
    "four times a day": "দিনে 4 বার (QID)",
    "as needed": "প্রয়োজনে (SOS)",
    "before sleep": "ঘুমানোর আগে (HS)",
    "before sleeping": "ঘুমানোর আগে (HS)",
    "at bedtime": "ঘুমানোর সময় (HS)",
    "bedtime": "ঘুমানোর সময় (HS)",
  },
  pa: {
    od: "OD (ਦਿਨ ਵਿੱਚ 1 ਵਾਰ)",
    "o.d.": "OD (ਦਿਨ ਵਿੱਚ 1 ਵਾਰ)",
    bd: "BD (ਦਿਨ ਵਿੱਚ 2 ਵਾਰ)",
    "b.d.": "BD (ਦਿਨ ਵਿੱਚ 2 ਵਾਰ)",
    bid: "BD (ਦਿਨ ਵਿੱਚ 2 ਵਾਰ)",
    "b.i.d.": "BD (ਦਿਨ ਵਿੱਚ 2 ਵਾਰ)",
    tds: "TDS (ਦਿਨ ਵਿੱਚ 3 ਵਾਰ)",
    "t.d.s.": "TDS (ਦਿਨ ਵਿੱਚ 3 ਵਾਰ)",
    tid: "TDS (ਦਿਨ ਵਿੱਚ 3 ਵਾਰ)",
    "t.i.d.": "TDS (ਦਿਨ ਵਿੱਚ 3 ਵਾਰ)",
    qid: "QID (ਦਿਨ ਵਿੱਚ 4 ਵਾਰ)",
    "q.i.d.": "QID (ਦਿਨ ਵਿੱਚ 4 ਵਾਰ)",
    sos: "SOS (ਲੋੜ ਪੈਣ 'ਤੇ)",
    "s.o.s.": "SOS (ਲੋੜ ਪੈਣ 'ਤੇ)",
    hs: "HS (ਸੌਣ ਵੇਲੇ)",
    "h.s.": "HS (ਸੌਣ ਵੇਲੇ)",
    stat: "STAT (ਤੁਰੰਤ)",
    prn: "PRN (ਲੋੜ ਪੈਣ 'ਤੇ)",
    "once daily": "ਦਿਨ ਵਿੱਚ 1 ਵਾਰ (OD)",
    "once a day": "ਦਿਨ ਵਿੱਚ 1 ਵਾਰ (OD)",
    "twice daily": "ਦਿਨ ਵਿੱਚ 2 ਵਾਰ (BD)",
    "twice a day": "ਦਿਨ ਵਿੱਚ 2 ਵਾਰ (BD)",
    "thrice daily": "ਦਿਨ ਵਿੱਚ 3 ਵਾਰ (TDS)",
    "three times a day": "ਦਿਨ ਵਿੱਚ 3 ਵਾਰ (TDS)",
    "four times a day": "ਦਿਨ ਵਿੱਚ 4 ਵਾਰ (QID)",
    "as needed": "ਲੋੜ ਪੈਣ 'ਤੇ (SOS)",
    "before sleep": "ਸੌਣ ਤੋਂ ਪਹਿਲਾਂ (HS)",
    "before sleeping": "ਸੌਣ ਤੋਂ ਪਹਿਲਾਂ (HS)",
    "at bedtime": "ਸੌਣ ਵੇਲੇ (HS)",
    "bedtime": "ਸੌਣ ਵੇਲੇ (HS)",
  },
  ur: {
    od: "OD (دن میں 1 بار)",
    "o.d.": "OD (دن میں 1 بار)",
    bd: "BD (دن میں 2 بار)",
    "b.d.": "BD (دن میں 2 بار)",
    bid: "BD (دن میں 2 بار)",
    "b.i.d.": "BD (دن میں 2 بار)",
    tds: "TDS (دن میں 3 بار)",
    "t.d.s.": "TDS (دن میں 3 بار)",
    tid: "TDS (دن میں 3 بار)",
    "t.i.d.": "TDS (دن में 3 بار)",
    qid: "QID (دن میں 4 بار)",
    "q.i.d.": "QID (دن میں 4 بار)",
    sos: "SOS (ضرورت پڑنے پر)",
    "s.o.s.": "SOS (ضرورت پڑنے پر)",
    hs: "HS (سوتے وقت)",
    "h.s.": "HS (سوتے وقت)",
    stat: "STAT (فوری طور پر)",
    prn: "PRN (ضرورت پڑنے پر)",
    "once daily": "دن میں 1 بار (OD)",
    "once a day": "دن میں 1 بار (OD)",
    "twice daily": "دن میں 2 بار (BD)",
    "twice a day": "دن میں 2 بار (BD)",
    "thrice daily": "دن میں 3 بار (TDS)",
    "three times a day": "دن میں 3 بار (TDS)",
    "four times a day": "دن میں 4 بار (QID)",
    "as needed": "ضرورت پڑنے پر (SOS)",
    "before sleep": "سونے سے پہلے (HS)",
    "before sleeping": "سونے سے پہلے (HS)",
    "at bedtime": "سوتے وقت (HS)",
    "bedtime": "سوتے وقت (HS)",
  },
  ml: {
    od: "OD (ദിവസത്തിൽ 1 തവണ)",
    "o.d.": "OD (ദിവസത്തിൽ 1 തവണ)",
    bd: "BD (ദിവസത്തിൽ 2 തവണ)",
    "b.d.": "BD (ദിവസത്തിൽ 2 തവണ)",
    bid: "BD (ദിവസത്തിൽ 2 തവണ)",
    "b.i.d.": "BD (ദിവസത്തിൽ 2 തവണ)",
    tds: "TDS (ദിവസത്തിൽ 3 തവണ)",
    "t.d.s.": "TDS (ദിവസത്തിൽ 3 തവണ)",
    tid: "TDS (ദിവസത്തിൽ 3 തവണ)",
    "t.i.d.": "TDS (ദിവസത്തിൽ 3 തവണ)",
    qid: "QID (ദിവസത്തിൽ 4 തവണ)",
    "q.i.d.": "QID (ദിവസത്തിൽ 4 തവണ)",
    sos: "SOS (ആവശ്യമെങ്കിൽ)",
    "s.o.s.": "SOS (ആവശ്യമെങ്കിൽ)",
    hs: "HS (ഉറങ്ങാൻ പോകുന്നതിനു മുൻപ്)",
    "h.s.": "HS (ഉറങ്ങാൻ പോകുന്നതിനു മുൻപ്)",
    stat: "STAT (ഉടൻ)",
    prn: "PRN (ആവശ്യമെങ്കിൽ)",
    "once daily": "ദിവസത്തിൽ 1 തവണ (OD)",
    "once a day": "ദിവസത്തിൽ 1 തവണ (OD)",
    "twice daily": "ദിവസത്തിൽ 2 തവണ (BD)",
    "twice a day": "ദിവസത്തിൽ 2 തവണ (BD)",
    "thrice daily": "ദിവസത്തിൽ 3 തവണ (TDS)",
    "three times a day": "ദിവസത്തിൽ 3 തവണ (TDS)",
    "four times a day": "ദിവസത്തിൽ 4 തവണ (QID)",
    "as needed": "ആവശ്യമെങ്കിൽ (SOS)",
    "before sleep": "ഉറങ്ങുന്നതിനു മുൻപ് (HS)",
    "before sleeping": "ഉറങ്ങുന്നതിനു മുൻപ് (HS)",
    "at bedtime": "ഉറങ്ങാൻ പോകുന്നതിനു മുൻപ് (HS)",
    "bedtime": "ഉറങ്ങാൻ പോകുന്നതിനു മുൻപ് (HS)",
  },
};

export const DOSAGE_FREQUENCY_TRANSLATIONS = {
  hi: { ...RAW_DOSAGE_FREQUENCY_TRANSLATIONS.hi, ...BASE_FREQUENCY_TRANSLATIONS.hi },
  mr: { ...RAW_DOSAGE_FREQUENCY_TRANSLATIONS.mr, ...BASE_FREQUENCY_TRANSLATIONS.mr },
  gu: { ...RAW_DOSAGE_FREQUENCY_TRANSLATIONS.gu, ...BASE_FREQUENCY_TRANSLATIONS.gu },
  ta: { ...RAW_DOSAGE_FREQUENCY_TRANSLATIONS.ta, ...BASE_FREQUENCY_TRANSLATIONS.ta },
  te: { ...RAW_DOSAGE_FREQUENCY_TRANSLATIONS.te, ...BASE_FREQUENCY_TRANSLATIONS.te },
  kn: { ...RAW_DOSAGE_FREQUENCY_TRANSLATIONS.kn, ...BASE_FREQUENCY_TRANSLATIONS.kn },
  bn: { ...RAW_DOSAGE_FREQUENCY_TRANSLATIONS.bn, ...BASE_FREQUENCY_TRANSLATIONS.bn },
  pa: { ...RAW_DOSAGE_FREQUENCY_TRANSLATIONS.pa, ...BASE_FREQUENCY_TRANSLATIONS.pa },
  ur: { ...RAW_DOSAGE_FREQUENCY_TRANSLATIONS.ur, ...BASE_FREQUENCY_TRANSLATIONS.ur },
  ml: { ...RAW_DOSAGE_FREQUENCY_TRANSLATIONS.ml, ...BASE_FREQUENCY_TRANSLATIONS.ml },
};

export const translateDosageText = (dosageStr, language = "en") => {
  if (!dosageStr || !language || language === "en") return dosageStr;
  const l = String(language).toLowerCase().trim();
  const unitDict = DOSAGE_UNIT_TRANSLATIONS[l];
  const freqDict = DOSAGE_FREQUENCY_TRANSLATIONS[l];
  if (!unitDict && !freqDict) return dosageStr;

  let res = String(dosageStr).trim();

  // Handle parenthesized combo frequency + instruction (e.g. "(Once a Week) If Fever" or "(Once a Week) Day Afternoon")
  const parenComboMatch = res.match(/^\(([^)]+)\)\s*(.*)$/);
  if (parenComboMatch) {
    const innerFreq = parenComboMatch[1].trim();
    const trailingText = parenComboMatch[2].trim();
    const cleanInner = innerFreq.toLowerCase();
    const transInner = freqDict?.[cleanInner] || translateDosageText(innerFreq, language) || innerFreq;
    const transTrailing = trailingText ? (translateClinicalText(trailingText, language) || trailingText) : "";
    if (transTrailing) {
      return `(${transInner}) ${transTrailing}`;
    }
    return transInner;
  }

  // If purely numeric/hyphen pattern like 1-1-1-1 or 1-5-6 or 1-0-1, preserve as is
  if (/^\d+(?:-\d+)+$/.test(res)) {
    return res;
  }

  // If text already has Indic/regional characters, it is already translated. Return immediately to prevent double-translation.
  if (/[\u0900-\u0D7F\u0980-\u09FF\u0A00-\u0A7F\u0A80-\u0AFF\u0B00-\u0B7F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F\u0600-\u06FF]/.test(res)) {
    // Clean up any double adjacent parentheticals e.g. (HS (सोते समय) (सोते समय)) -> (HS (सोते समय))
    res = res.replace(/\(([^)]+)\)\s*\(\1\)/g, "($1)");
    return res;
  }

  // Exact standalone frequency match (also test with parentheses stripped)
  const cleanLower = res.toLowerCase().trim();
  const strippedLower = cleanLower.replace(/^\((.*)\)$/, '$1').trim();
  if (freqDict && (freqDict[cleanLower] || freqDict[strippedLower])) {
    return freqDict[cleanLower] || freqDict[strippedLower];
  }

  // Unit replacement (e.g. 5 ml, 5ml, 500 mg, 1 tab, 2 drops)
  if (unitDict) {
    const units = Object.keys(unitDict).sort((a, b) => b.length - a.length);
    for (const u of units) {
      const reg = new RegExp(`(\\b\\d+(?:\\.\\d+)?|\\b\\d+/\\d+)\\s*${u}\\b`, "gi");
      res = res.replace(reg, `$1 ${unitDict[u]}`);
    }
  }

  // Embedded frequency replacement (e.g. "1 tab OD", "Once a Week")
  if (freqDict) {
    const freqEntries = Object.entries(freqDict).sort((a, b) => b[0].length - a[0].length);
    for (const [code, trans] of freqEntries) {
      const reg = new RegExp(`\\b${code.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}\\b`, "gi");
      if (reg.test(res)) {
        res = res.replace(reg, trans);
      }
    }
  }

  // Clinical text fallback for any embedded instruction phrases (e.g. "If Fever", "Day Afternoon")
  if (/[a-zA-Z]{3,}/.test(res)) {
    const clinicalFallback = translateClinicalText(res, language);
    if (clinicalFallback && clinicalFallback !== res) {
      res = clinicalFallback;
    }
  }

  // Final cleanup of duplicate parentheticals
  res = res.replace(/\(([^)]+)\)\s*\(\1\)/g, "($1)");
  return res;
};

export const getMedicineDosage = (med, language = "en") => {
  if (!med) return "";
  const freq = (
    safeExtractString(med.dosage) ||
    safeExtractString(med.dosage_frequency) ||
    safeExtractString(med.frequency_obj) ||
    safeExtractString(med.frequency) ||
    safeExtractString(med.dose) ||
    safeExtractString(med.amount) ||
    ""
  );
  let clean = freq;
  if (clean.startsWith("(") && clean.endsWith(")")) {
    let depth = 0;
    let isEnclosed = true;
    for (let i = 0; i < clean.length - 1; i++) {
      if (clean[i] === "(") depth++;
      else if (clean[i] === ")") depth--;
      if (depth === 0) {
        isEnclosed = false;
        break;
      }
    }
    if (isEnclosed) {
      clean = clean.slice(1, -1).trim();
    }
  }
  let open = (clean.match(/\(/g) || []).length;
  let close = (clean.match(/\)/g) || []).length;
  while (open > close) { clean += ")"; close++; }
  while (close > open) { clean = "(" + clean; open++; }

  if (!clean) return "";
  if (language && language !== "en") {
    return translateDosageText(clean, language);
  }
  return clean;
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

