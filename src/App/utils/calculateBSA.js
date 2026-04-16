/**
 * Calculate Body Surface Area (BSA) using Mosteller formula
 * BSA (m²) = √([Height(cm) × Weight(kg)] / 3600)
 */
export const calculateBSA = (weight, height, heightUnit = 'cm') => {
  if (!weight || !height || weight <= 0 || height <= 0) {
    return null;
  }

  let heightInCm;

  // Convert height to cm based on unit
  switch (heightUnit) {
    case 'feet':
    case 'ft':
      heightInCm = height * 30.48; // 1 foot = 30.48 cm
      break;
    case 'm':
      heightInCm = height * 100; // 1 m = 100 cm
      break;
    case 'cm':
    default:
      heightInCm = height;
      break;
  }

  // Mosteller formula
  const bsaValue = Math.sqrt((heightInCm * weight) / 3600);
  return Math.round(bsaValue * 100) / 100; // Round to 2 decimal places
};

/**
 * Alternative Du Bois formula for BSA
 * BSA (m²) = 0.007184 × Weight(kg)^0.425 × Height(cm)^0.725
 */
export const calculateBSADuBois = (weight, height, heightUnit = 'cm') => {
  if (!weight || !height || weight <= 0 || height <= 0) {
    return null;
  }

  let heightInCm;

  switch (heightUnit) {
    case 'feet':
    case 'ft':
      heightInCm = height * 30.48;
      break;
    case 'm':
      heightInCm = height * 100;
      break;
    case 'cm':
    default:
      heightInCm = height;
      break;
  }

  const bsaValue = 0.007184 * Math.pow(weight, 0.425) * Math.pow(heightInCm, 0.725);
  return Math.round(bsaValue * 100) / 100;
};
