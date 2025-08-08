import React, { useEffect, useState } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import pawImage from '@/assets/paw-cursor.png';

const PawCursor = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    // Don't show paw cursor on mobile devices
    if (isMobile) return;

    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      setIsVisible(true);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    const handleMouseEnter = () => {
      setIsVisible(true);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [isMobile]);

  // Don't render on mobile
  if (isMobile || !isVisible) return null;

  return (
    <div
      className="fixed pointer-events-none z-[9999] transition-all duration-100 ease-out"
      style={{
        left: position.x - 12, // Center the paw on cursor
        top: position.y - 12,
        transform: 'translate(-50%, -50%)',
      }}
    >
      <img
        src={pawImage}
        alt="Paw cursor"
        className="w-6 h-6 opacity-80 drop-shadow-sm"
        draggable={false}
      />
    </div>
  );
};

export default PawCursor;