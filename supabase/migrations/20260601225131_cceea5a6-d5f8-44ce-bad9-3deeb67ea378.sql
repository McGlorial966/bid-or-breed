
-- 1. Atomic view counter RPC
CREATE OR REPLACE FUNCTION public.increment_animal_views(p_animal_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.animals SET views_count = COALESCE(views_count, 0) + 1 WHERE id = p_animal_id;
$$;
GRANT EXECUTE ON FUNCTION public.increment_animal_views(uuid) TO anon, authenticated;

-- 2. Favorite breeders
CREATE TABLE IF NOT EXISTS public.user_favorite_breeders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  breeder_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, breeder_id)
);
GRANT SELECT, INSERT, DELETE ON public.user_favorite_breeders TO authenticated;
GRANT ALL ON public.user_favorite_breeders TO service_role;
ALTER TABLE public.user_favorite_breeders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own favorite breeders"
  ON public.user_favorite_breeders FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3. Allow inquiries without a specific animal (breeder-profile contact)
ALTER TABLE public.inquiries ALTER COLUMN animal_id DROP NOT NULL;

-- 4. Animal images column
ALTER TABLE public.animals ADD COLUMN IF NOT EXISTS images text[] NOT NULL DEFAULT '{}';

-- 5. Storage bucket for animal images
INSERT INTO storage.buckets (id, name, public)
VALUES ('animal-images', 'animal-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Animal images public read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'animal-images');

CREATE POLICY "Breeders upload to own animal folder"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'animal-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Breeders update own animal files"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'animal-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Breeders delete own animal files"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'animal-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
