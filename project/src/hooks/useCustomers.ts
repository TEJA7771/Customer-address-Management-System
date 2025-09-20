import { useState, useEffect } from 'react';
import { Customer, PaginationInfo } from '../types';
import { customerService } from '../services/api';

interface UseCustomersReturn {
  customers: Customer[];
  pagination: PaginationInfo;
  loading: boolean;
  error: string | null;
  fetchCustomers: (params?: any) => Promise<void>;
  createCustomer: (customerData: any) => Promise<void>;
  updateCustomer: (id: number, customerData: any) => Promise<void>;
  deleteCustomer: (id: number) => Promise<void>;
}

export const useCustomers = (): UseCustomersReturn => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    totalCustomers: 0,
    limit: 10,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomers = async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await customerService.getCustomers(params);
      setCustomers(response.customers);
      setPagination(response.pagination);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch customers');
    } finally {
      setLoading(false);
    }
  };

  const createCustomer = async (customerData: any) => {
    try {
      setError(null);
      await customerService.createCustomer(customerData);
      await fetchCustomers();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create customer');
      throw err;
    }
  };

  const updateCustomer = async (id: number, customerData: any) => {
    try {
      setError(null);
      await customerService.updateCustomer(id, customerData);
      await fetchCustomers();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update customer');
      throw err;
    }
  };

  const deleteCustomer = async (id: number) => {
    try {
      setError(null);
      await customerService.deleteCustomer(id);
      await fetchCustomers();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete customer');
      throw err;
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  return {
    customers,
    pagination,
    loading,
    error,
    fetchCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
  };
};