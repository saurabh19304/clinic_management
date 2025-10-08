// import timeProvider, { now } from "./timeProvider";

// export default function calculateAge(dob) {
//   const birthDate = new Date(dob);
//   const today = now().toDate();
  
//   let years = today.getFullYear() - birthDate.getFullYear();
//   let months = today.getMonth() - birthDate.getMonth();
//   let days = today.getDate() - birthDate.getDate();
  
//   // Adjust months and years if the current month/day is before the birth month/day
//   if (days < 0) {
//     months--;
//     const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
//     days += lastMonth.getDate();
//   }
//   if (months < 0) {
//     years--;
//     months += 12;
//   }
  
//   // Return appropriate unit based on age
//   if (years >= 1) {
//     return `${years} YEARS`;
//   } else if (months >= 1) {
//     return `${months} MONTHS`;
//   } else {
//     return `${days} DAYS`;
//   }
// }


import timeProvider, { now } from "./timeProvider";

export default function calculateAge(dob) {
  const birthDate = new Date(dob);
  const today = now().toDate();
  
  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();
  
  // Adjust months if current month is before birth month
  if (months < 0 || (months === 0 && today.getDate() < birthDate.getDate())) {
    years--;
    months += 12;
  }
  
  // Adjust for day difference
  if (today.getDate() < birthDate.getDate()) {
    months--;
    if (months < 0) {
      years--;
      months += 12;
    }
  }
  
  // Format the age exactly like in EditPatientModal
  const parts = [];
  if (years > 0) parts.push(`${years} year${years > 1 ? 's' : ''}`);
  if (months > 0) parts.push(`${months} month${months > 1 ? 's' : ''}`);
  
  return parts.length > 0 ? parts.join(', ') : "0 months";
}