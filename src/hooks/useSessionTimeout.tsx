
import { useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';

const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes in milliseconds
const WARNING_TIME = 25 * 60 * 1000; // Show warning at 25 minutes
const ADMIN_SESSION_TIMEOUT = 15 * 60 * 1000; // 15 minutes for admin accounts
const ADMIN_WARNING_TIME = 12 * 60 * 1000; // Show warning at 12 minutes for admins

export const useSessionTimeout = () => {
  const { signOut, isAuthenticated, profile } = useAuth();
  const { toast } = useToast();
  const timeoutRef = useRef<NodeJS.Timeout>();
  const warningRef = useRef<NodeJS.Timeout>();
  const lastActivityRef = useRef<number>(Date.now());

  const resetTimers = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (warningRef.current) {
      clearTimeout(warningRef.current);
    }

    if (!isAuthenticated) return;

    lastActivityRef.current = Date.now();

    // Use shorter timeout for admin accounts
    const isAdmin = profile?.account_type === 'admin';
    const warningTime = isAdmin ? ADMIN_WARNING_TIME : WARNING_TIME;
    const sessionTimeout = isAdmin ? ADMIN_SESSION_TIMEOUT : SESSION_TIMEOUT;
    const warningDuration = sessionTimeout - warningTime;

    // Set warning timer
    warningRef.current = setTimeout(() => {
      const warningMessage = isAdmin 
        ? `Admin session will expire in ${Math.ceil(warningDuration / 60000)} minutes due to inactivity.`
        : "Your session will expire in 5 minutes due to inactivity. Click anywhere to extend.";
      
      toast({
        title: "Session Expiring Soon",
        description: warningMessage,
        duration: warningDuration, // Show for remaining time
        variant: isAdmin ? "destructive" : "default",
      });
    }, warningTime);

    // Set logout timer
    timeoutRef.current = setTimeout(async () => {
      console.warn(`[SECURITY] Session expired for user ${profile?.id} (${profile?.account_type})`);
      toast({
        title: "Session Expired",
        description: isAdmin 
          ? "Admin session expired due to inactivity. Please log in again."
          : "You have been logged out due to inactivity.",
        variant: "destructive",
      });
      await signOut();
    }, sessionTimeout);
  }, [isAuthenticated, signOut, toast]);

  const handleActivity = useCallback(() => {
    if (isAuthenticated) {
      resetTimers();
    }
  }, [isAuthenticated, resetTimers]);

  useEffect(() => {
    if (isAuthenticated) {
      resetTimers();

      // Add event listeners for user activity
      const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
      
      events.forEach(event => {
        document.addEventListener(event, handleActivity, true);
      });

      return () => {
        events.forEach(event => {
          document.removeEventListener(event, handleActivity, true);
        });
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        if (warningRef.current) {
          clearTimeout(warningRef.current);
        }
      };
    }
  }, [isAuthenticated, handleActivity, resetTimers]);

  return {
    extendSession: handleActivity,
    getLastActivity: () => lastActivityRef.current,
  };
};
