import { useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

export const useProfileViewTracking = (profileId: string) => {
  const { user } = useAuth();
  const hasTracked = useRef(false);
  
  useEffect(() => {
    // Only track once per component mount
    // Only track if viewing someone else's profile
    if (hasTracked.current || !user || user.id === profileId) {
      return;
    }

    const logProfileView = async () => {
      try {
        const { error } = await supabase.from('profile_views').insert({
          profile_id: profileId,
          viewer_id: user.id
        });
        
        if (error) {
          // Ignore duplicate key errors (user already viewed recently)
          if (!error.message.includes('duplicate')) {
            console.error('Error logging profile view:', error);
          }
        } else {
          hasTracked.current = true;
        }
      } catch (err) {
        console.error('Error logging profile view:', err);
      }
    };
    
    logProfileView();
  }, [profileId, user?.id]);
};
