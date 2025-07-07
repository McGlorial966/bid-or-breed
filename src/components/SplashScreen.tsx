
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Gavel } from 'lucide-react';

interface SplashScreenProps {
  onComplete?: () => void;
}

const SplashScreen = ({ onComplete }: SplashScreenProps) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      if (onComplete) onComplete();
    }, 2500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-bidbreed-purple z-50">
      <div className="text-center">
        <div className="mb-8">
          <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center mx-auto">
            <span className="text-bidbreed-purple font-bold text-4xl">B&B</span>
          </div>
          <h1 className="text-4xl font-bold text-white mt-4">Bid & Breed</h1>
          <p className="text-white/90 mt-2">Connect. Bid. Breed. Succeed.</p>
        </div>
        
        {isLoading && (
          <motion.div 
            animate={{ 
              rotate: [0, -45, 0],
              y: [0, -10, 0]
            }}
            transition={{ 
              repeat: Infinity, 
              duration: 1.5,
              ease: "easeInOut" 
            }}
            className="flex justify-center items-center text-white"
          >
            <Gavel size={48} />
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default SplashScreen;
