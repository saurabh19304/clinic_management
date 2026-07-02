import timeProvider, { now } from "./timeProvider";
import dayjs from "dayjs";

export default function calculateAge(dob) {
  if (dob === null || dob === undefined) return "N/A";
  
  let str = String(dob).trim();
  if (!str || str.toLowerCase() === "null" || str.toLowerCase() === "undefined" || str.toLowerCase() === "n/a") {
    return "N/A";
  }

  // 1. If it already looks like a formatted age, e.g. "22 yrs", "17 days", "3 months"
  if (/^\d+\s*(yr|year|month|day|week)s?$/i.test(str)) {
    return str;
  }

  // 2. If it is a number or a simple numeric string
  const num = Number(str);
  if (!isNaN(num)) {
    // If it's a small number, treat it as age in years
    if (num >= 0 && num < 150) {
      const roundedNum = Math.floor(num);
      return `${roundedNum} yr${roundedNum !== 1 ? 's' : ''}`;
    }
    // If it's a 4-digit number, treat it as birth year
    if (num >= 1900 && num <= now().year() + 1) {
      str = `${num}-01-01`;
    }
    // Otherwise it could be a timestamp in milliseconds or seconds
    // If it is seconds (10 digits), convert to ms
    else if (str.length === 10) {
      str = String(num * 1000);
    }
  }

  // 3. Normalize common date formats like DD-MM-YYYY or DD/MM/YYYY
  const dmyMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmyMatch) {
    const [_, d, m, y] = dmyMatch;
    str = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  // 4. Try parsing with dayjs
  let birthDate;
  if (!isNaN(num)) {
    if (str.includes('-')) {
      birthDate = dayjs(str);
    } else {
      birthDate = dayjs(Number(str));
    }
  } else {
    birthDate = dayjs(str);
  }

  // Fallback to native Date if dayjs didn't parse correctly
  if (!birthDate.isValid()) {
    const nativeDate = new Date(str);
    if (!isNaN(nativeDate.getTime())) {
      birthDate = dayjs(nativeDate);
    }
  }

  if (!birthDate.isValid()) {
    return "Invalid date";
  }

  const today = now();
  
  if (birthDate.isAfter(today, 'day')) {
    return "Invalid date";
  }

  const years = today.diff(birthDate, 'year');
  if (years > 150) {
    return "Invalid date";
  }
  
  if (years > 0) {
    return `${years} yr${years > 1 ? 's' : ''}`;
  }

  const months = today.diff(birthDate, 'month');
  if (months > 0) {
    return `${months} month${months > 1 ? 's' : ''}`;
  }

  const days = today.diff(birthDate, 'day');
  if (days > 0) {
    return `${days} day${days !== 1 ? 's' : ''}`;
  }

  return "0 days";
}