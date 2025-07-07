
import React, { useState, useEffect, useRef } from 'react';

interface ScrollAnimatedCardProps {
  children: React.ReactNode;
  className?: string;
  fadeThreshold?: number;
  containerSelector?: string;
}

const ScrollAnimatedCard: React.FC<ScrollAnimatedCardProps> = ({ 
  children, 
  className = '',
  fadeThreshold = 100,
  containerSelector
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      let currentScrollY = 0;
      
      // If containerSelector is provided, find that container and use its scroll
      if (containerSelector) {
        const container = document.querySelector(containerSelector);
        if (container) {
          currentScrollY = container.scrollTop;
        } else {
          currentScrollY = window.scrollY;
        }
      } else {
        // For auction details, look for the main scrollable container
        const mainContainer = document.querySelector('main') || document.querySelector('.max-w-sm');
        if (mainContainer) {
          currentScrollY = mainContainer.scrollTop || window.scrollY;
        } else {
          currentScrollY = window.scrollY;
        }
      }
      
      if (currentScrollY > lastScrollY && currentScrollY > fadeThreshold) {
        // Scrolling down - hide the card
        setIsVisible(false);
      } else if (currentScrollY < lastScrollY || currentScrollY <= fadeThreshold) {
        // Scrolling up or at top - show the card
        setIsVisible(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    // Add scroll listeners to both window and potential containers
    const addScrollListeners = () => {
      window.addEventListener('scroll', handleScroll, { passive: true });
      
      // Also listen to scroll events on the main container
      const mainContainer = document.querySelector('main');
      if (mainContainer) {
        mainContainer.addEventListener('scroll', handleScroll, { passive: true });
      }

      // Listen to scroll on tab content containers
      const tabsContent = document.querySelectorAll('[role="tabpanel"]');
      tabsContent.forEach(container => {
        container.addEventListener('scroll', handleScroll, { passive: true });
      });
    };

    // Small delay to ensure DOM is ready
    const timer = setTimeout(addScrollListeners, 100);
    
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
      
      const mainContainer = document.querySelector('main');
      if (mainContainer) {
        mainContainer.removeEventListener('scroll', handleScroll);
      }

      const tabsContent = document.querySelectorAll('[role="tabpanel"]');
      tabsContent.forEach(container => {
        container.removeEventListener('scroll', handleScroll);
      });
    };
  }, [lastScrollY, fadeThreshold, containerSelector]);

  return (
    <div 
      ref={cardRef}
      className={`transition-all duration-500 ease-in-out transform ${
        isVisible 
          ? 'opacity-100 translate-y-0 pointer-events-auto' 
          : 'opacity-0 translate-y-4 pointer-events-none'
      } ${className}`}
      style={{
        transitionProperty: 'opacity, transform',
        willChange: 'opacity, transform'
      }}
    >
      {children}
    </div>
  );
};

export default ScrollAnimatedCard;
