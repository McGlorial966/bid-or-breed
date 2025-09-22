import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface SecurityEvent {
  event_type: 'login' | 'logout' | 'failed_login' | 'admin_access' | 'data_access' | 'permission_denied';
  user_id?: string;
  details?: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
}

export const useSecurityAuditLogger = () => {
  const { user, profile } = useAuth();

  const logSecurityEvent = async (event: SecurityEvent) => {
    try {
      // In a real implementation, this would go to a security audit table
      // For now, we'll use console logging and could extend to send to an audit service
      const auditLog = {
        timestamp: new Date().toISOString(),
        user_id: event.user_id || user?.id,
        account_type: profile?.account_type,
        event_type: event.event_type,
        details: event.details,
        ip_address: event.ip_address || 'unknown',
        user_agent: event.user_agent || navigator.userAgent,
      };

      console.info('[SECURITY AUDIT]', auditLog);

      // For critical events, we could also store in database or send to external service
      if (['failed_login', 'permission_denied', 'admin_access'].includes(event.event_type)) {
        // In production, you might want to store these in a separate audit table
        // or send to a security monitoring service
      }
    } catch (error) {
      console.error('Failed to log security event:', error);
    }
  };

  useEffect(() => {
    // Log login events
    if (user && profile) {
      logSecurityEvent({
        event_type: 'login',
        details: {
          login_method: 'email',
          account_type: profile.account_type,
        }
      });
    }
  }, [user, profile]);

  return { logSecurityEvent };
};

// Hook for components to use
export const SecurityAuditLogger = () => {
  useSecurityAuditLogger();
  return null;
};