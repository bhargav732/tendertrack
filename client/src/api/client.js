import axios from 'axios';

// All requests go to /api (Vite proxies it to Express in development; Express serves both in production)
const api = axios.create({
  baseURL: 'https://tendertrack-vtf8.onrender.com/api',
  withCredentials: true
});

// Turn any API error into a readable message for toasts and form errors
export function errorMessage(err) {
  return err?.response?.data?.message || err?.message || 'Something went wrong';
}

// SWR fetcher: useSWR('/tenders?page=1', fetcher)
export const fetcher = (url) => api.get(url).then((res) => res.data);

// Builds "?a=1&b=2" skipping empty values
export function toQuery(params) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') q.set(key, value);
  });
  const s = q.toString();
  return s ? `?${s}` : '';
}

export const fileUrl = (docId, download = false) => `/api/documents/${docId}/file${download ? '?download=1' : ''}`;

export default api;
