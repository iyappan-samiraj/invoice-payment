export interface Payment {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  date: string; // ISO string
  invoiceId: string;
  remainingInvoiceBalance: number; // Calculated after payment
}

export interface CreatePaymentRequest {
  reference?: string; // Optional for auto-generation
  amount: number;
  currency: string;
  date: string; // ISO string
  invoiceId: string;
}

export interface UpdatePaymentRequest {
  reference?: string;
  amount?: number;
  currency?: string;
  date?: string; // ISO string
  invoiceId?: string;
}