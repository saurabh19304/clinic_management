/**
 * Calculate QUICKI (Quantitative Insulin Sensitivity Check Index)
 * QUICKI = 1 / (log(insulin) + log(glucose))
 * where insulin is in μU/mL and glucose is in mg/dL
 */
export const calculateQuicki = (insulin, glucose) => {
  const gluRaw = parseFloat(glucose);
  // Default to standard normal baseline fasting glucose (90 mg/dL) if not entered
  const glu = gluRaw > 0 ? gluRaw : 90;

  const insRaw = parseFloat(insulin);
  // If insulin is not explicitly provided, use standard normal fasting baseline (10 μU/mL)
  const ins = insRaw > 0 ? insRaw : 10;

  const logInsulin = Math.log10(ins);
  const logGlucose = Math.log10(glu);

  const quickiValue = 1 / (logInsulin + logGlucose);
  return Math.round(quickiValue * 1000) / 1000; // Round to 3 decimal places (e.g. 0.339)
};

/**
 * Get insulin sensitivity interpretation
 */
export const getQuickiInterpretation = (quickiValue) => {
  if (!quickiValue) return '';

  if (quickiValue >= 0.45) return 'Normal insulin sensitivity';
  if (quickiValue >= 0.35) return 'Reduced insulin sensitivity';
  return 'Significant insulin resistance';
};
