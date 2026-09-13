export const calculateBMI = (weight, height, heightUnit) => {
    if (!weight || !height || weight <= 0 || height <= 0) {
      return null;
    }

    let heightInMeters;
    
    // Convert height to meters based on unit
    switch (heightUnit) {
      case 'feet':
      case 'ft':
        heightInMeters = height * 0.3048; // 1 foot = 0.3048 meters
        break;
      case 'inch':
      case 'in':
        heightInMeters = height * 0.0254; // 1 inch = 0.0254 meters
        break;
      case 'cm':
        heightInMeters = height / 100; // 1 cm = 0.01 meters
        break;
      case 'm':
        heightInMeters = height;
        break;
      default:
        heightInMeters = height / 100; // default to cm
    }

    const bmiValue = weight / (heightInMeters * heightInMeters);
    return Math.round(bmiValue * 100) / 100; // Round to 2 decimal places
  };

export const getBMIClassification = (bmiValue) => {
    if (!bmiValue) return '';
    if (bmiValue < 18.5) return 'Underweight';
    if (bmiValue < 25) return 'Normal weight';
    if (bmiValue < 30) return 'Overweight';
    return 'Obese';
  };