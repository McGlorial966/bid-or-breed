import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

export const useAuthGuard = () => {
  const { isAuthenticated, profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const requireAuth = (action?: () => void, actionName = "perform this action", requiredRole?: 'general_user' | 'bidder' | 'breeder' | 'admin') => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: `Please sign in to ${actionName}`,
        variant: "destructive",
      });
      navigate('/login');
      return false;
    }

    if (requiredRole && profile?.account_type !== requiredRole) {
      toast({
        title: "Insufficient permissions",
        description: `You need ${requiredRole} access to ${actionName}`,
        variant: "destructive",
      });
      navigate('/');
      return false;
    }
    
    if (action) {
      action();
    }
    return true;
  };

  return { requireAuth, isAuthenticated };
};