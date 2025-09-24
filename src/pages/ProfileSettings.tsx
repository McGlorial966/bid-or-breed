import React from 'react';
import ResponsiveLayout from '@/components/ResponsiveLayout';
import AppSettings from '@/components/AppSettings';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const ProfileSettings = () => {
  return (
    <ResponsiveLayout showFooter={false}>
      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Back Navigation */}
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/profile" className="flex items-center space-x-2">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Profile</span>
            </Link>
          </Button>
        </div>

        {/* Settings Content */}
        <AppSettings />
        
        {/* Version Footer */}
        <div className="text-center text-sm text-muted-foreground py-4">
          Bid and Breed - v1.4.5
        </div>
      </div>
    </ResponsiveLayout>
  );
};

export default ProfileSettings;