const API_BASE_URL = '/api/employees';

// Helper for making requests
const makeRequest = async (url, options = {}) => {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });

    const data = await response.json();

    if (!response.ok) {
      // Return structured validation or conflict messages if available
      const errorMessage = data.message || `API error (Status: ${response.status})`;
      const error = new Error(errorMessage);
      error.status = response.status;
      error.errors = data.errors || [];
      throw error;
    }

    return data;
  } catch (error) {
    console.error(`Request to ${url} failed:`, error);
    throw error;
  }
};

export const apiService = {
  // Fetch dashboard stats
  getStats: () => {
    return makeRequest(`${API_BASE_URL}/stats`);
  },

  // Fetch employees list with query parameters
  getEmployees: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.department) params.append('department', filters.department);
    if (filters.status) params.append('status', filters.status);

    const queryString = params.toString();
    const url = queryString ? `${API_BASE_URL}?${queryString}` : API_BASE_URL;
    return makeRequest(url);
  },

  // Get employee by ID
  getEmployeeById: (id) => {
    return makeRequest(`${API_BASE_URL}/${id}`);
  },

  // Create new employee
  createEmployee: (employeeData) => {
    return makeRequest(API_BASE_URL, {
      method: 'POST',
      body: JSON.stringify(employeeData)
    });
  },

  // Update existing employee
  updateEmployee: (id, employeeData) => {
    return makeRequest(`${API_BASE_URL}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(employeeData)
    });
  },

  // Delete employee
  deleteEmployee: (id) => {
    return makeRequest(`${API_BASE_URL}/${id}`, {
      method: 'DELETE'
    });
  }
};
