import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export const uploadResume = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await axios.post(`${API_URL}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const sendChat = async (question: string, jobDescription: string) => {
  const response = await axios.post(`${API_URL}/chat`, {
    question,
    job_description: jobDescription,
  });
  return response.data;
};

export const fetchJobs = async (category: string = '', page: number = 1) => {
  const params = new URLSearchParams({ page: page.toString() });
  if (category) {
    params.append('category', category);
  }
  const response = await axios.get(`${API_URL}/jobs?${params.toString()}`);
  return response.data;
};
