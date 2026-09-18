const DEFAULT_CALC_VISIBILITY = {
  bmi: true,
  bsa: true,
  edo: true,
  lmp: true,
  waist_hip: false,
  waist_hip_ratio: false,
  hip_ratio: false,
  quicki: false,
  child: false,
  child_pugh: false,
  meld: false,
  egfr: false,
};

const CANONICAL_IDS = {
  waisthip: 'waist_hip',
  waisthipratio: 'waist_hip',
  hipratio: 'waist_hip',
  child: 'child',
  childpugh: 'child',
  lmp: 'lmp',
  meld: 'meld',
};

const getCanonicalId = (id) => {
  const norm = String(id || '').toLowerCase().replace(/[-_ ]/g, '');
  return CANONICAL_IDS[norm] || norm;
};

export function isVitalCalculatorEnabled(calculatorConfigs = [], calculatorId) {
  if (!calculatorId) return true;

  const targetCanonical = getCanonicalId(calculatorId);

  // If calculatorConfigs is a plain object mapping calculatorId -> boolean
  if (calculatorConfigs && typeof calculatorConfigs === 'object' && !Array.isArray(calculatorConfigs)) {
    if (calculatorConfigs[calculatorId] !== undefined) {
      return Boolean(calculatorConfigs[calculatorId]);
    }
    if (calculatorConfigs[targetCanonical] !== undefined) {
      return Boolean(calculatorConfigs[targetCanonical]);
    }
  }

  const configsList = Array.isArray(calculatorConfigs)
    ? calculatorConfigs
    : (calculatorConfigs && typeof calculatorConfigs === 'object'
        ? Object.values(calculatorConfigs).filter(item => item && typeof item === 'object')
        : []);

  const config = configsList.find((item) => {
    return getCanonicalId(item?.id) === targetCanonical;
  });

  if (!config) {
    return DEFAULT_CALC_VISIBILITY[calculatorId] !== undefined
      ? DEFAULT_CALC_VISIBILITY[calculatorId]
      : DEFAULT_CALC_VISIBILITY[targetCanonical] !== undefined
        ? DEFAULT_CALC_VISIBILITY[targetCanonical]
        : true;
  }

  return config.visible !== false;
}

const DEFAULT_VITAL_VISIBILITY = {
  weight: true,
  height: true,
  temperature: true,
  pulse: true,
  spo2: true,
  bp: true,
  respiratory_rate: true,
  rr: true,
  head_circumference: false,
  blood_glucose: false,
  glucose_level: false,
  waist: false,
  hip: false,
  temperature_method: false,
  menstrual: true,
  lmp: true,
  blood_group: false,
};

export function isVitalFieldVisible(vitalSettingRows = [], fieldId) {
  if (!fieldId) return true;

  const targetCanonical = getCanonicalId(fieldId);

  const rowsList = Array.isArray(vitalSettingRows)
    ? vitalSettingRows
    : (vitalSettingRows && typeof vitalSettingRows === 'object'
        ? Object.values(vitalSettingRows).filter(item => item && typeof item === 'object')
        : []);

  if (rowsList.length === 0) {
    if (DEFAULT_VITAL_VISIBILITY[fieldId] !== undefined) return DEFAULT_VITAL_VISIBILITY[fieldId];
    if (DEFAULT_VITAL_VISIBILITY[targetCanonical] !== undefined) return DEFAULT_VITAL_VISIBILITY[targetCanonical];
    return true;
  }

  const row = rowsList.find((item) => {
    return getCanonicalId(item?.id) === targetCanonical;
  });

  if (!row) {
    if (DEFAULT_VITAL_VISIBILITY[fieldId] !== undefined) return DEFAULT_VITAL_VISIBILITY[fieldId];
    if (DEFAULT_VITAL_VISIBILITY[targetCanonical] !== undefined) return DEFAULT_VITAL_VISIBILITY[targetCanonical];
    return true;
  }

  return row.visible !== false;
}


