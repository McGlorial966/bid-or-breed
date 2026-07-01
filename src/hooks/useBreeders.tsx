import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface BreederListItem {
  id: string;              // user_id (owner)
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
        const { data: bps, error } = await supabase
          .from('business_profiles')
          .select('*')
          .eq('business_type', 'breeder')
          .eq('is_active', true);
        if (error) throw error;

        const ownerIds = (bps || []).map((b: any) => b.user_id);
        let ownerProfiles: Record<string, any> = {};
        if (ownerIds.length) {
          const { data: profs } = await supabase
            .from('profiles')
            .select('id, full_name, profile_image_url, city, state, verification_status')
            .in('id', ownerIds);
          (profs || []).forEach((p: any) => { ownerProfiles[p.id] = p; });
        }

        const counts: Record<string, number> = {};
        if (ownerIds.length) {
          const { data: animals } = await supabase
            .from('animals')
            .select('breeder_id')
            .eq('status', 'available')
            .in('breeder_id', ownerIds);
          (animals || []).forEach((a: any) => {
            counts[a.breeder_id] = (counts[a.breeder_id] || 0) + 1;
          });
        }

        const mapped: BreederListItem[] = (bps || []).map((b: any) => {
          const p = ownerProfiles[b.user_id] || {};
          const location =
            [p.city, p.state].filter(Boolean).join(', ') ||
            b.business_address ||
            'Location not specified';
          const specialty =
            (b.specializations && b.specializations[0]) ||
            (b.available_breeds && b.available_breeds[0]) ||
            'Verified Breeder';
          return {
            id: b.user_id,
            name: b.business_name || p.full_name || 'Unnamed Breeder',
            location,
            specialty,
            rating: 0,
            reviewCount: 0,
            verified: p.verification_status === 'verified',
            image: b.business_logo_url || p.profile_image_url || FALLBACK_IMG,
            description: b.business_description || 'No description provided yet.',
            certifications: [
              ...(p.verification_status === 'verified' ? ['Verified'] : []),
              ...(b.years_in_business ? [`${b.years_in_business}+ yrs`] : []),
            ],
            activeListings: counts[b.user_id] || 0,
            city: p.city,
            state: p.state,
          };
        });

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
