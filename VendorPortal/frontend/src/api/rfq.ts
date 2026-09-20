import { apiClient } from './client';
import { RFQ, RFQDetail, CreateRFQRequest } from '../types';

export const rfqApi = {
  getRFQs: async (params?: { status?: string; search?: string }): Promise<RFQ[]> => {
    const response = await apiClient.get<RFQ[]>('/rfq', { params });
    return response.data;
  },

  getRFQById: async (id: number): Promise<RFQDetail> => {
    const response = await apiClient.get<RFQDetail>(`/rfq/${id}`);
    return response.data;
  },

  createRFQ: async (data: CreateRFQRequest): Promise<RFQ> => {
    const response = await apiClient.post<RFQ>('/rfq', data);
    return response.data;
  },

  updateRFQ: async (id: number, data: CreateRFQRequest): Promise<RFQ> => {
    const response = await apiClient.put<RFQ>(`/rfq/${id}`, data);
    return response.data;
  },

  sendRFQ: async (id: number, vendorIds: number[]): Promise<{ message: string }> => {
    const response = await apiClient.post<{ message: string }>(`/rfq/${id}/send`, { vendorIds });
    return response.data;
  },

  closeRFQ: async (id: number): Promise<{ message: string }> => {
    const response = await apiClient.post<{ message: string }>(`/rfq/${id}/close`);
    return response.data;
  },
};
