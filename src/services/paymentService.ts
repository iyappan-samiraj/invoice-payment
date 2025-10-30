import api from './api';
import { Payment, CreatePaymentRequest, UpdatePaymentRequest } from '../types/Payment';

const PAYMENTS_ENDPOINT = '/api/payments';

export const paymentService = {
  getAll: async (page: number = 1, limit: number = 10, search?: string, sortBy?: string, sortOrder?: string) => {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (search) params.append('search', search);
    if (sortBy) params.append('sortBy', sortBy);
    if (sortOrder) params.append('sortOrder', sortOrder);

    const response = await api.get(`${PAYMENTS_ENDPOINT}?${params.toString()}`);
    return response.data;
  },

  create: async (paymentData: CreatePaymentRequest) => {
    const response = await api.post<Payment>(PAYMENTS_ENDPOINT, paymentData);
    return response.data;
  },

  update: async (id: string, paymentData: UpdatePaymentRequest) => {
    const response = await api.put<Payment>(`${PAYMENTS_ENDPOINT}/${id}`, paymentData);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`${PAYMENTS_ENDPOINT}/${id}`);
    return response.status === 204;
  },
};