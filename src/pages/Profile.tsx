
import React from 'react';
import ProfilePage from '@/components/ProfilePage';
import ResponsiveLayout from '@/components/ResponsiveLayout';

const Profile = () => {
  return (
    <ResponsiveLayout showFooter={false}>
      <ProfilePage />
      <div className="text-center text-sm text-muted-foreground py-4">
        Bid and Breed - v1.4.5
      </div>
    </ResponsiveLayout>
  );
};

export default Profile;
