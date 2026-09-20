import { apiClient } from './client';
import { Quote, QuoteDetail, CreateQuoteRequest, QuoteComparisonMatrix } from '../types';

export const quotesApi = {
  getQuotes: async (params?: { status?: string }): Promise<Quote[]> => {
    const response = await apiClient.get<Quote[]>('/quotes', { params });
    return response.data;
  },

  getQuoteById: async (id: number): Promise<QuoteDetail> => {
    const response = await apiClient.get<QuoteDetail>(`/quotes/${id}`);
    return response.data;
  },

  getQuotesByRFQ: async (rfqId: number): Promise<QuoteDetail[]> => {
    const response = await apiClient.get<QuoteDetail[]>(`/rfq/${rfqId}/quotes`);
    return response.data;
  },

  submitQuote: async (data: CreateQuoteRequest): Promise<Quote> => {
    const response = await apiClient.post<Quote>('/quotes', data);
    return response.data;
  },

  awardQuote: async (quoteId: number): Promise<{ message: string }> => {
    const response = await apiClient.put<{ message: string }>(`/quotes/${quoteId}/award`);
    return response.data;
  },

  getRFQComparison: async (rfqId: number): Promise<QuoteComparisonMatrix> => {
    const response = await apiClient.get<QuoteComparisonMatrix>(`/rfq/${rfqId}/comparison`);
    return response.data;
  },
};
