import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface TutorialContextType {
  showTutorial: boolean;
  startTutorial: () => void;
  completeTutorial: () => void;
  skipTutorial: () => void;
}

const TutorialContext = createContext<TutorialContextType | null>(null);

export const useTutorial = () => {
  const context = useContext(TutorialContext);
  if (!context) {
    throw new Error('useTutorial must be used within TutorialProvider');
  }
  return context;
};

interface TutorialProviderProps {
  children: React.ReactNode;
}

export const TutorialProvider: React.FC<TutorialProviderProps> = ({ children }) => {
  const [showTutorial, setShowTutorial] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    checkTutorialStatus();
  }, []);

  const checkTutorialStatus = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        // Check if user has completed tutorial
        const tutorialCompleted = localStorage.getItem(`tutorial_completed_${user.id}`);
        const accountCreated = new Date(user.created_at);
        const now = new Date();
        const daysSinceCreation = Math.floor((now.getTime() - accountCreated.getTime()) / (1000 * 60 * 60 * 24));
        
        // Show tutorial for new users (created within last 7 days) who haven't completed it
        if (!tutorialCompleted && daysSinceCreation <= 7) {
          // Small delay to let the page load
          setTimeout(() => {
            setShowTutorial(true);
          }, 1500);
        }
      }
    } catch (error) {
      console.error('Error checking tutorial status:', error);
    }
  };

  const startTutorial = () => {
    setShowTutorial(true);
  };

  const completeTutorial = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        localStorage.setItem(`tutorial_completed_${user.id}`, 'true');
        setShowTutorial(false);
        
        toast({
          title: "Welcome to Bid & Breed!",
          description: "You're all set to start exploring our platform.",
        });
      }
    } catch (error) {
      console.error('Error completing tutorial:', error);
    }
  };

  const skipTutorial = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        localStorage.setItem(`tutorial_completed_${user.id}`, 'true');
        setShowTutorial(false);
        
        toast({
          title: "Tutorial Skipped",
          description: "You can always restart the tutorial from your profile settings.",
        });
      }
    } catch (error) {
      console.error('Error skipping tutorial:', error);
    }
  };

  const value = {
    showTutorial,
    startTutorial,
    completeTutorial,
    skipTutorial
  };

  return (
    <TutorialContext.Provider value={value}>
      {children}
    </TutorialContext.Provider>
  );
};