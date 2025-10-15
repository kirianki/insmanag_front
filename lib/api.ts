// lib/api.ts
import axios from 'axios';
import { MyTokenObtainPair } from '@/types/api';

// =============================
// ✅ Token Utilities
// =============================

// Safe token getter (works on both server and client)
const getToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('authToken');
  }
  return null;
};

// Safe token setter
const setTokens = (authToken: string, refreshToken?: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('authToken', authToken);
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken);
    }
  }
};

// Token clearer
const clearTokens = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
  }
};

// =============================
// 🔁 Token Refresh Function
// =============================
const refreshToken = async () => {
  if (typeof window === 'undefined') {
    throw new Error('Token refresh not available on server');
  }

  try {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await axios.post(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/accounts/auth/token/refresh/`,
      { refresh: refreshToken }
    );

    const newToken = response.data.access;
    localStorage.setItem('authToken', newToken);
    return newToken;
  } catch (error) {
    console.error('Token refresh failed:', error);
    clearTokens();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    throw error;
  }
};

// =============================
// 🌐 Axios Instance
// =============================
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// =============================
// 🚀 Request Interceptor
// =============================
api.interceptors.request.use(
  (config) => {
    const token = getToken();

    // Client-side logs only
    if (typeof window !== 'undefined') {
      console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`, {
        hasToken: !!token,
        url: config.url
      });
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else if (typeof window !== 'undefined') {
      console.warn('No authentication token available for request:', config.url);
    }

    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// =============================
// ⚙️ Response Interceptor
// =============================
api.interceptors.response.use(
  (response) => {
    if (typeof window !== 'undefined') {
      console.log(`API Response: ${response.status} ${response.config.url}`);
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // =============================
    // 🧠 Handle Network / CORS errors
    // =============================
    if (typeof window !== 'undefined' && !error.response) {
      console.error('Network or CORS Error:', {
        message: error.message || 'Unknown network error',
        url: originalRequest?.url || 'Unknown URL',
      });
      alert('Network error — please check your connection or server availability.');
      return Promise.reject(new Error('Network error — please check your connection.'));
    }

    // =============================
    // 🧾 Improved Safe Logging
    // =============================
    if (typeof window !== 'undefined') {
      const safeError = {
        url: originalRequest?.url || 'Unknown URL',
        method: originalRequest?.method || 'Unknown Method',
        status: error.response?.status || 'No response status',
        data: error.response?.data || error.message || 'No response data',
        isNetworkError: !error.response,
        message: error.message || 'Unknown error',
      };

      console.error('API Error:', safeError);
    }

    // =============================
    // 🔐 Handle 401 Unauthorized
    // =============================
    if (error.response?.status === 401 && !originalRequest._retry && typeof window !== 'undefined') {
      console.log('Attempting token refresh for 401 error...');
      originalRequest._retry = true;

      try {
        const newToken = await refreshToken();
        if (newToken) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        console.error('Token refresh failed, redirecting to login:', refreshError);
        clearTokens();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }

    // =============================
    // 🚫 Handle 405 Method Not Allowed
    // =============================
    if (error.response?.status === 405 && typeof window !== 'undefined') {
      console.error('Method Not Allowed - Check API endpoint:', originalRequest?.url);
    }

    return Promise.reject(error);
  }
);

// =============================
// 🧩 Auth API Functions
// =============================
export const loginUser = (credentials: MyTokenObtainPair) => {
  return api.post('/accounts/auth/token/', credentials);
};

export const refreshAuthToken = (refresh: string) => {
  return api.post('/accounts/auth/token/refresh/', { refresh });
};

export const getCurrentUser = () => {
  return api.get('/accounts/users/me/');
};

// Export token helpers
export { setTokens, clearTokens, getToken };
