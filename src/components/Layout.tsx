import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 text-white p-4">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold">Invoice-Payment Manager</h1>
          <div>
            {/* Add navigation links if needed */}
          </div>
        </div>
      </nav>
      <main className="container mx-auto py-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;