const DEFAULT_CALC_VISIBILITY = {
  bmi: true,
  bsa: true,
  edo: true,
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
};

const getCanonicalId = (id) => {
  const norm = String(id || '').toLowerCase().replace(/[-_ ]/g, '');
  return CANONICAL_IDS[norm] || norm;
};

export function isVitalCalculatorEnabled(calculatorConfigs = [], calculatorId) {
  if (!calculatorId) return true;

  const targetCanonical = getCanonicalId(calculatorId);
  const config = (calculatorConfigs || []).find((item) => {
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

export function isVitalFieldVisible(vitalSettingRows = [], fieldId) {
  if (!fieldId) return true;
  if (!Array.isArray(vitalSettingRows) || vitalSettingRows.length === 0) return true;

  const targetCanonical = getCanonicalId(fieldId);
  const row = vitalSettingRows.find((item) => {
    return getCanonicalId(item?.id) === targetCanonical;
  });

  if (!row) return true;

  return row.visible !== false;
}


