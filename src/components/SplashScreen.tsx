
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gavel } from 'lucide-react';

interface SplashScreenProps {
  isVisible: boolean;
  onComplete?: () => void;
}

const SplashScreen = ({ isVisible, onComplete }: SplashScreenProps) => {

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div 
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 flex flex-col items-center justify-center bg-bidbreed-purple z-[9999]"
        >
          <div className="text-center">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="mb-8"
            >
              <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center mx-auto shadow-lg overflow-hidden">
                <img src="/lovable-uploads/2f7aa9ba-6a0c-4911-9913-6a66835fc834.png" alt="Bid & Breed logo" className="w-full h-full object-cover select-none rounded-full" loading="eager" />
              </div>
              <h1 className="text-4xl font-bold text-white mt-4">Bid & Breed</h1>
              <p className="text-white/90 mt-2">Connect. Bid. Breed. Succeed.</p>
            </motion.div>
            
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
          </div>
          
          {/* Company Attribution */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.5 }}
            className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          >
            <p className="text-white/80 text-sm font-medium">
              From Central Data Point
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SplashScreen;
