// Premier Polmarex ERP API Client
const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  try {
    const res = await fetch(url, { ...options, headers });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.error || `Request failed with status ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.warn(`[API] ${endpoint} error:`, err.message);
    throw err;
  }
}

export const api = {
  // System & Overview
  getHealth: () => request('/health'),
  getOverview: () => request('/overview'),
  getEntities: () => request('/entities'),

  // Products
  getProducts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/products${query ? `?${query}` : ''}`);
  },
  createProduct: (data) => request('/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id, data) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),

  // Orders
  getOrders: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/orders${query ? `?${query}` : ''}`);
  },
  createOrder: (data) => request('/orders', { method: 'POST', body: JSON.stringify(data) }),
  updateOrderStatus: (id, status) =>
    request(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  updateOrder: (id, data) => request(`/orders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Inventory
  getInventory: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/inventory${query ? `?${query}` : ''}`);
  },
  logInventoryMovement: (data) =>
    request('/inventory/movement', { method: 'POST', body: JSON.stringify(data) }),

  approveForecast: (id) =>
    request(`/forecasts/${encodeURIComponent(id)}/approve`, { method: 'POST' }),
  receivePurchaseOrder: (id) =>
    request(`/purchase-orders/${encodeURIComponent(id)}/receive`, { method: 'POST' }),

  // Receivables & Invoices
  getReceivables: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/receivables${query ? `?${query}` : ''}`);
  },
  recordPayment: (data) =>
    request('/receivables/payment', { method: 'POST', body: JSON.stringify(data) }),

  // Customers
  getCustomers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/customers${query ? `?${query}` : ''}`);
  },
  createCustomer: (data) => request('/customers', { method: 'POST', body: JSON.stringify(data) }),
  updateCustomer: (id, data) => request(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  generateCustomerFollowUp: (id) =>
    request(`/customers/${encodeURIComponent(id)}/follow-up-draft`, { method: 'POST' }),
  queueCustomerFollowUp: (id, draft) =>
    request(`/customers/${encodeURIComponent(id)}/follow-up-review`, { method: 'POST', body: JSON.stringify(draft) }),
  importCustomers: (customers) =>
    request('/customers/import', { method: 'POST', body: JSON.stringify({ customers }) }),

  // Wholesale Leads
  getLeads: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/leads${query ? `?${query}` : ''}`);
  },
  createLead: (data) => request('/leads', { method: 'POST', body: JSON.stringify(data) }),
  updateLeadStage: (id, status) =>
    request(`/leads/${id}/stage`, { method: 'PUT', body: JSON.stringify({ status }) }),

  // Sales Representatives
  getRepresentatives: () => request('/representatives'),

  // Tasks & Approvals
  getTasks: () => request('/tasks'),
  approveTask: (id, taskData = {}) =>
    request(`/tasks/${id}/approve`, { method: 'POST', body: JSON.stringify(taskData) }),
  rejectTask: (id) => request(`/tasks/${id}/reject`, { method: 'POST' }),

  // Automated AI Scheduler & Storefront Webhooks
  getSchedulerStatus: () => request('/scheduler/status'),
  runScheduledAgent: (agentKey = 'all') =>
    request('/scheduler/run', { method: 'POST', body: JSON.stringify({ agentKey }) }),
  triggerStorefrontWebhook: (data = {}) =>
    request('/webhooks/storefront', { method: 'POST', body: JSON.stringify(data) }),

  // Notifications
  getNotifications: () => request('/notifications'),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsRead: () => request('/notifications/mark-all-read', { method: 'PUT' }),

  // Integrations
  getIntegrations: () => request('/integrations'),
  syncIntegration: (id) => request(`/integrations/${id}/sync`, { method: 'POST' }),
  saveIntegrationCredentials: (id, data) =>
    request(`/integrations/${id}/credentials`, { method: 'PUT', body: JSON.stringify(data) }),

  // Users & Invites
  inviteUser: (data) => request('/users/invite', { method: 'POST', body: JSON.stringify(data) }),

  // CSV Export Download
  downloadExport: async (type) => {
    const response = await fetch(`/api/export/${encodeURIComponent(type)}`);
    if (!response.ok) throw new Error(`Export failed with status ${response.status}.`);
    const blob = await response.blob();
    if (!blob.type.startsWith('text/csv')) throw new Error('The server did not return a CSV file.');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${type}_export.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
};

