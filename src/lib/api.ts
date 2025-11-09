import axios from 'axios';

// API Configuration
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// API Client
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});

// Types
export interface MatchResult {
  filename: string;
  similarity: number;
}

export interface MatchResponse {
  matches?: MatchResult[];
  error?: string;
}

// API Functions
export const matchFace = async (file: File): Promise<MatchResponse> => {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await apiClient.post<MatchResponse>('/match', formData);
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    throw new Error('Failed to connect to the facial recognition server');
  }
};
