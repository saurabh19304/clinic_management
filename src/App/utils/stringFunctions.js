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

export { normalize, formatUhidForDisplay };