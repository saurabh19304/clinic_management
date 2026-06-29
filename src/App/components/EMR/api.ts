import axios from 'axios';

export interface EMRSuggestionsRequest {
  appointment_id?: number;
  limit?: number;
  [key: string]: any;
}

export interface EMRSuggestionItem {
  id: string | number;
  label: string;
  sublabel?: string;
  category?: string;
  source?: string;
  confidence?: number;
  metadata?: any;
}

export interface EMRSuggestionsResponse {
  success: boolean;
  section: string;
  doctor_id: number;
  appointment_id?: number;
  suggestions: EMRSuggestionItem[];
  total: number;
  context_used?: any;
  cached?: boolean;
}

export const fetchEMRMLSuggestions = async (
  section: string,
  doctorId: number | string,
  data: EMRSuggestionsRequest = {}
): Promise<EMRSuggestionsResponse> => {
  try {
    const response = await axios.post<EMRSuggestionsResponse>(
      `/apiV1/emr-suggestions/${section}/${doctorId}/`,
      data
    );
    return response.data;
  } catch (error) {
    console.error(`Error fetching ML suggestions for ${section}:`, error);
    throw error;
  }
};
