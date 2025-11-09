import axios from 'axios';

// API Configuration
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Utility function to get full image URL
export const getImageUrl = (imageUrl?: string): string | null => {
  if (!imageUrl) return null;
  return `${API_BASE_URL}${imageUrl}`;
};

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
  imageUrl?: string;
}

export interface MatchResponse {
  matches?: MatchResult[];
  error?: string;
}

export interface DatabaseStats {
  embeddings: number;
  aligned_faces: number;
  raw_images: number;
  total_database: number;
}

export interface DatabaseFilesResponse {
  files: string[];
  total: number;
}

export interface HealthResponse {
  status: string;
  model: string;
  embedding_dim: number;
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

export const getStats = async (): Promise<DatabaseStats> => {
  const response = await apiClient.get<DatabaseStats>('/stats');
  return response.data;
};

export const getDatabaseFiles = async (limit: number = 50): Promise<DatabaseFilesResponse> => {
  const response = await apiClient.get<DatabaseFilesResponse>(`/database/files?limit=${limit}`);
  return response.data;
};

export const healthCheck = async (): Promise<HealthResponse> => {
  const response = await apiClient.get<HealthResponse>('/health');
  return response.data;
};

export interface TrainingResponse {
  status: string;
  output?: string;
  error?: string;
}

export const runPreprocessing = async (): Promise<TrainingResponse> => {
  const response = await apiClient.post<TrainingResponse>('/training/preprocess');
  return response.data;
};

export const runEmbedding = async (): Promise<TrainingResponse> => {
  const response = await apiClient.post<TrainingResponse>('/training/embed');
  return response.data;
};
