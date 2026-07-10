const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const handleResponse = async (response) => {
  if (!response.ok) {
    let errorMsg = `API Error: ${response.status} ${response.statusText}`;
    try {
      const errData = await response.json();
      if (errData && (errData.message || errData.error)) {
        errorMsg = errData.message || errData.error;
      }
    } catch {
      // Ignore JSON parse error, fallback to default status text
    }
    throw new Error(errorMsg);
  }
  const text = await response.text();
  return text ? JSON.parse(text) : {};
};

export const apiClient = {
  get: async (endpoint) => {
    try {
      const token = localStorage.getItem('token');
      console.log(`[apiClient] GET ${endpoint} | Token in localStorage:`, token);
      const headers = {
        'Content-Type': 'application/json',
      };
      if (token && token !== 'null' && token !== 'undefined') {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'GET',
        headers
      });
      return await handleResponse(response);
    } catch (error) {
      console.warn(`Fetch failed for ${endpoint}. Falling back to mock data / localStorage.`, error);
      throw error;
    }
  },

  post: async (endpoint, data) => {
    try {
      const token = localStorage.getItem('token');
      console.log(`[apiClient] POST ${endpoint} | Token in localStorage:`, token);
      const headers = {
        'Content-Type': 'application/json',
      };
      if (token && token !== 'null' && token !== 'undefined') {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data)
      });
      return await handleResponse(response);
    } catch (error) {
      console.warn(`Post failed for ${endpoint}. Falling back to mock data / localStorage.`, error);
      throw error;
    }
  },

  put: async (endpoint, data) => {
    try {
      const token = localStorage.getItem('token');
      console.log(`[apiClient] PUT ${endpoint} | Token in localStorage:`, token);
      const headers = {
        'Content-Type': 'application/json',
      };
      if (token && token !== 'null' && token !== 'undefined') {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(data)
      });
      return await handleResponse(response);
    } catch (error) {
      console.warn(`Put failed for ${endpoint}. Falling back to mock data / localStorage.`, error);
      throw error;
    }
  },

  patch: async (endpoint, data) => {
    try {
      const token = localStorage.getItem('token');
      console.log(`[apiClient] PATCH ${endpoint} | Token in localStorage:`, token);
      const headers = {
        'Content-Type': 'application/json',
      };
      if (token && token !== 'null' && token !== 'undefined') {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(data)
      });
      return await handleResponse(response);
    } catch (error) {
      console.warn(`Patch failed for ${endpoint}. Falling back to mock data / localStorage.`, error);
      throw error;
    }
  },

  delete: async (endpoint) => {
    try {
      const token = localStorage.getItem('token');
      console.log(`[apiClient] DELETE ${endpoint} | Token in localStorage:`, token);
      const headers = {
        'Content-Type': 'application/json',
      };
      if (token && token !== 'null' && token !== 'undefined') {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'DELETE',
        headers
      });
      return await handleResponse(response);
    } catch (error) {
      console.warn(`Delete failed for ${endpoint}. Falling back to mock data / localStorage.`, error);
      throw error;
    }
  }
};
