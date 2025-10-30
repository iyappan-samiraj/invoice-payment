import React, { useState, useEffect } from 'react';
import { Invoice, UpdateInvoiceRequest } from '../../types/Invoice';
import { Payment } from '../../types/Payment'; // Import Payment type
import { invoiceService } from '../../services/invoiceService';
import { paymentService } from '../../services/paymentService'; // Import payment service
import InvoiceModal from './InvoiceModal';
import Modal from 'react-modal';

const InvoiceList: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'number' | 'status' | 'total' | 'issuedDate' | 'dueDate' | 'clientId' | 'createdAt' | 'updatedAt'>('number');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('ASC');

  // State for viewing related payments
  const [relatedPayments, setRelatedPayments] = useState<Payment[]>([]);
  const [loadingRelatedPayments, setLoadingRelatedPayments] = useState(false);
  const [showRelatedPaymentsModal, setShowRelatedPaymentsModal] = useState(false);
  const [currentInvoiceId, setCurrentInvoiceId] = useState<string | null>(null);

  // Calculate total pages based on current invoices list and limit
  useEffect(() => {
    if (invoices.length > 0) {
      setTotalPages(Math.ceil(invoices.length / limit));
    } else {
      setTotalPages(1); // At least one page if empty
    }
  }, [invoices, limit]);

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await invoiceService.getAll(page, limit, search, sortBy, sortOrder);
        setInvoices(response.data);
        setTotalPages(response.pagination.totalPages);

      } catch (err) {
        setError('Failed to fetch invoices');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchInvoices();
  }, [page, search, sortBy, sortOrder]);

  const handleCreateOrUpdate = async (invoiceData: Partial<Invoice>) => {
    setError(null);
    try {
      if (editingInvoice) {
        const updateData: UpdateInvoiceRequest = {};
        if (invoiceData.number) updateData.number = invoiceData.number;
        if (invoiceData.issuedDate) updateData.issuedDate = invoiceData.issuedDate;
        if (invoiceData.dueDate !== undefined) updateData.dueDate = invoiceData.dueDate;
        if (invoiceData.clientId) updateData.clientId = invoiceData.clientId;

        const updatedInvoice = await invoiceService.update(editingInvoice.id, updateData);
        setInvoices(invoices.map(inv => inv.id === updatedInvoice.id ? updatedInvoice : inv));
        setEditingInvoice(null);
      } else {
        const { number, ...createDataWithoutNumber } = invoiceData as any;
        const newInvoice = await invoiceService.create(createDataWithoutNumber);
        setInvoices([newInvoice, ...invoices]);
      }
      setShowModal(false);
    } catch (err) {
      setError('Operation failed');
      console.error(err);
    }
  };

  const handleEdit = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      setError(null);
      try {
        const success = await invoiceService.delete(id);
        if (success) {
          setInvoices(invoices.filter(inv => inv.id !== id));
        } else {
          setError('Failed to delete invoice');
        }
      } catch (err) {
        setError('Failed to delete invoice');
        console.error(err);
      }
    }
  };

  // Function to fetch and display related payments
  const viewRelatedPayments = async (invoiceId: string) => {
    setCurrentInvoiceId(invoiceId);
    setLoadingRelatedPayments(true);
    try {
      const allPaymentsResponse = await paymentService.getAll(1, 100); // Fetch a large number or implement filtering in service
      const filteredPayments = allPaymentsResponse.data.filter((p: any) => p.invoiceId === invoiceId);
      setRelatedPayments(filteredPayments);
      const inv: any = invoices.find((i: any) => i.id === invoiceId)
      setCurrentInvoiceId(inv.number);
    } catch (err) {
      console.error("Failed to fetch related payments:", err);
      setRelatedPayments([]); // Clear on error
      // Optionally set an error state for the modal
    } finally {
      setLoadingRelatedPayments(false);
      setShowRelatedPaymentsModal(true); // Show modal after data is fetched (or error occurs)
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

  if (loading && invoices.length === 0) return <div className="text-center py-10">
    <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    <p className="mt-2 text-gray-600">Loading invoices...</p>
  </div>;

  return (
    <>
      <div className="p-6 bg-white rounded-xl shadow-lg">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
            <button onClick={() => setError(null)} className="ml-4 text-red-900 underline">Dismiss</button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-2xl font-bold text-gray-800">Invoices</h2>
          <button
            onClick={() => { setEditingInvoice(null); setShowModal(true); }}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
          >
            Add Invoice
          </button>
        </div>

        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="w-full md:w-2/3">
              <label htmlFor="searchInvoices" className="block text-sm font-medium text-gray-700 mb-1">Search Invoices</label>
              <input
                id="searchInvoices"
                type="text"
                placeholder="Search by client, etc..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <button
              onClick={() => { setPage(1); }}
              className="w-full md:w-auto bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-lg shadow transition duration-200 ease-in-out"
            >
              Search
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                {/* Add 'View Payments' column header */}
                {['View Payments', 'Number', 'Status', 'Total', 'Issued Date', 'Due Date', 'Client ID', 'Paid', 'Remaining', 'Actions'].map((header, index) => (
                  <th
                    key={index}
                    className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${['Number', 'Status', 'Total', 'Issued Date', 'Due Date', 'Client ID'].includes(header)
                      ? 'cursor-pointer hover:text-blue-600'
                      : ''
                      }`}
                    onClick={() => {
                      if (['Number', 'Status', 'Total', 'Issued Date', 'Due Date', 'Client ID'].includes(header)) {
                        const fieldMap: { [key: string]: any } = {
                          'Number': 'number',
                          'Status': 'status',
                          'Total': 'total',
                          'Issued Date': 'issuedDate',
                          'Due Date': 'dueDate',
                          'Client ID': 'clientId',
                        };
                        handleSort(fieldMap[header]);
                      }
                    }}
                  >
                    <div className="flex items-center">
                      {header}
                      {['Number', 'Status', 'Total', 'Issued Date', 'Due Date', 'Client ID'].includes(header) && (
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
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50 transition-colors duration-150">
                  {/* Add 'View Payments' column cell */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => viewRelatedPayments(invoice.id)}
                      className="text-blue-600 hover:text-blue-900 mr-4 transition duration-150 ease-in-out"
                      title="View Related Payments"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{invoice.number}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${invoice.status === 'Paid' ? 'bg-green-100 text-green-800' :
                      invoice.status === 'Partially Paid' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{invoice.total} {invoice.currency}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(invoice.issuedDate).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{invoice.clientId}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{invoice.paidAmount} {invoice.currency}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{invoice.remainingBalance ?? 0} {invoice.currency}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleEdit(invoice)}
                      className="text-blue-600 hover:text-blue-900 mr-4 transition duration-150 ease-in-out"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(invoice.id)}
                      className="text-red-600 hover:text-red-900 transition duration-150 ease-in-out"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between mt-6 gap-4">
          <div className="text-sm text-gray-700">
            Showing {(page - 1) * limit + 1} to {Math.min(page * limit, invoices.length + (page - 1) * limit)} of {totalPages * limit} results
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

      {/* Invoice Modal */}
      <InvoiceModal
        isOpen={showModal}
        onRequestClose={() => { setShowModal(false); setEditingInvoice(null); }}
        invoice={editingInvoice}
        onSubmit={handleCreateOrUpdate}
      />

      {/* Modal for Related Payments */}
      <Modal
        isOpen={showRelatedPaymentsModal}
        onRequestClose={() => { setShowRelatedPaymentsModal(false); setCurrentInvoiceId(null); setRelatedPayments([]); }} // Clear state on close
        contentLabel="Related Payments"
        className="fixed inset-0 bg-white rounded-lg shadow-xl p-6 max-w-3xl mx-auto my-12 z-50 overflow-auto"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40"
        ariaHideApp={false}
      >
        <div className="mb-4">
          <h2 className="text-xl font-bold text-gray-800">Payments for Invoice ID: {currentInvoiceId}</h2>
        </div>
        {loadingRelatedPayments ? (
          <div className="text-center py-10">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-2 text-gray-600">Loading related payments...</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  {['Reference', 'Amount', 'Date', 'Remaining Balance After Payment'].map((header, index) => (
                    <th key={index} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {relatedPayments.length > 0 ? (
                  relatedPayments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{payment.reference}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{payment.amount} {payment.currency}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(payment.date).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{payment.remainingInvoiceBalance ?? 0} {payment.currency}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-500">No payments found for this invoice.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        <div className="mt-6 flex justify-end">
          <button
            onClick={() => { setShowRelatedPaymentsModal(false); setCurrentInvoiceId(null); setRelatedPayments([]); }} // Clear state on close
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-6 rounded-lg shadow transition duration-200 ease-in-out"
          >
            Close
          </button>
        </div>
      </Modal>
    </>
  );
};

export default InvoiceList;