/**
 * Calculate eGFR using CKD-EPI 2021 formula (race-free)
 * 
 * For creatinine ≤ 0.7 mg/dL (female) or ≤ 0.9 mg/dL (male):
 * eGFR = 142 × (Scr/A)^B × 0.9938^age × 1.012 (if female)
 * 
 * For creatinine > 0.7 mg/dL (female) or > 0.9 mg/dL (male):
 * eGFR = 142 × (Scr/A)^C × 0.9938^age × 1.012 (if female)
 * 
 * Where:
 * A = 0.7 (female) or 0.9 (male)
 * B = -0.241 (female) or -0.302 (male) for low creatinine
 * C = -1.2 (both) for high creatinine
 * 
 * @param {number} creatinine - Serum creatinine in mg/dL
 * @param {number} age - Age in years
 * @param {string} gender - 'male' or 'female'
 */
export const calculateEGFR = (creatinine, age, gender = 'male') => {
  if (!creatinine || !age || creatinine <= 0 || age <= 0) {
    return null;
  }

  const isFemale = gender.toLowerCase() === 'female';
  const kappa = isFemale ? 0.7 : 0.9;
  const alpha = isFemale ? -0.241 : -0.302;
  const beta = -1.2;

  let egfr;

  if (creatinine <= kappa) {
    // Low creatinine range
    egfr = 142 * Math.pow(creatinine / kappa, alpha) * Math.pow(0.9938, age);
  } else {
    // High creatinine range
    egfr = 142 * Math.pow(creatinine / kappa, beta) * Math.pow(0.9938, age);
  }

  // Female adjustment
  if (isFemale) {
    egfr *= 1.012;
  }

  return Math.round(egfr); // Round to nearest integer
};

/**
 * Get CKD stage based on eGFR
 */
export const getCKDStage = (egfr) => {
  if (!egfr && egfr !== 0) return '';

  if (egfr >= 90) return 'G1 (Normal/High)';
  if (egfr >= 60) return 'G2 (Mildly Decreased)';
  if (egfr >= 45) return 'G3a (Mild-Moderate)';
  if (egfr >= 30) return 'G3b (Moderate-Severe)';
  if (egfr >= 15) return 'G4 (Severe)';
  return 'G5 (Kidney Failure)';
};

/**
 * Get eGFR interpretation
 */
export const getEGFRInterpretation = (egfr) => {
  if (!egfr && egfr !== 0) return '';

  if (egfr >= 90) return 'Normal kidney function';
  if (egfr >= 60) return 'Mildly decreased kidney function';
  if (egfr >= 30) return 'Moderately decreased kidney function';
  if (egfr >= 15) return 'Severely decreased kidney function';
  return 'Kidney failure';
};
