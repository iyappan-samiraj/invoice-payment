import React, { useState, useEffect } from 'react';
import { Invoice, CreateInvoiceRequest, UpdateInvoiceRequest } from '../../types/Invoice';

// interface InvoiceFormProps {
//   invoice?: Invoice | null;
//   onSubmit: (Partial<Invoice>) => void;
//   onCancel: () => void;
// }

const InvoiceForm = ({ invoice, onSubmit, onCancel }: any) => {
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 15);
  // Remove 'number' from initial state and type
  const [formData, setFormData] = useState<Omit<CreateInvoiceRequest, 'number'>>({ // Use Omit to exclude number
    lineItems: [{ description: '', amount: 0, currency: 'USD', taxRate: 0 }],
    issuedDate: new Date().toISOString().split('T')[0],
    dueDate: dueDate.toISOString().split('T')[0],
    clientId: '',
  });

  useEffect(() => {
    if (invoice) {
      // Populate form for editing, number is not part of form data anymore
      setFormData({
        lineItems: invoice.lineItems || [{ description: '', amount: 0, currency: 'USD', taxRate: 0 }],
        issuedDate: invoice.issuedDate.split('T')[0],
        dueDate: invoice.dueDate ? invoice.dueDate.split('T')[0] : dueDate.toISOString().split('T')[0],
        clientId: invoice.clientId,
      });
    } else {
      // Reset form for creating new
      setFormData({
        lineItems: [{ description: '', amount: 0, currency: 'USD', taxRate: 0 }],
        issuedDate: new Date().toISOString().split('T')[0],
        dueDate: dueDate.toISOString().split('T')[0],
        clientId: '',
      });
    }
  }, [invoice]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLineItemChange = (index: number, field: keyof CreateInvoiceRequest['lineItems'][0], value: any) => {
    setFormData(prev => {
      const updatedItems = [...(prev.lineItems || [])];
      updatedItems[index] = { ...updatedItems[index], [field]: value };
      return { ...prev, lineItems: updatedItems };
    });
  };

  const addLineItem = () => {
    setFormData(prev => ({
      ...prev,
      lineItems: [...(prev.lineItems || []), { description: '', amount: 0, currency: 'USD', taxRate: 0 }]
    }));
  };

  const removeLineItem = (index: number) => {
    setFormData(prev => {
      const currentItems = prev.lineItems || [];
      if (currentItems.length > 1) {
        const updatedItems = currentItems.filter((_, i) => i !== index);
        return { ...prev, lineItems: updatedItems };
      }
      return prev;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const issuedDate = new Date(formData.issuedDate);
    const dueDate = formData.dueDate ? new Date(formData.dueDate) : null;
    if (dueDate && issuedDate > dueDate) {
      alert('Due date cannot be before issued date.');
      return;
    }

    // Add number back as undefined for create, or omit it entirely if the backend handles it correctly
    // For update, number is not sent anyway.
    onSubmit({ ...formData, number: undefined }); // Explicitly set number to undefined for create
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Client ID</label>
          <input
            type="text"
            name="clientId"
            value={formData.clientId}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Issued Date</label>
          <input
            type="date"
            name="issuedDate"
            value={formData.issuedDate}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
        <div className="md:col-span-2"> {/* Span due date across full width for better alignment */}
          <label className="block text-sm font-medium text-gray-700 mb-1">Due Date (Optional)</label>
          <input
            type="date"
            name="dueDate"
            value={formData.dueDate || ''}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      <div className="border-t border-gray-200 pt-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Line Items</h3>
        {formData.lineItems.map((item, index) => (
          <div key={index} className="flex flex-col md:flex-row items-start md:items-end space-y-2 md:space-y-0 md:space-x-4 mb-4 p-3 bg-gray-50 rounded-lg">
            <div className="flex-grow">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input
                type="text"
                value={item.description}
                onChange={(e) => handleLineItemChange(index, 'description', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <div className="w-full md:w-32">
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
              <input
                type="number"
                step="0.01"
                value={item.amount}
                onChange={(e) => handleLineItemChange(index, 'amount', parseFloat(e.target.value) || 0)}
                className="w-full p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <div className="w-full md:w-24">
              <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
              <select
                value={item.currency}
                onChange={(e) => handleLineItemChange(index, 'currency', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
            <div className="w-full md:w-24">
              <label className="block text-sm font-medium text-gray-700 mb-1">Tax Rate (%)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={item.taxRate}
                onChange={(e) => handleLineItemChange(index, 'taxRate', parseFloat(e.target.value) || 0)}
                className="w-full p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <button
              type="button"
              onClick={() => removeLineItem(index)}
              className="mt-2 md:mt-0 text-red-600 hover:text-red-800 font-medium"
              disabled={formData.lineItems.length <= 1}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addLineItem}
          className="mt-2 text-blue-600 hover:text-blue-800 font-medium flex items-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          Add Line Item
        </button>
      </div>

      <div className="flex flex-wrap gap-4 pt-4">
        <button
          type="submit"
          className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
        >
          {invoice ? 'Update Invoice' : 'Create Invoice'}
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

export default InvoiceForm;