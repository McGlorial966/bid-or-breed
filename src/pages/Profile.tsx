
import React from 'react';
import ProfilePage from '@/components/ProfilePage';
import ResponsiveLayout from '@/components/ResponsiveLayout';

const Profile = () => {
  return (
    <ResponsiveLayout showFooter={false}>
      <ProfilePage />
    </ResponsiveLayout>
  );
};

export default Profile;
