import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface SecurityEvent {
  event_type: 'login' | 'logout' | 'failed_login' | 'admin_access' | 'data_access' | 'permission_denied' | 'suspicious_activity' | 'password_change' | 'profile_update';
  user_id?: string;
  details?: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
}

export const useSecurityAuditLogger = () => {
  const { user, profile } = useAuth();

  const logSecurityEvent = async (event: SecurityEvent) => {
    try {
      // Use the secure database logging via RPC function
      const { error } = await supabase.rpc('log_security_event', {
        event_type_param: event.event_type,
        user_id_param: event.user_id || user?.id,
        target_user_id_param: event.details?.target_user_id,
        details_param: event.details || {},
        severity_param: event.severity || 'medium',
        ip_address_param: event.ip_address || 'unknown',
        user_agent_param: event.user_agent || navigator.userAgent
      });

      if (error) {
        console.error('[SECURITY] Failed to log audit event:', error);
      }
    } catch (error) {
      console.error('[SECURITY] Failed to log security event:', error);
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