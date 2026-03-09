// frontend/services/api.js
import axios from 'axios';
import { API_BASE_URL, API_TIMEOUT } from '../config';

const api = axios.create({ baseURL: API_BASE_URL, timeout: API_TIMEOUT });

// unwrap { success, data, token } — keep token accessible on response
api.interceptors.response.use(
  (res) => {
    // pass full response.data so AuthContext can access .token
    return res.data;
  },
  (err) => {
    const msg = err.response?.data?.error || err.message || 'Network error';
    return Promise.reject(new Error(msg));
  }
);

// ── Auth ─────────────────────────────────────────────────────
export const getProfile     = ()      => api.get('/api/auth/profile');
export const updateProfile  = (d)     => api.put('/api/auth/profile', d);
export const changePassword = (d)     => api.post('/api/auth/change-password', d);

// ── Farms ────────────────────────────────────────────────────
export const getAllFarms    = ()      => api.get('/api/farms');
export const createFarm    = (d)     => api.post('/api/farms', d);
export const updateFarm    = (id,d)  => api.put(`/api/farms/${id}`, d);
export const deleteFarm    = (id)    => api.delete(`/api/farms/${id}`);
export const getPlotsByFarm= (id)    => api.get(`/api/farms/${id}/plots`);

// ── Plots ────────────────────────────────────────────────────
export const createPlot      = (d)   => api.post('/api/plots', d);
export const deletePlot      = (id)  => api.delete(`/api/plots/${id}`);
export const getActivePlotCrops = (plotId) => api.get(`/api/plots/${plotId}/crops/active`);

// ── Crops ────────────────────────────────────────────────────
export const getAllCrops      = ()   => api.get('/api/crops');

// ── Plot Crops ───────────────────────────────────────────────
export const createPlotCrop  = (d)  => api.post('/api/plot-crops', d);
export const getAppLogsByPlotCrop = (id) => api.get(`/api/plot-crops/${id}/application-logs`);

// ── Targets ──────────────────────────────────────────────────
export const getAllTargets    = ()   => api.get('/api/targets');
export const getProductsForTarget = (id) => api.get(`/api/targets/${id}/products`);

// ── Products ─────────────────────────────────────────────────
export const getAllProducts   = ()   => api.get('/api/products');
export const getProductsByIngredient = (ingredient, targetId) =>
  api.get('/api/products/by-ingredient', { params: { ingredient, targetId } });

// ── MOA ──────────────────────────────────────────────────────
export const getAllMoAGroups     = ()    => api.get('/api/moa/groups');
export const getMoAForTarget     = (id) => api.get(`/api/moa/groups/for-target/${id}`);
export const getMoAUsageHistory  = (pcId, tId, limit=3) =>
  api.get('/api/moa/usage-history', { params: { plotCropId: pcId, targetId: tId, limit } });
export const getIngredientsByMoA = (moaCode, targetId) =>
  api.get('/api/moa/ingredients', { params: { moaCode, targetId } });

// ── Applications ─────────────────────────────────────────────
export const createAppLog  = (d) => api.post('/api/applications/logs', d);
export const createAppItem = (d) => api.post('/api/applications/items', d);

// ── Search ───────────────────────────────────────────────────
export const searchAll = (q, type='all') =>
  api.get('/api/search', { params: { q, type } });

// ── Admin ────────────────────────────────────────────────────
export const adminDashboard   = ()       => api.get('/api/admin/dashboard');
export const adminGetUsers    = (params) => api.get('/api/admin/users', { params });
export const adminGetUser     = (id)     => api.get(`/api/admin/users/${id}`);
export const adminGetLogs     = (params) => api.get('/api/admin/logs', { params });
export const adminToggle      = (id)     => api.patch(`/api/admin/users/${id}/toggle-active`);
export const adminSetRole     = (id, role) => api.patch(`/api/admin/users/${id}/role`, { role });

export default api;
