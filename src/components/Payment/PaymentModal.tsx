import React, { useState, useEffect } from 'react';
import Modal from 'react-modal';
import { Invoice } from '../../types/Invoice'; // Import Invoice type
import { Payment } from '../../types/Payment';
import PaymentForm from './PaymentForm';
import { invoiceService } from '../../services/invoiceService'; // Import invoice service

const PaymentModal = ({ isOpen, onRequestClose, payment, onSubmit }: any) => {
  const [invoices, setInvoices] = useState([]); // State for invoices
  const [loadingInvoices, setLoadingInvoices] = useState(true); // State for loading invoices

  // Fetch invoices when modal opens (or if invoices are empty)
  useEffect(() => {
    if (isOpen) { // Only fetch if the modal is open
      const fetchInvoices = async () => {
        try {
          setLoadingInvoices(true);
          const response = await invoiceService.getAll(1, 100); // Fetch a reasonable number
          setInvoices(response.data);
        } catch (err) {
          console.error("Failed to fetch invoices for payment form:", err);
          // Optionally set an error state here and display it in the form
          setInvoices([]); // Clear invoices on error
        } finally {
          setLoadingInvoices(false);
        }
      };

      fetchInvoices();
    } else {
      // Optionally clear invoices when modal closes to free up memory if the list is large
      // setInvoices([]);
    }
  }, [isOpen]); // Re-run when isOpen changes

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      contentLabel={payment ? "Edit Payment" : "Create Payment"}
      className="fixed inset-0 bg-white rounded-lg shadow-xl p-6 max-w-2xl mx-auto my-12 z-50 overflow-auto"
      overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40"
      ariaHideApp={false}
    >
      <div className="mb-4">
        <h2 className="text-xl font-bold text-gray-800">
          {payment ? 'Edit Payment' : 'Create New Payment'}
        </h2>
      </div>
      {loadingInvoices ? ( // Show loading state while fetching invoices
        <div className="text-center py-10">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-2 text-gray-600">Loading invoices...</p>
        </div>
      ) : (
        <PaymentForm
          payment={payment}
          onSubmit={onSubmit}
          onCancel={onRequestClose}
          invoices={invoices} // Pass the fetched invoices to the form
        />
      )}
    </Modal>
  );
};

export default PaymentModal;