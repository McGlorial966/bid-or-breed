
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
              <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center mx-auto">
                <span className="text-bidbreed-purple font-bold text-4xl">B&B</span>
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
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SplashScreen;
