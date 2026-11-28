import dayjs from 'dayjs';

/**
 * Calculate Estimated Date of Delivery (EDD) / Estimated Date of Ovulation (EDO)
 * based on Last Menstrual Period (LMP)
 * 
 * Using Naegele's Rule for EDD:
 * EDD = LMP + 280 days (40 weeks)
 * 
 * For Estimated Ovulation Date:
 * Ovulation = LMP + 14 days (for 28-day cycle)
 * Or adjusted based on cycle length: LMP + (cycleLength - 14)
 * 
 * @param {string|Date} lmp - Last Menstrual Period date
 * @param {number} cycleLength - Average menstrual cycle length in days (default 28)
 * @param {string} calculationType - 'delivery' or 'ovulation'
 */
export const calculateEDO = (lmp, cycleLength = 28, calculationType = 'delivery') => {
  if (!lmp) {
    return { value: null, error: null };
  }

  let lmpDate = dayjs(lmp);
  if (!lmpDate.isValid() && typeof lmp === 'string') {
    // Handle DD/MM/YYYY or DD-MM-YYYY formats commonly used in clinics
    const parts = lmp.includes('/') ? lmp.split('/') : lmp.includes('-') ? lmp.split('-') : [];
    if (parts.length === 3) {
      if (parts[0].length === 4) {
        // YYYY-MM-DD
        lmpDate = dayjs(`${parts[0]}-${parts[1]}-${parts[2]}`);
      } else {
        // DD/MM/YYYY or DD-MM-YYYY
        lmpDate = dayjs(`${parts[2]}-${parts[1]}-${parts[0]}`);
      }
    }
  }
  const today = dayjs();

  if (!lmpDate.isValid()) {
    return { value: null, error: 'Invalid date format' };
  }

  // Check if LMP is in the future
  if (lmpDate.isAfter(today, 'day')) {
    return { value: null, error: 'LMP cannot be in the future' };
  }

  // Check if LMP is too old (> 42 weeks ago for pregnancy)
  const daysDiff = today.diff(lmpDate, 'day');
  if (daysDiff > 294) { // 42 weeks
    return { value: null, warning: 'LMP is > 42 weeks ago', error: null };
  }

  let resultDate;

  if (calculationType === 'ovulation') {
    // Ovulation typically occurs 14 days before next period
    // So: LMP + (cycleLength - 14)
    const ovulationDays = cycleLength - 14;
    resultDate = lmpDate.add(ovulationDays, 'day');
  } else {
    // Delivery: LMP + 280 days (40 weeks)
    // Adjust for cycle length: if not 28 days, add (cycleLength - 28)
    const adjustedDays = 280 + (cycleLength - 28);
    resultDate = lmpDate.add(adjustedDays, 'day');
  }

  return { value: resultDate.format('YYYY-MM-DD'), error: null };
};

/**
 * Calculate gestational age in weeks and days based on LMP
 */
export const calculateGestationalAge = (lmp) => {
  if (!lmp) {
    return null;
  }

  const lmpDate = dayjs(lmp);
  const today = dayjs();

  if (!lmpDate.isValid()) {
    return null;
  }

  const diffDays = today.diff(lmpDate, 'day');
  
  if (diffDays < 0) {
    return null; // LMP is in the future
  }

  const weeks = Math.floor(diffDays / 7);
  const days = diffDays % 7;

  return { weeks, days, totalDays: diffDays };
};

/**
 * Get trimester information
 */
export const getTrimesterInfo = (gestationalWeeks) => {
  if (gestationalWeeks === null || gestationalWeeks === undefined) {
    return '';
  }

  if (gestationalWeeks <= 12) {
    return 'First Trimester';
  } else if (gestationalWeeks <= 27) {
    return 'Second Trimester';
  } else if (gestationalWeeks <= 40) {
    return 'Third Trimester';
  } else {
    return 'Post Term';
  }
};

/**
 * Calculate difference between LMP date and EDO date in weeks and days format.
 * Returns formatted string like "(40 weeks, 0 days)" or "(42 weeks, 2 days)".
 */
export const calculateLmpEdoDiff = (lmp, edo) => {
  if (!lmp || !edo) return '';
  const rawLmp = typeof lmp === 'object' && lmp?.value ? lmp.value : lmp;
  const rawEdo = typeof edo === 'object' && edo?.value ? edo.value : edo;
  if (!rawLmp || !rawEdo || rawLmp === 'Invalid Date' || rawEdo === 'Invalid Date') return '';
  const lmpDay = dayjs(rawLmp);
  const edoDay = dayjs(rawEdo);
  if (!lmpDay.isValid() || !edoDay.isValid()) return '';
  const diffDays = Math.abs(edoDay.diff(lmpDay, 'day'));
  const weeks = Math.floor(diffDays / 7);
  const days = diffDays % 7;
  return `(${weeks} weeks, ${days} days)`;
};

