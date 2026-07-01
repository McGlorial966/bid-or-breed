import { supabase } from '@/integrations/supabase/client';

/**
 * Get or create a 1:1 private chat room between the current user and another user.
 * Returns the room id.
 */
export async function getOrCreateDirectRoom(currentUserId: string, otherUserId: string): Promise<string> {
  if (!currentUserId || !otherUserId) throw new Error('Missing user id');
  if (currentUserId === otherUserId) throw new Error('Cannot start a chat with yourself');

  // Find rooms where current user is a participant
  const { data: myRooms, error: myErr } = await (supabase as any)
    .from('chat_rooms')
    .select('id, chat_participants!inner(user_id)')
    .eq('room_type', 'private')
    .eq('chat_participants.user_id', currentUserId);
  if (myErr) throw myErr;

  for (const room of myRooms || []) {
    const { data: parts } = await (supabase as any)
      .from('chat_participants')
      .select('user_id')
      .eq('room_id', room.id)
      .eq('is_active', true);
    const ids = (parts || []).map((p: any) => p.user_id);
    if (ids.length === 2 && ids.includes(otherUserId)) {
      return room.id as string;
    }
  }

  const { data: newRoom, error: roomErr } = await (supabase as any)
    .from('chat_rooms')
    .insert({ room_type: 'private' })
    .select('id')
    .single();
  if (roomErr) throw roomErr;

  const { error: partErr } = await (supabase as any)
    .from('chat_participants')
    .insert([
      { room_id: newRoom.id, user_id: currentUserId },
      { room_id: newRoom.id, user_id: otherUserId },
    ]);
  if (partErr) throw partErr;

  return newRoom.id as string;
}
