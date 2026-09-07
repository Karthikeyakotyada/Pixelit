/**
 * Pixelit Unified API Client
 * Connects Frontend seamlessly to Node/Express Backend (/api/v1)
 */

function getApiBase() {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl) {
    const match = envUrl.match(/(https?:\/\/[^\s]+)/);
    if (match) {
      let clean = match[1].replace(/\/+$/, '');
      if (!clean.endsWith('/api/v1')) {
        clean = clean.replace(/\/api\/v1.*$/, '') + '/api/v1';
      }
      return clean;
    }
  }
  return import.meta.env.DEV ? '/api/v1' : 'https://pixelit-ftai.onrender.com/api/v1';
}

const API_BASE = getApiBase();

async function request(endpoint, options = {}) {
  const cleanEndpoint = endpoint.replace(/^\/+/, '');
  const url = API_BASE.endsWith('/') 
    ? `${API_BASE}${cleanEndpoint}` 
    : `${API_BASE}/${cleanEndpoint}`;
  
  const headers = options.headers || {};
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  
  const token = localStorage.getItem('pixelit_admin_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
    credentials: 'include', // Includes HTTP-only cookies for admin session
  };

  try {
    const response = await fetch(url, config);
    const contentType = response.headers.get('content-type');
    
    let data;
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = { success: response.ok, message: await response.text() };
    }

    if (!response.ok) {
      if (response.status === 401) {
        sessionStorage.removeItem('pixelit_admin_auth');
        localStorage.removeItem('pixelit_admin_token');
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('pixelit_auth_failed'));
        }
      }
      const error = new Error(data.error || data.message || 'API request failed');
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    if (err.status) throw err;
    console.warn(`[API Client Network Notice] Request to ${url} failed:`, err.message);
    throw new Error(err.message || 'Server connection error. Please ensure backend is running.');
  }
}

export const api = {
  get: (endpoint) => request(endpoint, { method: 'GET' }),
  post: (endpoint, body) => request(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  postForm: (endpoint, formData) => request(endpoint, { method: 'POST', body: formData }),
  patch: (endpoint, body) => request(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
};

export default api;
