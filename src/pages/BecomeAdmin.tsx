
import React from 'react';
import ResponsiveLayout from '@/components/ResponsiveLayout';
import AdminPromotion from '@/components/admin/AdminPromotion';

const BecomeAdminPage = () => {
  return (
    <ResponsiveLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4">Admin Access</h1>
          <p className="text-gray-600">
            Promote yourself or another user to admin for testing purposes.
          </p>
        </div>
        <AdminPromotion />
      </div>
    </ResponsiveLayout>
  );
};

export default BecomeAdminPage;
