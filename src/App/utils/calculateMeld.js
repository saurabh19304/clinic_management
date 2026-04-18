
/**
 * Calculate MELD (Model for End-Stage Liver Disease) Score
 * Original MELD formula (pre-2016):
 * MELD = 10 × [0.957 × ln(creatinine) + 0.378 × ln(bilirubin) + 1.12 × ln(INR) + 0.643]
 * 
 * Updated MELD 3.0 (2021) adds sodium and albumin:
 * MELD 3.0 = MELD + 1.33 × (137 - Na) - [0.093 × MELD × (137 - Na)] + 10 × (4.0 - albumin)
 * 
 * @param {number} creatinine - Serum creatinine in mg/dL (max 4 if dialysis in past week)
 * @param {number} bilirubin - Total bilirubin in mg/dL
 * @param {number} inr - INR (International Normalized Ratio)
 * @param {number} sodium - Serum sodium in mEq/L (optional, for MELD 3.0)
 * @param {number} albumin - Serum albumin in g/dL (optional, for MELD 3.0)
 * @param {boolean} onDialysis - Whether patient had dialysis in past week
 */
export const calculateMeld = (creatinine, bilirubin, inr, sodium = null, albumin = null, onDialysis = false) => {
  if (!creatinine || !bilirubin || !inr || creatinine <= 0 || bilirubin <= 0 || inr <= 0) {
    return null;
  }

  // Cap creatinine at 4 if on dialysis
  const creatinineValue = onDialysis ? 4.0 : Math.min(creatinine, 4.0);

  // Ensure minimum values for log calculation
  const safeCreatinine = Math.max(creatinineValue, 1.0);
  const safeBilirubin = Math.max(bilirubin, 1.0);
  const safeINR = Math.max(inr, 1.0);

  // Original MELD calculation
  let meldScore = 10 * (0.957 * Math.log(safeCreatinine) + 0.378 * Math.log(safeBilirubin) + 1.12 * Math.log(safeINR) + 0.643);

  // MELD 3.0 addition if sodium and albumin provided
  if (sodium !== null && albumin !== null) {
    const sodiumDiff = 137 - Math.max(125, Math.min(sodium, 137)); // Cap sodium between 125-137
    const albuminDiff = Math.max(1.5, Math.min(albumin, 4.0)); // Cap albumin between 1.5-4.0
    
    meldScore = meldScore + 1.33 * sodiumDiff - (0.093 * meldScore * sodiumDiff) + 10 * (4.0 - albuminDiff);
  }

  // Round to nearest integer and cap at 40
  meldScore = Math.round(meldScore);
  return Math.min(meldScore, 40);
};

/**
 * Get MELD score interpretation and 3-month mortality rate
 */
export const getMeldInterpretation = (meldScore) => {
  if (meldScore === null || meldScore === undefined) return { category: '', mortality: '' };

  if (meldScore <= 9) {
    return { category: 'Low Priority', mortality: '1.9% (3-month)' };
  } else if (meldScore <= 19) {
    return { category: 'Moderate Priority', mortality: '6.0% (3-month)' };
  } else if (meldScore <= 29) {
    return { category: 'High Priority', mortality: '19.6% (3-month)' };
  } else if (meldScore <= 39) {
    return { category: 'Very High Priority', mortality: '52.6% (3-month)' };
  } else {
    return { category: 'Critical', mortality: '>71.3% (3-month)' };
  }
};
