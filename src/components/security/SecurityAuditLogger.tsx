import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Shield, AlertTriangle, Clock, CheckCircle2 } from 'lucide-react';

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
      const timestamp = new Date().toISOString();
      const auditLog = {
        timestamp,
        user_id: event.user_id || user?.id,
        account_type: profile?.account_type,
        event_type: event.event_type,
        details: event.details,
        ip_address: event.ip_address || 'unknown',
        user_agent: event.user_agent || navigator.userAgent,
        severity: event.severity || 'medium',
      };

      // Log to console with structured format
      const logLevel = event.severity === 'critical' ? 'error' : 
                      event.severity === 'high' ? 'warn' : 'info';
      console[logLevel]('[SECURITY AUDIT]', auditLog);

      // Store critical events in database for compliance
      if (['failed_login', 'permission_denied', 'admin_access', 'suspicious_activity'].includes(event.event_type)) {
        // In production, you would create a secure audit table
        // For now, we'll use browser storage for demonstration
        const auditKey = `security_audit_${timestamp}_${event.event_type}`;
        sessionStorage.setItem(auditKey, JSON.stringify(auditLog));
        
        // Clean up old audit logs (keep last 50)
        const keys = Object.keys(sessionStorage).filter(key => key.startsWith('security_audit_'));
        if (keys.length > 50) {
          keys.sort().slice(0, keys.length - 50).forEach(key => {
            sessionStorage.removeItem(key);
          });
        }
      }

      // Send real-time alerts for critical events
      if (event.severity === 'critical') {
        console.error('🚨 CRITICAL SECURITY EVENT DETECTED 🚨', auditLog);
        // In production, this would trigger real-time alerts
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