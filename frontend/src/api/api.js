import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Plant APIs
export const getPlants = (status) => {
  const params = status ? { status } : {};
  return api.get('/plants', { params });
};

export const getPlant = (id) => api.get(`/plants/${id}`);

export const searchCrops = (query) => api.get('/plants/search/openfarm', { params: { q: query } });

export const getCropDetails = (slug) => api.get(`/plants/openfarm/${slug}`);

export const createPlant = (plantData) => api.post('/plants', plantData);

export const updatePlant = (id, plantData) => api.put(`/plants/${id}`, plantData);

export const deletePlant = (id) => api.delete(`/plants/${id}`);

// Settings APIs
export const getSettings = () => api.get('/settings');

export const updateSettings = (webhookUrl) => api.put('/settings', { webhook_url: webhookUrl });

// Task Log APIs
export const getTaskLogs = () => api.get('/task-logs');

export const getTaskLogsByPlant = (plantId) => api.get(`/task-logs/plant/${plantId}`);

export const createTaskLog = (taskData) => api.post('/task-logs', taskData);

export default api;
