
import React from 'react';
import Footer from './Footer';
import MobileNavbar from './MobileNavbar';

interface ResponsiveLayoutProps {
  children: React.ReactNode;
  showFooter?: boolean;
}

const ResponsiveLayout: React.FC<ResponsiveLayoutProps> = ({ 
  children, 
  showFooter = true 
}) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <main className="pb-20 md:pb-16">
        {children}
      </main>
      {showFooter && <Footer />}
      <MobileNavbar />
    </div>
  );
};

export default ResponsiveLayout;
