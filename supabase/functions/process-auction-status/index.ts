import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('Processing auction status updates...');

    const now = new Date().toISOString();

    // Update scheduled auctions to live
    const { data: scheduledToLive, error: scheduledError } = await supabase
      .from('auctions')
      .update({ status: 'live', updated_at: now })
      .eq('status', 'scheduled')
      .lte('start_time', now)
      .select();

    if (scheduledError) {
      console.error('Error updating scheduled auctions:', scheduledError);
    } else {
      console.log(`Updated ${scheduledToLive?.length || 0} auctions from scheduled to live`);
    }

    // Get live auctions that have ended
    const { data: endedAuctions, error: endedError } = await supabase
      .from('auctions')
      .select('id, seller_id, current_bid, animal_id')
      .eq('status', 'live')
      .lte('end_time', now);

    if (endedError) {
      console.error('Error fetching ended auctions:', endedError);
    } else if (endedAuctions && endedAuctions.length > 0) {
      console.log(`Found ${endedAuctions.length} auctions to end`);

      for (const auction of endedAuctions) {
        // Find the winner (highest bidder)
        const { data: highestBid } = await supabase
          .from('bids')
          .select('bidder_id, amount')
          .eq('auction_id', auction.id)
          .eq('status', 'active')
          .order('amount', { ascending: false })
          .limit(1)
          .single();

        const winnerId = highestBid?.bidder_id || null;

        // Update auction status to ended with winner
        const { error: updateError } = await supabase
          .from('auctions')
          .update({ 
            status: 'ended', 
            winner_id: winnerId,
            updated_at: now 
          })
          .eq('id', auction.id);

        if (updateError) {
          console.error(`Error updating auction ${auction.id}:`, updateError);
        } else {
          console.log(`Auction ${auction.id} ended. Winner: ${winnerId || 'none'}`);

          // Create notifications for winner and seller
          if (winnerId) {
            await supabase.from('notifications').insert([
              {
                user_id: winnerId,
                title: 'Congratulations! You won an auction',
                message: `You are the highest bidder with $${auction.current_bid}`,
                type: 'auction_won',
              },
              {
                user_id: auction.seller_id,
                title: 'Your auction has ended',
                message: `Your auction ended with a winning bid of $${auction.current_bid}`,
                type: 'auction_ended',
              },
            ]);
            
            // Check and grant achievements for winner and seller
            console.log(`Checking achievements for winner ${winnerId} and seller ${auction.seller_id}`);
            await supabase.rpc('check_and_grant_achievements', { user_id_param: winnerId });
            await supabase.rpc('check_and_grant_achievements', { user_id_param: auction.seller_id });
          }
        }
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        scheduled_to_live: scheduledToLive?.length || 0,
        ended_auctions: endedAuctions?.length || 0 
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in process-auction-status function:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
