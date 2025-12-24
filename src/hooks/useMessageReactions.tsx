import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

interface ReactionData {
  emoji: string;
  count: number;
  users: string[];
  hasReacted: boolean;
}

export const useMessageReactions = (messageId: string) => {
  const { user } = useAuth();
  const [reactions, setReactions] = useState<ReactionData[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchReactions = useCallback(async () => {
    if (!messageId) return;

    try {
      const { data, error } = await (supabase as any)
        .from('message_reactions')
        .select('emoji, user_id')
        .eq('message_id', messageId);

      if (error) throw error;

      // Get unique user IDs
      const userIds = [...new Set(data.map((r: any) => r.user_id))];
      
      // Fetch user profiles
      const { data: profiles } = await (supabase as any)
        .from('profiles')
        .select('id, full_name')
        .in('id', userIds);

      const profileMap = new Map<string, string>(profiles?.map((p: any) => [p.id, p.full_name]) || []);

      // Group reactions by emoji
      const reactionMap = new Map<string, { userIds: string[]; userNames: string[] }>();
      
      data.forEach((reaction: any) => {
        if (!reactionMap.has(reaction.emoji)) {
          reactionMap.set(reaction.emoji, { userIds: [], userNames: [] });
        }
        const entry = reactionMap.get(reaction.emoji)!;
        entry.userIds.push(reaction.user_id);
        entry.userNames.push(profileMap.get(reaction.user_id) || 'Unknown');
      });

      const formattedReactions: ReactionData[] = [];
      reactionMap.forEach((value, emoji) => {
        formattedReactions.push({
          emoji,
          count: value.userIds.length,
          users: value.userNames,
          hasReacted: user ? value.userIds.includes(user.id) : false,
        });
      });

      setReactions(formattedReactions);
    } catch (error) {
      console.error('Error fetching reactions:', error);
    }
  }, [messageId, user]);

  useEffect(() => {
    fetchReactions();

    // Subscribe to reaction changes
    const channel = supabase
      .channel(`reactions-${messageId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'message_reactions',
        filter: `message_id=eq.${messageId}`,
      }, () => {
        fetchReactions();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [messageId, fetchReactions]);

  const toggleReaction = async (emoji: string) => {
    if (!user || loading) return;

    setLoading(true);
    try {
      const hasReacted = reactions.find((r) => r.emoji === emoji)?.hasReacted;

      if (hasReacted) {
        // Remove reaction
        await (supabase as any)
          .from('message_reactions')
          .delete()
          .eq('message_id', messageId)
          .eq('user_id', user.id)
          .eq('emoji', emoji);
      } else {
        // Add reaction
        await (supabase as any)
          .from('message_reactions')
          .insert({
            message_id: messageId,
            user_id: user.id,
            emoji,
          });
      }

      // Refresh reactions
      await fetchReactions();
    } catch (error) {
      console.error('Error toggling reaction:', error);
    } finally {
      setLoading(false);
    }
  };

  return { reactions, toggleReaction, loading };
};

export default useMessageReactions;
