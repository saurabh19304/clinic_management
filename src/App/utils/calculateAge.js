import timeProvider, { now } from "./timeProvider";

export default function calculateAge(dob) {
  console.log({ dob });
  const birthDate = new Date(dob);
  const today = now().toDate();

  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();
  let days = today.getDate() - birthDate.getDate();

  // Adjust months and years if the current month/day is before the birth month/day
  if (days < 0) {
    months--;
    const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0); // Last day of the previous month
    days += lastMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  console.log("dob", `${years} years ${months} months and ${days} days`);
  return `${years} years ${months} months and ${days} days`;
}
