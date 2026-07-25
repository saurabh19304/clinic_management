export const addEmrTrainingData = async (section, value) => {
  const token = localStorage.getItem('authToken') || localStorage.getItem('jwt_token');
  if (!token) {
    throw new Error('Authentication token not found');
  }

  const baseUrl = process.env.REACT_APP_API_URL || 'https://staging-api.welldonehealth.in';
  const url = `${baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl}/apiV1/emr-training-data/add/`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ section, value })
  });

  if (!response.ok) {
    let errorData = {};
    try {
      errorData = await response.json();
    } catch (e) {
      errorData = { error: `HTTP error! status: ${response.status}` };
    }
    
    throw {
      status: response.status,
      error: errorData.error || errorData.detail || errorData.message || 'Couldn\'t save, please try again.',
      data: errorData
    };
  }

  return response.json();
};
