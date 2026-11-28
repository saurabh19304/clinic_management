import axios from 'axios';

// The /apiV1/emr-training-data/add/ endpoint is not implemented on the current backend
let isEmrTrainingDataSupported = process.env.REACT_APP_ENABLE_EMR_TRAINING === 'true';

export const addEmrTrainingData = async (section, value) => {
  if (!isEmrTrainingDataSupported) return null;
  if (!value || typeof value !== 'string' || !value.trim()) return null;
  const token = localStorage.getItem('jwt_token') || localStorage.getItem('authToken');

  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Canonical section mapping
  const sectionMap = {
    allergies: 'allergic_information',
    allergy: 'allergic_information',
    medicalProblems: 'medical_problems',
    medical_problem: 'medical_problems',
    familyHistory: 'family_history',
    riskFactor: 'risk_factors',
    risk_factor: 'risk_factors',
    lifestyle: 'lifestyle',
    surgicalHistory: 'surgical_history',
    procedures: 'procedure',
    other: 'other_medical_history',
    other_history: 'other_medical_history',
  };

  const canonicalSection = sectionMap[section] || section;

  try {
    const response = await axios.post('/apiV1/emr-training-data/add/', {
      section: canonicalSection,
      value: value.trim()
    }, { headers });

    return response.data;
  } catch (error) {
    if (error?.response?.status === 404) {
      isEmrTrainingDataSupported = false;
    } else {
      console.warn('emr-training-data/add notice:', error?.response?.data || error?.message);
    }
    return null;
  }
};

