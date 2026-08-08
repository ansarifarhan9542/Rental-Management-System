import api from './api';

// ─── Catalog ────────────────────────────────────────────────────────────────
export const getCatalog = (params) => api.get('/catalog/products', { params });
export const getProduct = (id)     => api.get(`/catalog/products/${id}`);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const login           = (data) => api.post('/auth/login', data);
export const register        = (data) => api.post('/auth/register', data);
export const forgotPassword  = (data) => api.post('/auth/forgot-password', data);
export const resetPassword   = (data) => api.post('/auth/reset-password', data);
export const getMe           = ()     => api.get('/auth/me');
export const updateProfile   = (data) => api.put('/auth/me', data);
export const changePassword  = (data) => api.put('/auth/me/password', data);

// ─── Addresses ───────────────────────────────────────────────────────────────
export const listAddresses   = ()     => api.get('/auth/me/addresses');
export const addAddress      = (data) => api.post('/auth/me/addresses', data);
export const deleteAddress   = (id)   => api.delete(`/auth/me/addresses/${id}`);

// ─── Payment Methods ─────────────────────────────────────────────────────────
export const listPaymentMethods  = ()     => api.get('/auth/me/payment-methods');
export const addPaymentMethod    = (data) => api.post('/auth/me/payment-methods', data);
export const deletePaymentMethod = (id)   => api.delete(`/auth/me/payment-methods/${id}`);

// ─── Orders ──────────────────────────────────────────────────────────────────
export const quoteCart      = (data) => api.post('/orders/quote', data);
export const checkout       = (data) => api.post('/orders/checkout', data);
export const myOrders       = (params) => api.get('/orders/my', { params });
export const getOrder       = (id)   => api.get(`/orders/${id}`);
export const downloadInvoice = (invoiceId) => api.get(`/orders/invoices/${invoiceId}/download`, { responseType: 'blob' });

// ─── Admin — Orders ──────────────────────────────────────────────────────────
export const listAllOrders  = (params) => api.get('/orders', { params });

// ─── Admin — Operations / Dashboard ─────────────────────────────────────────
export const getDashboard       = (params) => api.get('/operations/dashboard', { params });
export const runOverdueScan     = ()       => api.post('/operations/overdue-scan');
export const getPickupSchedule  = (params) => api.get('/operations/pickups', { params });
export const confirmPickup      = (orderId, data) => api.post(`/operations/pickups/${orderId}/confirm`, data);
export const getReturnSchedule  = (params) => api.get('/operations/returns', { params });
export const confirmReturn      = (orderId, data) => api.post(`/operations/returns/${orderId}/confirm`, data);
export const getLateFeeSummary  = ()       => api.get('/operations/late-fees');

// ─── Admin — Quotations ──────────────────────────────────────────────────────
export const listQuotations        = (params) => api.get('/orders/quotations', { params });
export const getQuotation          = (id)     => api.get(`/orders/quotations/${id}`);
export const createQuotation       = (data)   => api.post('/orders/quotations', data);
export const updateQuotationStatus = (id, status) => api.patch(`/orders/quotations/${id}/status`, { status });
export const confirmQuotation      = (id, data)   => api.post(`/orders/quotations/${id}/confirm`, data);
export const downloadQuotationPdf  = (id)     => api.get(`/orders/quotations/${id}/pdf`, { responseType: 'blob' });

// ─── Admin — Catalog / Inventory ────────────────────────────────────────────
export const adminListProducts  = (params) => api.get('/admin/products', { params });
export const adminCreateProduct = (data)   => api.post('/admin/products', data);
export const adminUpdateProduct = (id, data) => api.put(`/admin/products/${id}`, data);
export const adminDeleteProduct = (id)     => api.delete(`/admin/products/${id}`);
export const listPricelists     = ()       => api.get('/catalog/pricelists');
export const listRentalPeriods  = ()       => api.get('/catalog/rental-periods');
