export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  email?: string;
  phoneNumber: string;
  addressCount?: number;
  addressStatus?: string;
  addresses?: Address[];
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id: number;
  customerId: number;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  addressType: 'home' | 'work' | 'other';
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalCustomers: number;
  limit: number;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
}