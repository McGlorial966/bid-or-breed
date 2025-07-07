
import React from 'react';
import MobileNavbar from './MobileNavbar';

interface MobileLayoutProps {
  children: React.ReactNode;
  className?: string;
  showPadding?: boolean;
}

const MobileLayout = ({ children, className = '', showPadding = true }: MobileLayoutProps) => {
  return (
    <div className={`min-h-screen bg-white ${className}`}>
      <main className={`${showPadding ? 'pb-24 pt-4' : 'pb-20'} min-h-screen`}>
        {children}
      </main>
      <MobileNavbar />
    </div>
  );
};

export default MobileLayout;
