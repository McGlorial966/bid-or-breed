import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

export function useFavoriteAnimal(animalId?: string) {
  const { user } = useAuth();
  const [isFavorited, setIsFavorited] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || !animalId) {
      setIsFavorited(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from('user_favorites')
        .select('id')
        .eq('user_id', user.id)
        .eq('animal_id', animalId)
        .maybeSingle();
      if (!cancelled) setIsFavorited(!!data);
    })();
    return () => {
      cancelled = true;
    };
  }, [user, animalId]);

  const toggle = useCallback(async () => {
    if (!user) {
      toast.error('Please sign in to save favorites');
      return;
    }
    if (!animalId) return;
    setLoading(true);
    try {
      if (isFavorited) {
        const { error } = await supabase
          .from('user_favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('animal_id', animalId);
        if (error) throw error;
        setIsFavorited(false);
        toast.success('Removed from favorites');
      } else {
        const { error } = await supabase
          .from('user_favorites')
          .insert({ user_id: user.id, animal_id: animalId });
        if (error) throw error;
        setIsFavorited(true);
        toast.success('Added to favorites');
      }
    } catch (e) {
      console.error(e);
      toast.error('Failed to update favorites');
    } finally {
      setLoading(false);
    }
  }, [user, animalId, isFavorited]);

  return { isFavorited, toggle, loading };
}
