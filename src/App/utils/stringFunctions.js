const normalize = (str) => str.trim().replace(/\s+/g, ' ').toLowerCase();

const formatUhidForDisplay = (val) => {
  if (!val) return val;
  const strVal = String(val);
  if (strVal.includes("-")) return strVal;
  const digits = strVal.replace(/\D/g, "");
  if (digits.length === 10) {
    return `${digits.slice(0, 4)}-${digits.slice(4, 7)}-${digits.slice(7, 10)}`;
  }
  return strVal;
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

export { normalize, formatUhidForDisplay };