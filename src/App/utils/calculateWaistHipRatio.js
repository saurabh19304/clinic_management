/**
 * Calculate Waist-to-Hip Ratio
 * Ratio = Waist circumference / Hip circumference
 */
export const calculateWaistHipRatio = (waist, hip, waistUnit = 'cm', hipUnit = 'cm') => {
  if (!waist || !hip || waist <= 0 || hip <= 0) {
    return null;
  }

  // Convert both to cm if needed
  let waistInCm = waist;
  let hipInCm = hip;

  if (waistUnit === 'inch') {
    waistInCm = waist * 2.54;
  }
  if (hipUnit === 'inch') {
    hipInCm = hip * 2.54;
  }

  const ratio = waistInCm / hipInCm;
  return Math.round(ratio * 100) / 100; // Round to 2 decimal places
};

/**
 * Get health risk classification based on waist-hip ratio
 */
export const getWaistHipRiskClassification = (ratio, gender = 'male') => {
  if (!ratio) return '';

  if (gender.toLowerCase() === 'female') {
    if (ratio <= 0.8) return 'Low Risk';
    if (ratio <= 0.85) return 'Moderate Risk';
    return 'High Risk';
  } else {
    // Male
    if (ratio <= 0.9) return 'Low Risk';
    if (ratio <= 0.95) return 'Moderate Risk';
    return 'High Risk';
  }
};
