/**
 * Calculate Child-Pugh Score for cirrhosis severity
 * 
 * Parameters (each scored 1-3):
 * - Bilirubin (mg/dL): <2 (1), 2-3 (2), >3 (3)
 * - Albumin (g/dL): >3.5 (1), 2.8-3.5 (2), <2.8 (3)
 * - INR: <1.7 (1), 1.7-2.3 (2), >2.3 (3)
 * - Ascites: None (1), Mild/Moderate (2), Severe/Refractory (3)
 * - Encephalopathy: None (1), Grade 1-2 (2), Grade 3-4 (3)
 * 
 * Total Score:
 * 5-6: Class A (Well-compensated, 100% 1-year survival)
 * 7-9: Class B (Significant functional compromise, 80% 1-year survival)
 * 10-15: Class C (Decompensated disease, 45% 1-year survival)
 * 
 * @param {number} bilirubin - mg/dL
 * @param {number} albumin - g/dL
 * @param {number} inr - INR value
 * @param {number} ascitesScore - 1, 2, or 3
 * @param {number} encephalopathyScore - 1, 2, or 3
 */
export const calculateChildPugh = (bilirubin, albumin, inr, ascitesScore = 1, encephalopathyScore = 1) => {
  const b = parseFloat(bilirubin);
  const a = parseFloat(albumin);
  const i = parseFloat(inr);

  // Child-Pugh requires actual lab values to be present; do not produce default score when fields are empty
  const hasB = !isNaN(b) && b > 0;
  const hasA = !isNaN(a) && a > 0;
  const hasI = !isNaN(i) && i > 0;
  if (!hasB && !hasA && !hasI) {
    return null;
  }

  let bilirubinScore = 1;
  if (!isNaN(b) && b > 0) {
    if (b < 2) bilirubinScore = 1;
    else if (b <= 3) bilirubinScore = 2;
    else bilirubinScore = 3;
  }

  let albuminScore = 1;
  if (!isNaN(a) && a > 0) {
    if (a > 3.5) albuminScore = 1;
    else if (a >= 2.8) albuminScore = 2;
    else albuminScore = 3;
  }

  let inrScore = 1;
  if (!isNaN(i) && i > 0) {
    if (i < 1.7) inrScore = 1;
    else if (i <= 2.3) inrScore = 2;
    else inrScore = 3;
  }

  const validAscites = Math.max(1, Math.min(3, parseInt(ascitesScore, 10) || 1));
  const validEncephalopathy = Math.max(1, Math.min(3, parseInt(encephalopathyScore, 10) || 1));

  const totalScore = bilirubinScore + albuminScore + inrScore + validAscites + validEncephalopathy;

  return {
    totalScore,
    bilirubinScore,
    albuminScore,
    inrScore,
    ascitesScore: validAscites,
    encephalopathyScore: validEncephalopathy
  };
};

/**
 * Get Child-Pugh class and prognosis
 */
export const getChildPughClass = (totalScore) => {
  if (!totalScore && totalScore !== 0) return { class: '', survival: '' };

  if (totalScore <= 6) {
    return { class: 'Class A', survival: '100% 1-year', description: 'Well-compensated' };
  } else if (totalScore <= 9) {
    return { class: 'Class B', survival: '80% 1-year', description: 'Significant compromise' };
  } else {
    return { class: 'Class C', survival: '45% 1-year', description: 'Decompensated' };
  }
};
