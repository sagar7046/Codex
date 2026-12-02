import { apiClient } from './client';
import {
  VendorProduct,
  CreateVendorProductRequest,
  UpdateVendorProductRequest,
} from '../types';

export interface ProductFilters {
  vendorId?: number;
  category?: string;
  search?: string;
  isActive?: boolean;
}

export const productsApi = {
  getProducts: async (filters: ProductFilters = {}): Promise<VendorProduct[]> => {
    const response = await apiClient.get<VendorProduct[]>('/products', {
      params: filters,
    });
    return response.data;
  },

  getVendorProducts: async (vendorId: number): Promise<VendorProduct[]> => {
    const response = await apiClient.get<VendorProduct[]>(`/vendors/${vendorId}/products`);
    return response.data;
  },

  getProductById: async (id: number): Promise<VendorProduct> => {
    const response = await apiClient.get<VendorProduct>(`/products/${id}`);
    return response.data;
  },

  createProduct: async (data: CreateVendorProductRequest): Promise<VendorProduct> => {
    const response = await apiClient.post<VendorProduct>('/products', data);
    return response.data;
  },

  updateProduct: async (id: number, data: UpdateVendorProductRequest): Promise<VendorProduct> => {
    const response = await apiClient.put<VendorProduct>(`/products/${id}`, data);
    return response.data;
  },

  deleteProduct: async (id: number): Promise<{ message: string }> => {
    const response = await apiClient.delete<{ message: string }>(`/products/${id}`);
    return response.data;
  },
};
