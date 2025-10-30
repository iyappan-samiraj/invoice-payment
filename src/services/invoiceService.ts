import api from './api';
import { Invoice, CreateInvoiceRequest, UpdateInvoiceRequest } from '../types/Invoice';

const INVOICES_ENDPOINT = '/api/invoices';

export const invoiceService = {
  getAll: async (page: number = 1, limit: number = 10, search?: string, sortBy?: string, sortOrder?: string) => {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (search) params.append('search', search);
    if (sortBy) params.append('sortBy', sortBy);
    if (sortOrder) params.append('sortOrder', sortOrder);

    const response = await api.get(`${INVOICES_ENDPOINT}?${params.toString()}`);
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<Invoice>(`${INVOICES_ENDPOINT}/${id}`);
    return response.data;
  },

  create: async (invoiceData: CreateInvoiceRequest) => {
    const response = await api.post<Invoice>(INVOICES_ENDPOINT, invoiceData);
    return response.data;
  },

  update: async (id: string, invoiceData: UpdateInvoiceRequest) => {
    const response = await api.put<Invoice>(`${INVOICES_ENDPOINT}/${id}`, invoiceData);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`${INVOICES_ENDPOINT}/${id}`);
    return response.status === 204; // DELETE typically returns 204 No Content
  },
};