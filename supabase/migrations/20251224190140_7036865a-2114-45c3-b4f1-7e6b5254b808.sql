-- Add attachment support to chat_messages
ALTER TABLE chat_messages ADD COLUMN IF NOT EXISTS attachments JSONB DEFAULT '[]';

-- Add reply threading support
ALTER TABLE chat_messages ADD COLUMN IF NOT EXISTS reply_to_id UUID REFERENCES chat_messages(id);

-- Add last_read_at for unread tracking
ALTER TABLE chat_participants ADD COLUMN IF NOT EXISTS last_read_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE chat_participants ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'member';

-- Add group chat fields to chat_rooms
ALTER TABLE chat_rooms ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE chat_rooms ADD COLUMN IF NOT EXISTS created_by UUID;
ALTER TABLE chat_rooms ADD COLUMN IF NOT EXISTS group_avatar_url TEXT;
ALTER TABLE chat_rooms ADD COLUMN IF NOT EXISTS max_participants INTEGER DEFAULT 50;

-- Create message_reactions table
CREATE TABLE IF NOT EXISTS message_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES chat_messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  emoji TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(message_id, user_id, emoji)
);

-- Enable RLS on message_reactions
ALTER TABLE message_reactions ENABLE ROW LEVEL SECURITY;

-- RLS policies for message_reactions
CREATE POLICY "Users can view reactions in their rooms"
  ON message_reactions FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM chat_messages cm
    JOIN chat_participants cp ON cm.room_id = cp.room_id
    WHERE cm.id = message_reactions.message_id
    AND cp.user_id = auth.uid()
    AND cp.is_active = true
  ));

CREATE POLICY "Users can add reactions"
  ON message_reactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove their reactions"
  ON message_reactions FOR DELETE
  USING (auth.uid() = user_id);

-- Create chat-attachments storage bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('chat-attachments', 'chat-attachments', false, 10485760)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for chat attachments
CREATE POLICY "Users can upload chat attachments"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'chat-attachments' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can view chat attachments"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'chat-attachments' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete own chat attachments"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'chat-attachments' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Function to get unread message count
CREATE OR REPLACE FUNCTION get_unread_count(room_id_param UUID, user_id_param UUID)
RETURNS INTEGER AS $$
  SELECT COUNT(*)::INTEGER
  FROM chat_messages cm
  JOIN chat_participants cp ON cp.room_id = cm.room_id AND cp.user_id = user_id_param
  WHERE cm.room_id = room_id_param
    AND cm.created_at > COALESCE(cp.last_read_at, '1970-01-01'::timestamptz)
    AND cm.sender_id != user_id_param
    AND cm.is_deleted = false;
$$ LANGUAGE sql SECURITY DEFINER;

-- Function to mark messages as read
CREATE OR REPLACE FUNCTION mark_messages_read(room_id_param UUID)
RETURNS void AS $$
BEGIN
  UPDATE chat_participants 
  SET last_read_at = now()
  WHERE room_id = room_id_param AND user_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to notify on new messages
CREATE OR REPLACE FUNCTION notify_new_message()
RETURNS TRIGGER AS $$
DECLARE
  participant RECORD;
  sender_name TEXT;
BEGIN
  SELECT full_name INTO sender_name FROM profiles WHERE id = NEW.sender_id;
  
  FOR participant IN 
    SELECT user_id FROM chat_participants 
    WHERE room_id = NEW.room_id AND user_id != NEW.sender_id AND is_active = true
  LOOP
    INSERT INTO notifications (user_id, title, message, type)
    VALUES (
      participant.user_id,
      'New Message',
      COALESCE(sender_name, 'Someone') || ': ' || LEFT(NEW.content, 50),
      'message'
    );
  END LOOP;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS on_new_message ON chat_messages;
CREATE TRIGGER on_new_message
  AFTER INSERT ON chat_messages
  FOR EACH ROW EXECUTE FUNCTION notify_new_message();

-- Create index for faster reaction lookups
CREATE INDEX IF NOT EXISTS idx_message_reactions_message_id ON message_reactions(message_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_reply_to ON chat_messages(reply_to_id);