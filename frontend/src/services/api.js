import axios from 'axios';

const api = axios.create({
  baseURL: '', // Relative base path using Vite proxy
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Axios Request Interceptor to append Bearer token automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response error interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Extract server error messages cleanly
    const serverError = error.response?.data;
    const message = serverError?.message || error.message || 'Network request failed';
    const errors = serverError?.errors || [message];
    
    const parsedError = new Error(message);
    parsedError.status = error.response?.status || 500;
    parsedError.errors = errors;
    
    return Promise.reject(parsedError);
  }
);

export const apiService = {
  // 1. Dashboard API endpoints by role
  getAdminDashboard: async () => {
    const response = await api.get('/api/dashboard/admin');
    return response.data;
  },

  getManagerDashboard: async () => {
    const response = await api.get('/api/dashboard/manager');
    return response.data;
  },

  getEmployeeDashboard: async () => {
    const response = await api.get('/api/dashboard/employee');
    return response.data;
  },

  // 2. Employee CRUD API endpoints
  getEmployees: async (filters = {}) => {
    const response = await api.get('/api/employees', { params: filters });
    return response.data;
  },

  getEmployeeById: async (id) => {
    const response = await api.get(`/api/employees/${id}`);
    return response.data;
  },

  createEmployee: async (formData) => {
    const response = await api.post('/api/employees', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  updateEmployee: async (id, formData) => {
    const response = await api.put(`/api/employees/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  deleteEmployee: async (id) => {
    const response = await api.delete(`/api/employees/${id}`);
    return response.data;
  },

  // 3. Department CRUD API endpoints
  getDepartments: async () => {
    const response = await api.get('/api/departments');
    return response.data;
  },

  getDepartmentById: async (id) => {
    const response = await api.get(`/api/departments/${id}`);
    return response.data;
  },

  createDepartment: async (data) => {
    const response = await api.post('/api/departments', data);
    return response.data;
  },

  updateDepartment: async (id, data) => {
    const response = await api.put(`/api/departments/${id}`, data);
    return response.data;
  },

  deleteDepartment: async (id) => {
    const response = await api.delete(`/api/departments/${id}`);
    return response.data;
  }
};

export default api;
