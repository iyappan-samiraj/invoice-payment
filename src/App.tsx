import React, { useState } from 'react';
import Layout from './components/Layout';
import InvoiceList from './components/Invoice/InvoiceList';
import PaymentList from './components/Payment/PaymentList';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'invoices' | 'payments'>('invoices');

  return (
    <Layout>
      <div className="container mx-auto py-8 px-4">
        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            className={`py-2 px-4 font-medium text-sm ${activeTab === 'invoices'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
              }`}
            onClick={() => setActiveTab('invoices')}
          >
            Invoices
          </button>
          <button
            className={`py-2 px-4 font-medium text-sm ${activeTab === 'payments'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
              }`}
            onClick={() => setActiveTab('payments')}
          >
            Payments
          </button>
        </div>

        {/* Tab Content */}
        <div className="bg-white p-6 rounded shadow-md">
          {activeTab === 'invoices' && <InvoiceList />}
          {activeTab === 'payments' && <PaymentList />}
        </div>
      </div>
    </Layout>
  );
};

export default App;