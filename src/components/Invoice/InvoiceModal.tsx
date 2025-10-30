import React from 'react';
import Modal from 'react-modal'; // Import react-modal
import { Invoice } from '../../types/Invoice';
import InvoiceForm from './InvoiceForm';

// interface InvoiceModalProps {
//   isOpen: boolean;
//   onRequestClose: () => void;
//   invoice?: Invoice | null; // Pass existing invoice for editing, null for creation
//   onSubmit: (Partial<Invoice>) => void;
// }

const InvoiceModal = ({ isOpen, onRequestClose, invoice, onSubmit }: any) => {
  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      contentLabel={invoice ? "Edit Invoice" : "Create Invoice"} // Accessible label
      className="fixed inset-0 bg-white rounded-lg shadow-xl p-6 max-w-2xl mx-auto my-12 z-50 overflow-auto" // Tailwind modal styles
      overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40" // Overlay styles
      ariaHideApp={false} // Set to false if using a custom root element or managing focus manually
    >
      <div className="mb-4">
        <h2 className="text-xl font-bold text-gray-800">
          {invoice ? 'Edit Invoice' : 'Create New Invoice'}
        </h2>
      </div>
      <InvoiceForm
        invoice={invoice}
        onSubmit={onSubmit}
        onCancel={onRequestClose} // Pass close function as cancel
      />
    </Modal>
  );
};

export default InvoiceModal;