import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface BidHistoryItem {
  id: string;
  amount: number;
  created_at: string;
  is_auto_bid: boolean;
  bidder: {
    id: string;
    full_name: string;
    profile_image_url: string;
  };
}

export const useBidHistory = (auctionId: string) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['bid-history', auctionId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_auction_bid_history', {
        auction_id_param: auctionId,
      });

      if (error) throw error;
      return (data || []) as unknown as BidHistoryItem[];
    },
    enabled: !!auctionId,
  });

  // Set up real-time subscription for new bids
  useEffect(() => {
    if (!auctionId) return;

    const channel = supabase
      .channel(`auction-${auctionId}-bids`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'bids',
          filter: `auction_id=eq.${auctionId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['bid-history', auctionId] });
          queryClient.invalidateQueries({ queryKey: ['auction-details', auctionId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [auctionId, queryClient]);

  return query;
};

export const usePlaceBid = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const mutation = useMutation({
    mutationFn: async ({
      auctionId,
      amount,
      autoBidLimit,
    }: {
      auctionId: string;
      amount: number;
      autoBidLimit?: number;
    }) => {
      const { data, error } = await supabase.functions.invoke('place-bid', {
        body: {
          auction_id: auctionId,
          amount,
          auto_bid_limit: autoBidLimit,
        },
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error);

      return data;
    },
    onSuccess: (data, variables) => {
      toast({
        title: 'Bid placed successfully!',
        description: `Your bid of $${variables.amount} has been placed.`,
      });
      queryClient.invalidateQueries({ queryKey: ['bid-history', variables.auctionId] });
      queryClient.invalidateQueries({ queryKey: ['auction-details', variables.auctionId] });
      queryClient.invalidateQueries({ queryKey: ['auctions'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to place bid',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const placeBid = async (
    auctionId: string,
    amount: number,
    autoBidLimit?: number
  ) => {
    setIsSubmitting(true);
    try {
      await mutation.mutateAsync({ auctionId, amount, autoBidLimit });
    } finally {
      setIsSubmitting(false);
    }
  };

  return { placeBid, isSubmitting };
};

export const useAuctionDetails = (auctionId: string) => {
  const query = useQuery({
    queryKey: ['auction-details', auctionId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_auction_details', {
        auction_id_param: auctionId,
      });

      if (error) throw error;
      return data;
    },
    enabled: !!auctionId,
  });

  return query;
};
