const normalize = (str) => str.trim().replace(/\s+/g, ' ').toLowerCase();

const formatUhidForDisplay = (val) => {
  if (!val) return val;
  const strVal = String(val).trim();
  const digits = strVal.replace(/\D/g, "");
  // Keep 10-digit UHID uniform without dashes across the platform
  if (digits.length === 10) {
    return digits;
  }
  if (digits.length === 14) {
    return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6, 10)}-${digits.slice(10, 14)}`;
  }
  if (/^[\d-]+$/.test(strVal)) {
    return strVal.replace(/-/g, "");
  }
  return strVal;
};

const truncateComposition = (name, maxLength = 80) => {
  if (!name || typeof name !== 'string') return name || '';
  const trimmed = name.trim();
  if (trimmed.length > maxLength) {
    return trimmed.slice(0, maxLength) + '.....';
  }
  return trimmed;
};

export const levenshteinDistance = (a, b) => {
  if (!a || !b) return (a || b || '').length;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
        );
      }
    }
  }
  return matrix[b.length][a.length];
};

export const fuzzyFilterOption = (input, option) => {
  if (!input) return true;
  if (!option || (!option.label && !option.value && !option.children)) return false;
  
  let optStr = '';
  if (typeof option.label === 'string') optStr = option.label;
  else if (typeof option.children === 'string') optStr = option.children;
  else if (typeof option.value === 'string') optStr = option.value;
  else if (Array.isArray(option.children)) optStr = option.children.join(''); 
  
  if (!optStr) return false;
  
  const lowerSearch = input.toLowerCase().trim();
  const lowerOpt = optStr.toLowerCase();
  
  if (lowerOpt.includes(lowerSearch)) return true;
  
  const searchWords = lowerSearch.split(/\s+/).filter(w => w.length > 0);
  const optWords = lowerOpt.split(/\s+/);
  
  return searchWords.every(sWord => {
    if (sWord.length < 2) return false;
    return optWords.some(vWord => {
       if (Math.abs(sWord.length - vWord.length) > 2) return false;
       const dist = levenshteinDistance(sWord, vWord);
       return dist <= (vWord.length <= 4 ? 1 : 2);
    });
  });
};

export const formatCleanDuration = (med) => {
  if (!med) return '-';

  const rawNum = med.durationNumber ?? med.duration_number;
  const rawType = (med.durationType || med.duration_type || '').toString().trim();
  let rawDur = (med.duration || '').toString().trim();

  if (rawDur) {
    const doubleNumMatch = rawDur.match(/^(\d+)\s+(\d+)(\s*.*)$/);
    if (doubleNumMatch && doubleNumMatch[1] === doubleNumMatch[2]) {
      rawDur = `${doubleNumMatch[1]}${doubleNumMatch[3]}`.trim();
    }
  }

  const frequencyRegex = /\b(daily|once daily|twice daily|twice a day|thrice daily|thrice a day|four times a day|od|bd|tds|qid|qds|sos|prn|hs|stat|bt)\b/gi;

  let num = null;
  if (rawNum !== undefined && rawNum !== null && String(rawNum).trim() !== '') {
    const parsed = parseInt(String(rawNum).trim(), 10);
    if (!isNaN(parsed)) num = parsed;
  }
  if (num === null && rawDur) {
    const numMatch = rawDur.match(/^(\d+)/);
    if (numMatch) num = parseInt(numMatch[1], 10);
  }

  let unit = '';
  const timeUnitMatch = (str) => {
    if (!str) return null;
    const lower = str.toLowerCase();
    if (/\b(day|days)\b/.test(lower)) return 'Days';
    if (/\b(week|weeks)\b/.test(lower)) return 'Weeks';
    if (/\b(month|months)\b/.test(lower)) return 'Months';
    if (/\b(year|years)\b/.test(lower)) return 'Years';
    if (/\b(hour|hours)\b/.test(lower)) return 'Hours';
    return null;
  };

  const durUnit = timeUnitMatch(rawDur);
  const typeUnit = timeUnitMatch(rawType);

  if (durUnit && durUnit !== 'Days') {
    unit = durUnit;
  } else if (typeUnit && typeUnit !== 'Days') {
    unit = typeUnit;
  } else {
    unit = durUnit || typeUnit;
  }

  if (!unit) {
    if (rawType && !/^\d+$/.test(rawType) && !frequencyRegex.test(rawType)) {
      unit = rawType;
    } else if (rawDur) {
      let cleaned = rawDur.replace(/\b\d+\b/g, '').replace(frequencyRegex, '').trim();
      cleaned = cleaned.replace(/\b(\w+)\b(?:\s+\1\b)+/gi, '$1').trim();
      if (cleaned && !/^\d+$/.test(cleaned)) unit = cleaned;
    }
  }

  if (!unit || /^\d+$/.test(unit)) unit = 'Days';

  if (/^days?$/i.test(unit)) unit = num === 1 ? 'Day' : 'Days';
  else if (/^weeks?$/i.test(unit)) unit = num === 1 ? 'Week' : 'Weeks';
  else if (/^months?$/i.test(unit)) unit = num === 1 ? 'Month' : 'Months';
  else if (/^years?$/i.test(unit)) unit = num === 1 ? 'Year' : 'Years';
  else if (/^hours?$/i.test(unit)) unit = num === 1 ? 'Hour' : 'Hours';

  if (num !== null) {
    return `${num} ${unit}`;
  }

  if (rawDur) {
    let cleaned = rawDur.replace(/\b(\w+)\b(?:\s+\1\b)+/gi, '$1');
    cleaned = cleaned.replace(/(.+?)\s+\1/gi, '$1').trim();
    if (/^\d+$/.test(cleaned)) {
      return `${cleaned} Days`;
    }
    return cleaned || '-';
  }

  return '-';
};

export { normalize, formatUhidForDisplay, truncateComposition };