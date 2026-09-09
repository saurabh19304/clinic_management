const DEFAULT_CALC_VISIBILITY = {
  bmi: true,
  bsa: true,
  edo: true,
  waist_hip: false,
  quicki: false,
  child: false,
  meld: false,
  egfr: false,
};

export function isVitalCalculatorEnabled(calculatorConfigs = [], calculatorId) {
  if (!calculatorId) return true;

  const config = (calculatorConfigs || []).find((item) => item?.id === calculatorId);
  if (!config) {
    return DEFAULT_CALC_VISIBILITY[calculatorId] !== undefined
      ? DEFAULT_CALC_VISIBILITY[calculatorId]
      : true;
  }

  return config.visible !== false;
}

export function isVitalFieldVisible(vitalSettingRows = [], fieldId) {
  if (!fieldId) return true;
  if (!Array.isArray(vitalSettingRows) || vitalSettingRows.length === 0) return true;

  const row = vitalSettingRows.find((item) => item?.id === fieldId);
  if (!row) return true;

  return row.visible !== false;
}
