import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useEffect } from 'react';

export interface Auction {
  id: string;
  animal_id: string;
  seller_id: string;
  starting_price: number;
  current_bid: number;
  bid_increment: number;
  start_time: string;
  end_time: string;
  status: 'scheduled' | 'live' | 'ended';
  winner_id: string | null;
  animal: {
    id: string;
    name: string;
    species: string;
    breed: string;
    age_months: number;
    description: string;
  };
  seller: {
    id: string;
    full_name: string;
    profile_image_url: string;
  };
  bid_count: number;
  is_watching: boolean;
}

interface UseAuctionsOptions {
  status?: string;
  searchTerm?: string;
  bidRange?: [number, number];
  timeFilter?: string;
  watchedOnly?: boolean;
}

export const useAuctions = (options: UseAuctionsOptions = {}) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['auctions', options],
    queryFn: async () => {
      let query = supabase
        .from('auctions')
        .select(`
          *,
          animal:animals(
            id, name, species, breed, age_months, description
          ),
          seller:profiles!auctions_seller_id_fkey(
            id, full_name, profile_image_url
          )
        `)
        .order('created_at', { ascending: false });

      // Apply status filter
      if (options.status && options.status !== 'all') {
        if (options.status === 'watching') {
          // Get watched auction IDs first
          const { data: watchedAuctions } = await supabase
            .from('auction_watchers')
            .select('auction_id')
            .eq('user_id', (await supabase.auth.getUser()).data.user?.id || '');
          
          const watchedIds = watchedAuctions?.map(w => w.auction_id) || [];
          if (watchedIds.length > 0) {
            query = query.in('id', watchedIds);
          } else {
            return [];
          }
        } else {
          query = query.eq('status', options.status);
        }
      }

      // Apply bid range filter
      if (options.bidRange) {
        query = query
          .gte('current_bid', options.bidRange[0])
          .lte('current_bid', options.bidRange[1]);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Get bid counts and watch status for each auction
      const auctionsWithDetails = await Promise.all(
        (data || []).map(async (auction) => {
          const { data: bidHistory } = await supabase.rpc('get_auction_bid_history', {
            auction_id_param: auction.id,
          });

          const { data: watchData } = await supabase
            .from('auction_watchers')
            .select('id')
            .eq('auction_id', auction.id)
            .eq('user_id', (await supabase.auth.getUser()).data.user?.id || '')
            .single();

          return {
            ...auction,
            animal: Array.isArray(auction.animal) ? auction.animal[0] : auction.animal,
            seller: Array.isArray(auction.seller) ? auction.seller[0] : auction.seller,
            bid_count: Array.isArray(bidHistory) ? bidHistory.length : 0,
            is_watching: !!watchData,
          };
        })
      );

      // Apply search filter
      let filtered = auctionsWithDetails;
      if (options.searchTerm) {
        const term = options.searchTerm.toLowerCase();
        filtered = filtered.filter(
          (auction) =>
            auction.animal?.name?.toLowerCase().includes(term) ||
            auction.animal?.breed?.toLowerCase().includes(term) ||
            auction.seller?.full_name?.toLowerCase().includes(term)
        );
      }

      // Apply time filter
      if (options.timeFilter && options.timeFilter !== 'all') {
        const now = new Date();
        filtered = filtered.filter((auction) => {
          const endTime = new Date(auction.end_time);
          const hoursRemaining = (endTime.getTime() - now.getTime()) / (1000 * 60 * 60);

          switch (options.timeFilter) {
            case '<1h':
              return hoursRemaining < 1;
            case '1-24h':
              return hoursRemaining >= 1 && hoursRemaining < 24;
            case '>24h':
              return hoursRemaining >= 24;
            default:
              return true;
          }
        });
      }

      return filtered as Auction[];
    },
  });

  // Set up real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('auctions-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'auctions',
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['auctions'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  return query;
};

export const useToggleWatch = () => {
  const queryClient = useQueryClient();

  const toggleWatch = async (auctionId: string, isWatching: boolean) => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) throw new Error('Not authenticated');

    if (isWatching) {
      const { error } = await supabase
        .from('auction_watchers')
        .delete()
        .eq('auction_id', auctionId)
        .eq('user_id', user.id);

      if (error) throw error;
    } else {
      const { error } = await supabase
        .from('auction_watchers')
        .insert({ auction_id: auctionId, user_id: user.id });

      if (error) throw error;
    }

    queryClient.invalidateQueries({ queryKey: ['auctions'] });
  };

  return { toggleWatch };
};
