import { apiClient } from './client';
import { DashboardStats, VendorRevenueKpi } from '../types';

export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    const response = await apiClient.get<DashboardStats>('/dashboard/stats');
    return response.data;
  },
  getVendorStats: async (vendorId?: number): Promise<VendorRevenueKpi> => {
    const response = await apiClient.get<VendorRevenueKpi>('/dashboard/vendor-stats', {
      params: vendorId ? { vendorId } : undefined,
    });
    return response.data;
  },
};
