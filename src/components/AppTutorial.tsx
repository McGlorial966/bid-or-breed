import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { X, ArrowRight, ArrowLeft, Star, Heart, Gavel, Users, Wallet, Camera } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TutorialStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  targetElement?: string;
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
  action?: 'highlight' | 'modal' | 'tooltip';
}

interface AppTutorialProps {
  isOpen: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

const AppTutorial: React.FC<AppTutorialProps> = ({ isOpen, onComplete, onSkip }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(isOpen);

  const tutorialSteps: TutorialStep[] = [
    {
      id: 'welcome',
      title: 'Welcome to Bid & Breed! 🎉',
      description: 'Your premier platform for connecting breeders, farmers, and animal enthusiasts. Let\'s take a quick tour of what you can do here.',
      icon: <Heart className="h-6 w-6" />,
      position: 'center',
      action: 'modal'
    },
    {
      id: 'auctions',
      title: 'Live Auctions',
      description: 'Participate in exciting real-time auctions. Bid on quality animals from verified breeders with transparent pricing.',
      icon: <Gavel className="h-6 w-6" />,
      position: 'center',
      action: 'modal'
    },
    {
      id: 'animals',
      title: 'Browse Animals',
      description: 'Explore our extensive catalog of healthy, well-bred animals. Filter by species, breed, location, and more.',
      icon: <Star className="h-6 w-6" />,
      position: 'center',
      action: 'modal'
    },
    {
      id: 'community',
      title: 'Join the Community',
      description: 'Connect with fellow pet lovers, share experiences, and learn from breeding experts in our active community.',
      icon: <Users className="h-6 w-6" />,
      position: 'center',
      action: 'modal'
    },
    {
      id: 'wallet',
      title: 'Digital Wallet',
      description: 'Manage your finances securely with our built-in digital wallet. Track transactions and add funds easily.',
      icon: <Wallet className="h-6 w-6" />,
      position: 'center',
      action: 'modal'
    },
    {
      id: 'picture-search',
      title: 'Picture Search',
      description: 'Upload photos to find similar animals using our advanced image recognition technology.',
      icon: <Camera className="h-6 w-6" />,
      position: 'center',
      action: 'modal'
    },
    {
      id: 'get-started',
      title: 'Ready to Get Started!',
      description: 'You\'re all set! Start exploring, bidding, and connecting with the Bid & Breed community.',
      icon: <Heart className="h-6 w-6" />,
      position: 'center',
      action: 'modal'
    }
  ];

  useEffect(() => {
    setIsVisible(isOpen);
  }, [isOpen]);

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    setIsVisible(false);
    onComplete();
  };

  const handleSkip = () => {
    setIsVisible(false);
    onSkip();
  };

  const currentStepData = tutorialSteps[currentStep];
  const progress = ((currentStep + 1) / tutorialSteps.length) * 100;

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
        >
          <Card className="w-full max-w-lg mx-auto">
            <CardHeader className="relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {currentStepData.icon}
                  <Badge variant="secondary">
                    {currentStep + 1} of {tutorialSteps.length}
                  </Badge>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSkip}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Progress bar */}
              <div className="w-full bg-muted rounded-full h-2 mt-4">
                <motion.div
                  className="bg-primary h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              
              <CardTitle className="text-xl mt-4">{currentStepData.title}</CardTitle>
            </CardHeader>
            
            <CardContent className="space-y-6">
              <CardDescription className="text-base leading-relaxed">
                {currentStepData.description}
              </CardDescription>
              
              {/* Feature preview based on step */}
              {currentStep === 1 && (
                <div className="bg-muted/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">Live Auction Example</span>
                    <Badge className="bg-green-500 text-white">LIVE</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    "Golden Retriever Puppy - Current Bid: $800"
                  </p>
                </div>
              )}
              
              {currentStep === 2 && (
                <div className="bg-muted/50 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Star className="h-4 w-4 text-yellow-500" />
                    <span className="font-medium">Premium Animals</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Browse verified, health-checked animals from trusted breeders
                  </p>
                </div>
              )}
              
              {currentStep === 3 && (
                <div className="bg-muted/50 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Users className="h-4 w-4 text-blue-500" />
                    <span className="font-medium">Active Community</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Join discussions, share photos, and get expert advice
                  </p>
                </div>
              )}
              
              <div className="flex justify-between items-center pt-4">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentStep === 0}
                  className="flex items-center space-x-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Previous</span>
                </Button>
                
                <div className="flex space-x-2">
                  <Button variant="ghost" onClick={handleSkip}>
                    Skip Tour
                  </Button>
                  <Button onClick={handleNext} className="flex items-center space-x-2">
                    <span>{currentStep === tutorialSteps.length - 1 ? 'Get Started' : 'Next'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AppTutorial;