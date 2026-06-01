import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface BreederListItem {
  id: string;
  name: string;
  location: string;
  specialty: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  image: string;
  description: string;
  certifications: string[];
  activeListings: number;
  city?: string | null;
  state?: string | null;
}

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1582562124811-c09040d0a901';

export function useBreeders() {
  const [breeders, setBreeders] = useState<BreederListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const { data: profiles, error } = await supabase
          .from('profiles')
          .select('id, full_name, business_name, bio, city, state, profile_image_url, verification_status, account_type')
          .in('account_type', ['breeder', 'company']);
        if (error) throw error;

        const ids = (profiles || []).map((p: any) => p.id);
        const counts: Record<string, number> = {};
        if (ids.length) {
          const { data: animals } = await supabase
            .from('animals')
            .select('breeder_id')
            .eq('status', 'available')
            .in('breeder_id', ids);
          (animals || []).forEach((a: any) => {
            counts[a.breeder_id] = (counts[a.breeder_id] || 0) + 1;
          });
        }

        const mapped: BreederListItem[] = (profiles || []).map((p: any) => ({
          id: p.id,
          name: p.business_name || p.full_name || 'Unnamed Breeder',
          location: [p.city, p.state].filter(Boolean).join(', ') || 'Location not specified',
          specialty: 'Verified Breeder',
          rating: 0,
          reviewCount: 0,
          verified: p.verification_status === 'verified',
          image: p.profile_image_url || FALLBACK_IMG,
          description: p.bio || 'No bio provided yet.',
          certifications: p.verification_status === 'verified' ? ['Verified'] : [],
          activeListings: counts[p.id] || 0,
          city: p.city,
          state: p.state,
        }));
        if (!cancelled) setBreeders(mapped);
      } catch (e) {
        console.error('useBreeders error', e);
        if (!cancelled) setBreeders([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return { breeders, loading };
}
