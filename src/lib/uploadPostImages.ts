import { supabase } from '@/integrations/supabase/client';

/**
 * Uploads files to the `community-posts` public bucket under {userId}/{group}/{filename}.
 * Returns the resulting public URLs in the same order as the input files.
 */
export async function uploadPostImages(
  files: File[],
  userId: string,
  group: string = crypto.randomUUID()
): Promise<string[]> {
  if (!files || files.length === 0) return [];

  const urls: string[] = [];

  for (const file of files) {
    const ext = file.name.split('.').pop() || 'bin';
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const path = `${userId}/${group}/${safeName}`;

    const { error } = await supabase.storage
      .from('community-posts')
      .upload(path, file, { cacheControl: '3600', upsert: false });

    if (error) {
      console.error('Upload failed', error);
      throw error;
    }

    const { data } = supabase.storage.from('community-posts').getPublicUrl(path);
    urls.push(data.publicUrl);
  }

  return urls;
}
