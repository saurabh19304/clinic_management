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
    const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days = lastMonth.getDate() - birthDate.getDate() + today.getDate();
    if (months < 0) {
      years--;
      months += 12;
    }
  } else {
    days = today.getDate() - birthDate.getDate();
  }

  // Return only the primary / most significant unit
  if (years > 0) return `${years} yr${years > 1 ? 's' : ''}`;
  if (months > 0) return `${months} month${months > 1 ? 's' : ''}`;
  return `${days} day${days !== 1 ? 's' : ''}`;
}