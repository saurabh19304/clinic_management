import timeProvider, { now } from "./timeProvider";

export default function calculateAge(dob) {
  const birthDate = new Date(dob);
  const today = now().toDate();
  
  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();
  let days = today.getDate() - birthDate.getDate();
  
  // Adjust months and years if the current month/day is before the birth month/day
  if (days < 0) {
    months--;
    const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += lastMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  
  // Return appropriate unit based on age
  if (years >= 1) {
    return `${years} YEARS`;
  } else if (months >= 1) {
    return `${months} MONTHS`;
  } else {
    return `${days} DAYS`;
  }
}