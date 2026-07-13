import axios from 'axios';

const api = axios.create({
  baseURL: '', // Relative base path using Vite proxy config
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const apiService = {
  // 1. Fetch dashboard statistics
  getDashboardStats: async () => {
    const response = await api.get('/api/employees/dashboard');
    return response.data;
  },

  // 2. Fetch employee records with query parameters
  getEmployees: async (filters = {}) => {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.department && filters.department !== 'All') params.department = filters.department;
    if (filters.status && filters.status !== 'All') params.status = filters.status;
    if (filters.page) params.page = filters.page;
    if (filters.limit) params.limit = filters.limit;
    if (filters.sortBy) params.sortBy = filters.sortBy;
    if (filters.sortOrder) params.sortOrder = filters.sortOrder;

    const response = await api.get('/api/employees', { params });
    return response.data;
  },

  // 3. Get single employee details
  getEmployeeById: async (id) => {
    const response = await api.get(`/api/employees/${id}`);
    return response.data;
  },

  // 4. Create new employee (multipart for image upload)
  createEmployee: async (formData) => {
    const response = await api.post('/api/employees', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // 5. Update existing employee (multipart for image upload)
  updateEmployee: async (id, formData) => {
    const response = await api.put(`/api/employees/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // 6. Delete employee
  deleteEmployee: async (id) => {
    const response = await api.delete(`/api/employees/${id}`);
    return response.data;
  }
};

export default api;
