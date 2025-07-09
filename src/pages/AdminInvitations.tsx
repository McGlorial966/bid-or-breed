import React from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import AdminInvitations from '@/components/admin/AdminInvitations';

const AdminInvitationsPage = () => {
  return (
    <AdminLayout>
      <AdminInvitations />
    </AdminLayout>
  );
};
import { Mail, Calendar, Clock, UserCheck, Shield, Copy, RefreshCw } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';


export default AdminInvitationsPage;