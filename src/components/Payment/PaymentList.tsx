import React, { useState, useEffect } from 'react';
import { Payment } from '../../types/Payment';
import { Invoice } from '../../types/Invoice'; // Import Invoice type
import { paymentService } from '../../services/paymentService';
import { invoiceService } from '../../services/invoiceService'; // Import invoice service
import PaymentModal from './PaymentModal';

const PaymentList: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [invoices, setInvoices] = useState<Record<string, Invoice>>({}); // Store invoices in a map for quick lookup { id: Invoice }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'reference' | 'amount' | 'date' | 'invoiceId' | 'createdAt' | 'updatedAt'>('date');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');

  // Calculate total pages based on current payments list and limit
  useEffect(() => {
    if (payments.length > 0) {
      setTotalPages(Math.ceil(payments.length / limit));
    } else {
      setTotalPages(1); // At least one page if empty
    }
  }, [payments, limit]);

  // Fetch payments and invoices
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch payments
        const paymentsResponse = await paymentService.getAll(page, limit, search, sortBy, sortOrder);
        setPayments(paymentsResponse.data);

        // Fetch all invoices needed for mapping (or just the ones related to fetched payments if possible)
        // For simplicity, fetching all invoices once. Optimize if the list is very large.
        const invoicesResponse = await invoiceService.getAll(1, 100); // Fetch a large number or implement filtering if needed
        const invoiceMap: Record<string, Invoice> = {};
        invoicesResponse.data.forEach((inv: any) => {
          invoiceMap[inv.id] = inv;
        });
        setInvoices(invoiceMap);

        setTotalPages(paymentsResponse.pagination.totalPages);

      } catch (err) {
        setError('Failed to fetch payments or invoices');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [page, search, sortBy, sortOrder]);

  const handleCreateOrUpdate = async (paymentData: Partial<Payment>) => {
    setError(null); // Clear previous errors
    try {
      if (editingPayment) {
        // Update logic (assuming invoiceId is handled by PaymentForm and not changed here)
        const updateData: any = {};
        if (paymentData.reference) updateData.reference = paymentData.reference;
        if (paymentData.amount !== undefined) updateData.amount = paymentData.amount;
        if (paymentData.currency) updateData.currency = paymentData.currency;
        if (paymentData.date) updateData.date = paymentData.date;
        if (paymentData.invoiceId) updateData.invoiceId = paymentData.invoiceId; // Should ideally not change on update

        const updatedPayment = await paymentService.update(editingPayment.id, updateData);
        // Update the list optimistically or refetch
        setPayments(payments.map(p => p.id === updatedPayment.id ? updatedPayment : p));
        setEditingPayment(null);
      } else {
        const newPayment = await paymentService.create(paymentData as any);
        setPayments([newPayment, ...payments]); // Add new payment to the top
        // If the new payment's invoice isn't in our map, refetch invoices or add it manually if the list is small enough
        // For now, assume it's in the map or refetch invoices list if necessary after creation
        // const newInvoicesResponse = await invoiceService.getAll(1, 1000);
        // const newInvoiceMap: Record<string, Invoice> = {};
        // newInvoicesResponse.data.forEach(inv => { newInvoiceMap[inv.id] = inv; });
        // setInvoices(newInvoiceMap);
      }
      setShowModal(false); // Close modal after successful operation
    } catch (err) {
      setError('Operation failed'); // Set error message
      console.error(err);
    }
  };

  const handleEdit = (payment: Payment) => {
    setEditingPayment(payment);
    setShowModal(true); // Open modal for editing
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this payment?')) {
      setError(null); // Clear previous errors
      try {
        const success = await paymentService.delete(id);
        if (success) {
          setPayments(payments.filter(p => p.id !== id));
        } else {
          setError('Failed to delete payment'); // Set error message if delete didn't succeed as expected
        }
      } catch (err) {
        setError('Failed to delete payment'); // Set error message on catch
        console.error(err);
      }
    }
  };

  const handleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(field);
      setSortOrder('ASC');
    }
  };

  if (loading && payments.length === 0) return <div className="text-center py-10">
    <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    <p className="mt-2 text-gray-600">Loading payments...</p>
  </div>;

  return (
    <>
      <div className="p-6 bg-white rounded-xl shadow-lg">
        {error && ( // Display error if present
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
            <button onClick={() => setError(null)} className="ml-4 text-red-900 underline">Dismiss</button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-2xl font-bold text-gray-800">Payments</h2>
          <button
            onClick={() => { setEditingPayment(null); setShowModal(true); }} // Open modal for creating new
            className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
          >
            Add Payment
          </button>
        </div>

        {/* <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="w-full md:w-2/3">
              <label htmlFor="searchPayments" className="block text-sm font-medium text-gray-700 mb-1">Search Payments</label>
              <input
                id="searchPayments"
                type="text"
                placeholder="Search by reference, invoice number, etc..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <button
              onClick={() => { setPage(1); }} // Reset page on search
              className="w-full md:w-auto bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-lg shadow transition duration-200 ease-in-out"
            >
              Search
            </button>
          </div>
        </div> */}

        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                {['Reference', 'Amount', 'Date', 'Invoice Number', 'Remaining Balance', 'Actions'].map((header, index) => ( // Changed 'Invoice ID' to 'Invoice Number'
                  <th
                    key={index}
                    className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${['Reference', 'Amount', 'Date', 'Invoice Number'].includes(header) // Updated condition
                      ? 'cursor-pointer hover:text-blue-600'
                      : ''
                      }`}
                    onClick={() => {
                      if (['Reference', 'Amount', 'Date', 'Invoice Number'].includes(header)) { // Updated condition
                        const fieldMap: { [key: string]: any } = {
                          'Reference': 'reference',
                          'Amount': 'amount',
                          'Date': 'date',
                          'Invoice Number': 'invoiceId', // Sorting still happens on ID, but label is Number
                        };
                        handleSort(fieldMap[header]);
                      }
                    }}
                  >
                    <div className="flex items-center">
                      {header}
                      {['Reference', 'Amount', 'Date', 'Invoice Number'].includes(header) && ( // Updated condition
                        <span className="ml-1">
                          {sortBy === (header.toLowerCase().replace(' ', '') as any) ? (sortOrder === 'ASC' ? '↑' : '↓') : ''}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {payments.map((payment) => {
                const relatedInvoice = invoices[payment.invoiceId]; // Look up invoice by ID
                const invoiceNumber = relatedInvoice ? relatedInvoice.number : 'N/A'; // Get number or show 'N/A'

                return (
                  <tr key={payment.id} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{payment.reference}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{payment.amount} {payment.currency}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(payment.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{invoiceNumber}</td> {/* Display Invoice Number */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{payment.remainingInvoiceBalance} {payment.currency}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleEdit(payment)}
                        className="text-blue-600 hover:text-blue-900 mr-4 transition duration-150 ease-in-out"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(payment.id)}
                        className="text-red-600 hover:text-red-900 transition duration-150 ease-in-out"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between mt-6 gap-4">
          <div className="text-sm text-gray-700">
            Showing {(page - 1) * limit + 1} to {Math.min(page * limit, payments.length + (page - 1) * limit)} of {totalPages * limit} results
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setPage(prev => Math.max(prev - 1, 1))}
              disabled={page === 1}
              className={`px-4 py-2 rounded-lg shadow transition duration-200 ease-in-out ${page === 1
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
            >
              Previous
            </button>
            <span className="px-4 py-2 text-gray-700">Page {page} of {totalPages}</span>
            <button
              onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
              disabled={page === totalPages}
              className={`px-4 py-2 rounded-lg shadow transition duration-200 ease-in-out ${page === totalPages
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Render the PaymentModal component */}
      <PaymentModal
        isOpen={showModal}
        onRequestClose={() => { setShowModal(false); setEditingPayment(null); }} // Close modal and clear editing state
        payment={editingPayment}
        onSubmit={handleCreateOrUpdate}
      />
    </>
  );
};

export default PaymentList;