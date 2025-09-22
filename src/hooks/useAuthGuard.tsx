import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

export const useAuthGuard = () => {
  const { isAuthenticated, profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const requireAuth = (action?: () => void, actionName = "perform this action", requiredRole?: 'general_user' | 'bidder' | 'breeder' | 'admin') => {
    if (!isAuthenticated) {
      // Log security event for failed access attempt
      console.warn(`[SECURITY] Unauthenticated access attempt to: ${actionName}`);
      toast({
        title: "Login Required",
        description: `Please sign in to ${actionName}`,
        variant: "destructive",
      });
      navigate('/login');
      return false;
    }

    if (requiredRole && profile?.account_type !== requiredRole) {
      // Log security event for insufficient permissions
      console.warn(`[SECURITY] Insufficient permissions: User ${profile?.id} (${profile?.account_type}) attempted ${actionName} requiring ${requiredRole}`);
      toast({
        title: "Insufficient permissions",
        description: `You need ${requiredRole} access to ${actionName}`,
        variant: "destructive",
      });
      navigate('/');
      return false;
    }
    
    // Validate admin access more strictly
    if (requiredRole === 'admin') {
      if (!profile?.account_type || profile.account_type !== 'admin') {
        console.error(`[SECURITY] Admin access denied for user ${profile?.id}`);
        toast({
          title: "Access Denied",
          description: "Administrative access required",
          variant: "destructive",
        });
        navigate('/');
        return false;
      }
    }
    
    if (action) {
      action();
    }
    return true;
  };

  return { requireAuth, isAuthenticated };
};