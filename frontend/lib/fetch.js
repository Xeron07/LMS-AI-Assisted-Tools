import axios from 'axios';

// Simplified fetch utility using Axios
// Authentication removed - this is a demo system
export async function authenticatedFetch(url, options = {}) {
  return axios({
    url,
    method: options.method || 'GET',
    data: options.body,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    params: options.params,
  });
}
