
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AdminInvitations from './AdminInvitations';
import AdminApprovalRequests from './AdminApprovalRequests';
import AdminPromotion from './AdminPromotion';

const AdminUserManagement = () => {
  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-4">User Management</h1>
        <p className="text-gray-600">
          Manage user accounts, invitations, and approval requests
        </p>
      </div>

      <Tabs defaultValue="invitations" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="invitations">Send Invitations</TabsTrigger>
          <TabsTrigger value="approvals">Approval Requests</TabsTrigger>
          <TabsTrigger value="promotion">User Promotion</TabsTrigger>
        </TabsList>
        
        <TabsContent value="invitations" className="mt-6">
          <AdminInvitations />
        </TabsContent>
        
        <TabsContent value="approvals" className="mt-6">
          <AdminApprovalRequests />
        </TabsContent>
        
        <TabsContent value="promotion" className="mt-6">
          <AdminPromotion />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminUserManagement;
