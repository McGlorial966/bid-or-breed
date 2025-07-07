
import React from 'react';
import ResponsiveLayout from '@/components/ResponsiveLayout';
import EscrowManager from '@/components/escrow/EscrowManager';

const EscrowManagementPage = () => {
  return (
    <ResponsiveLayout>
      <div className="container mx-auto px-4 py-6">
        <EscrowManager />
      </div>
    </ResponsiveLayout>
  );
};

export default EscrowManagementPage;
