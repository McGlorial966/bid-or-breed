import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

interface BidderStats {
  activeBids: number;
  totalSpent: number;
  auctionsWon: number;
  successRate: number;
}

interface BreederStats {
  activeListings: number;
  totalEarnings: number;
  totalViews: number;
  conversionRate: number;
}

interface RecentBid {
  id: string;
  animalName: string;
  amount: number;
  status: 'winning' | 'outbid' | 'won' | 'lost';
  timeLeft?: string;
  auctionId: string;
}

interface MyListing {
  id: string;
  name: string;
  status: string;
  price: number;
  views: number;
  inquiries: number;
}

export const useBidderDashboardStats = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<BidderStats>({
    activeBids: 0,
    totalSpent: 0,
    auctionsWon: 0,
    successRate: 0
  });
  const [recentBids, setRecentBids] = useState<RecentBid[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    const fetchStats = async () => {
      setIsLoading(true);
      
      try {
        // Fetch active bids count
        const { count: activeBidsCount } = await supabase
          .from('bids')
          .select('id', { count: 'exact', head: true })
          .eq('bidder_id', user.id)
          .eq('status', 'active');

        // Fetch auctions won
        const { data: wonAuctions, count: auctionsWonCount } = await supabase
          .from('auctions')
          .select('current_bid', { count: 'exact' })
          .eq('winner_id', user.id)
          .eq('status', 'completed');

        // Calculate total spent (sum of winning bids)
        const totalSpent = wonAuctions?.reduce((sum, auction) => sum + (auction.current_bid || 0), 0) || 0;

        // Fetch total bids placed
        const { count: totalBidsCount } = await supabase
          .from('bids')
          .select('id', { count: 'exact', head: true })
          .eq('bidder_id', user.id);

        // Calculate success rate
        const successRate = totalBidsCount && totalBidsCount > 0 
          ? Math.round((auctionsWonCount || 0) / totalBidsCount * 100) 
          : 0;

        setStats({
          activeBids: activeBidsCount || 0,
          totalSpent,
          auctionsWon: auctionsWonCount || 0,
          successRate
        });

        // Fetch recent bids with auction details
        const { data: recentBidsData } = await supabase
          .from('bids')
          .select(`
            id,
            amount,
            status,
            created_at,
            auction_id,
            auctions!inner (
              id,
              current_bid,
              status,
              end_time,
              winner_id,
              animals!inner (
                name
              )
            )
          `)
          .eq('bidder_id', user.id)
          .order('created_at', { ascending: false })
          .limit(5);

        if (recentBidsData) {
          const formattedBids: RecentBid[] = recentBidsData.map((bid: any) => {
            const auction = bid.auctions;
            let bidStatus: RecentBid['status'] = 'outbid';
            
            if (auction.status === 'completed') {
              bidStatus = auction.winner_id === user.id ? 'won' : 'lost';
            } else if (auction.status === 'live') {
              bidStatus = bid.amount >= auction.current_bid ? 'winning' : 'outbid';
            }

            const endTime = new Date(auction.end_time);
            const now = new Date();
            const diff = endTime.getTime() - now.getTime();
            let timeLeft: string | undefined;
            
            if (diff > 0 && auction.status === 'live') {
              const hours = Math.floor(diff / (1000 * 60 * 60));
              const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
              timeLeft = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
            }

            return {
              id: bid.id,
              animalName: auction.animals?.name || 'Unknown',
              amount: bid.amount,
              status: bidStatus,
              timeLeft,
              auctionId: auction.id
            };
          });

          setRecentBids(formattedBids);
        }
      } catch (error) {
        console.error('Error fetching bidder dashboard stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [user?.id]);

  return { stats, recentBids, isLoading };
};

export const useBreederDashboardStats = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<BreederStats>({
    activeListings: 0,
    totalEarnings: 0,
    totalViews: 0,
    conversionRate: 0
  });
  const [myListings, setMyListings] = useState<MyListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [version, setVersion] = useState(0);

  const refresh = () => setVersion((v) => v + 1);

  useEffect(() => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    const fetchStats = async () => {
      setIsLoading(true);
      
      try {
        // Fetch active listings count
        const { count: activeListingsCount } = await supabase
          .from('animals')
          .select('id', { count: 'exact', head: true })
          .eq('breeder_id', user.id)
          .eq('status', 'available');

        // Fetch all animals for views calculation
        const { data: allAnimals } = await supabase
          .from('animals')
          .select('views_count')
          .eq('breeder_id', user.id);

        const totalViews = allAnimals?.reduce((sum, animal) => sum + (animal.views_count || 0), 0) || 0;

        // Fetch completed auctions (sales) for this breeder
        const { data: completedAuctions } = await supabase
          .from('auctions')
          .select('current_bid')
          .eq('seller_id', user.id)
          .eq('status', 'completed');

        const totalEarnings = completedAuctions?.reduce((sum, auction) => sum + (auction.current_bid || 0), 0) || 0;

        // Fetch total animals listed
        const { count: totalListedCount } = await supabase
          .from('animals')
          .select('id', { count: 'exact', head: true })
          .eq('breeder_id', user.id);

        // Calculate conversion rate (sold vs total listed)
        const soldCount = completedAuctions?.length || 0;
        const conversionRate = totalListedCount && totalListedCount > 0
          ? Math.round(soldCount / totalListedCount * 100)
          : 0;

        setStats({
          activeListings: activeListingsCount || 0,
          totalEarnings,
          totalViews,
          conversionRate
        });

        // Fetch recent listings with inquiries count
        const { data: listingsData } = await supabase
          .from('animals')
          .select(`
            id,
            name,
            status,
            price,
            views_count
          `)
          .eq('breeder_id', user.id)
          .order('created_at', { ascending: false })
          .limit(20);

        if (listingsData) {
          const listingsWithInquiries = await Promise.all(
            listingsData.map(async (listing) => {
              const { count } = await supabase
                .from('inquiries')
                .select('id', { count: 'exact', head: true })
                .eq('animal_id', listing.id);

              return {
                id: listing.id,
                name: listing.name,
                status: listing.status || 'available',
                price: listing.price || 0,
                views: listing.views_count || 0,
                inquiries: count || 0
              };
            })
          );

          setMyListings(listingsWithInquiries);
        }
      } catch (error) {
        console.error('Error fetching breeder dashboard stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [user?.id, version]);

  return { stats, myListings, isLoading, refresh };
};
