import axios from 'axios';
import { Customer, Address } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Error handler
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const customerService = {
  // Get all customers with pagination and filters
  getCustomers: async (params: {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
    search?: string;
    city?: string;
    state?: string;
    pincode?: string;
  }) => {
    const response = await api.get('/customers', { params });
    return response.data;
  },

  // Get customer by ID
  getCustomer: async (id: number) => {
    const response = await api.get(`/customers/${id}`);
    return response.data;
  },

  // Create new customer
  createCustomer: async (customerData: {
    firstName: string;
    lastName: string;
    email?: string;
    phoneNumber: string;
    address?: {
      addressLine1: string;
      addressLine2?: string;
      city: string;
      state: string;
      pincode: string;
      country?: string;
      addressType?: string;
    };
  }) => {
    const response = await api.post('/customers', customerData);
    return response.data;
  },

  // Update customer
  updateCustomer: async (id: number, customerData: {
    firstName: string;
    lastName: string;
    email?: string;
    phoneNumber: string;
  }) => {
    const response = await api.put(`/customers/${id}`, customerData);
    return response.data;
  },

  // Delete customer
  deleteCustomer: async (id: number) => {
    const response = await api.delete(`/customers/${id}`);
    return response.data;
  },
};

export const addressService = {
  // Get customer addresses
  getAddresses: async (customerId: number) => {
    const response = await api.get(`/customers/${customerId}/addresses`);
    return response.data;
  },

  // Add new address
  addAddress: async (customerId: number, addressData: {
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    country?: string;
    addressType?: string;
    isDefault?: boolean;
  }) => {
    const response = await api.post(`/customers/${customerId}/addresses`, addressData);
    return response.data;
  },

  // Update address
  updateAddress: async (addressId: number, addressData: {
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    country?: string;
    addressType?: string;
    isDefault?: boolean;
  }) => {
    const response = await api.put(`/addresses/${addressId}`, addressData);
    return response.data;
  },

  // Delete address
  deleteAddress: async (addressId: number) => {
    const response = await api.delete(`/addresses/${addressId}`);
    return response.data;
  },
};

export default api;