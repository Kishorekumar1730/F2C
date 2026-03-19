const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export type UserType = 'farmer' | 'consumer';

export interface Profile {
  id: string;
  user_type: UserType;
  full_name: string;
  phone?: string;
  address?: string;
  email?: string;
}

export interface Product {
  id: string;
  farmer_id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  unit: string;
  image_url?: string;
  created_at: string;
}

export interface Order {
  id: string;
  consumer_id: string;
  product_id: string;
  farmer_id: string;
  quantity: number;
  total_price: number;
  status: 'pending' | 'completed' | 'cancelled';
  created_at: string;
}

async function apiRequest(endpoint: string, options: any = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message || `HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  
  // MongoDB uses _id, map it to id for compatibility
  if (Array.isArray(data)) {
    return data.map(item => ({ ...item, id: item._id }));
  } else if (data && data._id) {
    return { ...data, id: data._id };
  }
  
  return data;
}

export const api = {
  auth: {
    login: (credentials: any) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    register: (userData: any) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
    getProfile: () => apiRequest('/auth/profile'),
  },
  products: {
    getAll: () => apiRequest('/products'),
    getFarmerProducts: () => apiRequest('/products/farmer'),
    add: (productData: any) => apiRequest('/products', { method: 'POST', body: JSON.stringify(productData) }),
    delete: (id: string) => apiRequest(`/products/${id}`, { method: 'DELETE' }),
    update: (id: string, data: any) => apiRequest(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  },
  orders: {
    getConsumerOrders: () => apiRequest('/orders/consumer'),
    getFarmerOrders: () => apiRequest('/orders/farmer'),
    place: (orderData: any) => apiRequest('/orders', { method: 'POST', body: JSON.stringify(orderData) }),
    cancel: (id: string) => apiRequest(`/orders/${id}/cancel`, { method: 'POST' }),
    complete: (id: string) => apiRequest(`/orders/${id}/complete`, { method: 'POST' }),
  },
  upload: {
     image: async (file: File) => {
       const formData = new FormData();
       formData.append('image', file);
       const token = localStorage.getItem('token');
       
       const response = await fetch(`${API_URL}/upload`, {
         method: 'POST',
         headers: {
            ...(token && { Authorization: `Bearer ${token}` }),
         },
         body: formData,
       });
       
       if (!response.ok) throw new Error('Upload failed');
       const data = await response.json();
       // Adjust URL if it's relative
       if (data.image_url.startsWith('/uploads')) {
          return { url: `${API_URL.replace('/api', '')}${data.image_url}` };
       }
       return { url: data.image_url };
     }
  }
};
