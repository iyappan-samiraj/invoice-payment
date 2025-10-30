import React, { useState, useEffect } from 'react';
import { Invoice } from '../../types/Invoice'; // Import Invoice type
import { Payment, CreatePaymentRequest } from '../../types/Payment';
import { invoiceService } from '../../services/invoiceService'; // Import invoice service


const PaymentForm = ({ payment, onSubmit, onCancel, invoices }: any) => {
  // Add state for selected invoice ID
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>(payment?.invoiceId || '');
  // Add state for currency based on selected invoice
  const [currency, setCurrency] = useState<string>(payment?.currency || 'USD'); // Default or from payment

  // Update currency when selectedInvoiceId changes
  useEffect(() => {
    const selectedInvoice = invoices.find((inv: any) => inv.id === selectedInvoiceId);
    if (selectedInvoice) {
      setCurrency(selectedInvoice.currency);
    } else {
      // If no invoice is selected or found, reset currency (or keep default)
      setCurrency(payment?.currency || 'USD');
    }
  }, [selectedInvoiceId, invoices, payment?.currency]);

  // Update form fields when 'payment' prop changes (for editing)
  useEffect(() => {
    if (payment) {
      setSelectedInvoiceId(payment.invoiceId);
      // Currency is handled by the useEffect above based on selectedInvoiceId
      // Or, if editing an existing payment with a different currency not matching invoice:
      // setCurrency(payment.currency);
    } else {
      // Reset form for creating new
      setSelectedInvoiceId('');
      setCurrency('USD'); // Or reset to empty string if no invoice selected initially
    }
  }, [payment]);

  const [formData, setFormData] = useState({
    // reference: payment?.reference || '', // Optional for auto-generation
    amount: payment?.amount || 0,
    // currency: payment?.currency || 'USD', // Currency is now handled separately
    date: payment?.date ? payment.date.split('T')[0] : new Date().toISOString().split('T')[0],
    invoiceId: payment?.invoiceId || '',
  });

  // Update formData.invoiceId when selectedInvoiceId changes
  useEffect(() => {
    setFormData(prev => ({ ...prev, invoiceId: selectedInvoiceId }));
  }, [selectedInvoiceId]);

  // Update formData.currency when currency state changes
  useEffect(() => {
    setFormData(prev => ({ ...prev, currency: currency }));
  }, [currency]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    // Handle specific field updates
    if (name === 'invoiceId') {
      setSelectedInvoiceId(value); // This will trigger the currency update via useEffect
    } else if (name !== 'currency') { // Don't update currency via general handleChange if it's controlled separately
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Validate date if needed
    const date = new Date(formData.date);
    if (isNaN(date.getTime())) {
      alert('Please enter a valid date.');
      return;
    }

    // Ensure currency is set correctly based on state before submitting
    const dataToSubmit = { ...formData, currency };
    onSubmit(dataToSubmit);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <div className="md:col-span-2"> {/* Span invoice selection across full width */}
          <label className="block text-sm font-medium text-gray-700 mb-1">Invoice ID (Required)</label>
          <select
            name="invoiceId"
            value={selectedInvoiceId} // Controlled by state
            onChange={handleChange} // Update selectedInvoiceId state
            className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">Select an Invoice</option>
            {invoices.filter((itm: any) => itm.remainingBalance).map((invoice: any) => (
              <option key={invoice.id} value={invoice.id}>
                {invoice.number} - {invoice.clientId} (Remaining: {invoice.remainingBalance} {invoice.currency})
              </option>
            ))}
          </select>
        </div>
        {/* Reference field - not required */}
        {/* <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Reference (Optional for Auto-Gen)</label>
          <input
            type="text"
            name="reference"
            value={formData.reference}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
            placeholder="Leave blank for auto-generation"
          // Remove 'required' attribute
          />
        </div> */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
          <input
            type="number"
            step="0.01"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
        {/* Currency field - auto-populated and disabled */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Currency (Auto-populated)</label>
          <select
            name="currency"
            value={currency} // Controlled by state based on selected invoice
            // onChange={handleChange} // Remove onChange to make it controlled by invoice selection
            className="w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 text-gray-500 cursor-not-allowed" // Add styling to indicate it's disabled
            disabled // Explicitly disable the field
            required
          >
            <option value={currency}>{currency}</option> {/* Show the auto-selected currency */}
            {/* Optionally, you could list all possible currencies here if needed for editing existing payments,
                but for a new payment linked to an invoice, it should be fixed. */}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-4 pt-4">
        <button
          type="submit"
          className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
        >
          {payment ? 'Update Payment' : 'Create Payment'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-6 rounded-lg shadow transition duration-200 ease-in-out"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default PaymentForm;