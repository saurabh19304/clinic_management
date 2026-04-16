/**
 * Calculate QUICKI (Quantitative Insulin Sensitivity Check Index)
 * QUICKI = 1 / (log(insulin) + log(glucose))
 * where insulin is in μU/mL and glucose is in mg/dL
 */
export const calculateQuicki = (insulin, glucose) => {
  if (!insulin || !glucose || insulin <= 0 || glucose <= 0) {
    return null;
  }

  const logInsulin = Math.log10(insulin);
  const logGlucose = Math.log10(glucose);

  const quickiValue = 1 / (logInsulin + logGlucose);
  return Math.round(quickiValue * 1000) / 1000; // Round to 3 decimal places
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
