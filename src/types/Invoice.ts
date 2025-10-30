export interface Invoice {
  id: string;
  number: string;
  status: string; // e.g., 'Issued', 'Partially Paid', 'Paid'
  total: number;
  currency: string;
  lineItems: {
    description: string;
    amount: number;
    currency: string;
    taxRate: number;
  }[];
  issuedDate: string; // ISO string
  dueDate?: string; // ISO string
  clientId: string;
  paidAmount: number;
  remainingBalance: number;
}

export interface CreateInvoiceRequest {
  number?: string; // Optional for auto-generation
  lineItems: {
    description: string;
    amount: number;
    currency: string;
    taxRate?: number; // Optional, defaults to 0%
  }[];
  issuedDate: string; // ISO string
  dueDate?: string; // ISO string
  clientId: string;
}

export interface UpdateInvoiceRequest {
  number?: string;
  issuedDate?: string; // ISO string
  dueDate?: string; // ISO string
  clientId?: string;
}