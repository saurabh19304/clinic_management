// import timeProvider, { now } from "./timeProvider";

// export default function calculateAge(dob) {
//   const birthDate = new Date(dob);
//   const today = now().toDate();
  
//   let years = today.getFullYear() - birthDate.getFullYear();
//   let months = today.getMonth() - birthDate.getMonth();
//   let days = today.getDate() - birthDate.getDate();
  

//   if (days < 0) {

//     const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);

//   }
//   if (months < 0) {


//   }
  

//   if (years >= 1) {
//     return `${years} YEARS`;
//   } else if (months >= 1) {
//     return `${months} MONTHS`;
//   } else {
//     return `${days} DAYS`;
import timeProvider, { now } from "./timeProvider";

export default function calculateAge(dob) {
  const birthDate = new Date(dob);
  
  // Validate date
  if (isNaN(birthDate.getTime())) {
    return "Invalid date";
  }
  
  const today = now().toDate();
  
  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();
  let days = 0;
  

  if (months < 0 || (months === 0 && today.getDate() < birthDate.getDate())) {
    years--;
    months += 12;
  }
  

  if (today.getDate() < birthDate.getDate()) {
    months--;
    // Calculate days in previous month
    const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days = lastMonth.getDate() - birthDate.getDate() + today.getDate();
    if (months < 0) {
      years--;
      months += 12;
    }
  } else {
    days = today.getDate() - birthDate.getDate();
  }
  
  const parts = [];
  if (years > 0) parts.push(`${years} year${years > 1 ? 's' : ''}`);
  if (months > 0) parts.push(`${months} month${months > 1 ? 's' : ''}`);
  if (days > 0) parts.push(`${days} day${days > 1 ? 's' : ''}`);
  
  return parts.length > 0 ? parts.join(', ') : "0 days";
}