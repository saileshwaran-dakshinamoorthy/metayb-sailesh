const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const apiCall = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ error: response.statusText }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
};

export const menuAPI = {
  getMenu: () => apiCall("/menu"),
  getItem: (id) => apiCall(`/menu/items/${id}`),
};

// Orders API
export const orderAPI = {
  // Create a new order
  createOrder: (orderData) =>
    apiCall("/orders", {
      method: "POST",
      body: JSON.stringify(orderData),
    }),

  // Get all orders (with optional status filter)
  getOrders: (status = null) => {
    const query = status ? `?status=${status}` : "";
    return apiCall(`/orders${query}`);
  },
  getOrdersByStatus: (status) => apiCall(`/orders/status/${status}`),
  getOrder: (id) => apiCall(`/orders/${id}`),

  // Get order by order number
  getOrderByNumber: (orderNumber) => apiCall(`/orders/number/${orderNumber}`),

  // Update order status
  updateOrderStatus: (id, status) =>
    apiCall(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  // Accept order
  acceptOrder: (id, waiterData = {}) =>
    apiCall(`/orders/${id}/accept`, {
      method: "POST",
      body: JSON.stringify(waiterData),
    }),

  // Start preparing order
  startPreparing: (id) =>
    apiCall(`/orders/${id}/prepare`, {
      method: "POST",
    }),

  // Mark order as ready
  markReady: (id) =>
    apiCall(`/orders/${id}/ready`, {
      method: "POST",
    }),

  // Complete order
  completeOrder: (id) =>
    apiCall(`/orders/${id}/complete`, {
      method: "POST",
    }),

  // Submit feedback
  submitFeedback: (id, feedback) =>
    apiCall(`/orders/${id}/feedback`, {
      method: "POST",
      body: JSON.stringify(feedback),
    }),
};
