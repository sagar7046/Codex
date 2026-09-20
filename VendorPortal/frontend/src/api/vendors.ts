import { apiClient } from './client';
import { Vendor, VendorDetail, CreateVendorRequest, Category, CreateCategoryRequest } from '../types';

export const vendorsApi = {
  getVendors: async (params?: { status?: string; categoryId?: number; search?: string }): Promise<Vendor[]> => {
    const response = await apiClient.get<Vendor[]>('/vendors', { params });
    return response.data;
  },

  getVendorById: async (id: number): Promise<VendorDetail> => {
    const response = await apiClient.get<VendorDetail>(`/vendors/${id}`);
    return response.data;
  },

  createVendor: async (data: CreateVendorRequest): Promise<Vendor> => {
    const response = await apiClient.post<Vendor>('/vendors', data);
    return response.data;
  },

  updateVendor: async (id: number, data: CreateVendorRequest): Promise<Vendor> => {
    const response = await apiClient.put<Vendor>(`/vendors/${id}`, data);
    return response.data;
  },

  deleteVendor: async (id: number): Promise<{ message: string }> => {
    const response = await apiClient.delete<{ message: string }>(`/vendors/${id}`);
    return response.data;
  },

  getCategories: async (): Promise<Category[]> => {
    const response = await apiClient.get<Category[]>('/categories');
    return response.data;
  },

  createCategory: async (data: CreateCategoryRequest): Promise<Category> => {
    const response = await apiClient.post<Category>('/categories', data);
    return response.data;
  },
};
