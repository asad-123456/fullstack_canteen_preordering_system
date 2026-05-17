
const API_BASE_URL = 'http://localhost:8000';

const handleResponse = async (response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Request failed');
  }
  return response.json();
};

export const api = {
  // --- AUTHENTICATION ---
  login: async (credentials) => {
    const response = await fetch(`${API_BASE_URL}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    return handleResponse(response);
  },

  register: async (data) => {
    const response = await fetch(`${API_BASE_URL}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  // --- MENU ---
  getMenu: async () => {
    const response = await fetch(`${API_BASE_URL}/api/menu`);
    return handleResponse(response);
  },

  // --- ORDERS ---
  placeOrder: async (orderData) => {
    const response = await fetch(`${API_BASE_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData),
    });
    return handleResponse(response);
  },

  getStudentOrders: async (studentId) => {
    const response = await fetch(`${API_BASE_URL}/api/orders/${studentId}`);
    return handleResponse(response);
  },

  getStudentStats: async (studentId) => {
    const response = await fetch(`${API_BASE_URL}/api/student/stats/${studentId}`);
    return handleResponse(response);
  },

  getTransactions: async (studentId) => {
    const response = await fetch(`${API_BASE_URL}/api/student/transactions/${studentId}`);
    return handleResponse(response);
  },

  // --- WALLET ---
  topupWallet: async (studentId, amount) => {
    const response = await fetch(`${API_BASE_URL}/api/student/topup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, amount }),
    });
    return handleResponse(response);
  },

  // --- ADMIN ---
  getAdminDashboard: async () => {
    const response = await fetch(`${API_BASE_URL}/api/admin/dashboard`);
    return handleResponse(response);
  },

  getAllOrders: async () => {
    const response = await fetch(`${API_BASE_URL}/api/orders/admin/all`);
    return handleResponse(response);
  },

  updateOrderStatus: async (orderId, status) => {
    const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    return handleResponse(response);
  },

  getAllStudents: async () => {
    const response = await fetch(`${API_BASE_URL}/api/admin/students`);
    return handleResponse(response);
  },

  addMenuItem: async (itemData) => {
    const response = await fetch(`${API_BASE_URL}/api/menu`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(itemData),
    });
    return handleResponse(response);
  },

  updateMenuItem: async (itemId, itemData) => {
    const response = await fetch(`${API_BASE_URL}/api/menu/${itemId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(itemData),
    });
    return handleResponse(response);
  },

  deleteMenuItem: async (itemId) => {
    const response = await fetch(`${API_BASE_URL}/api/menu/${itemId}`, {
      method: 'DELETE',
    });
    return handleResponse(response);
  },

  updateStock: async (itemId, quantity) => {
    const response = await fetch(`${API_BASE_URL}/api/admin/menu/stock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId, quantity }),
    });
    return handleResponse(response);
  },

  updatePassword: async (data) => {
    const response = await fetch(`${API_BASE_URL}/api/user/update-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  adminResetPassword: async (studentId, newPassword) => {
    const response = await fetch(`${API_BASE_URL}/api/admin/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, newPassword }),
    });
    return handleResponse(response);
  },

  submitFeedback: async (itemId, studentId, rating, comments = '') => {
    const response = await fetch(`${API_BASE_URL}/api/menu/${itemId}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, rating, comments }),
    });
    return handleResponse(response);
  },

  // --- REPORTS ---
  downloadSalesReport: () => {
    window.open(`${API_BASE_URL}/api/reports/sales`, '_blank');
  },

  downloadInventoryReport: () => {
    window.open(`${API_BASE_URL}/api/reports/inventory`, '_blank');
  }
};
