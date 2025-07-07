
-- Add verification fields to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verification_status text DEFAULT 'pending';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS business_name text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS tax_id text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS business_registration_number text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS business_address text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS banking_details jsonb;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS breeding_license_number text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS facility_address text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS years_of_experience integer;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS specialization text[];
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS insurance_policy_number text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verification_notes text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS submitted_at timestamp with time zone;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verified_at timestamp with time zone;

-- Create verification_documents table
CREATE TABLE IF NOT EXISTS public.verification_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  document_type text NOT NULL,
  file_name text NOT NULL,
  file_path text NOT NULL,
  file_size bigint,
  mime_type text,
  upload_status text DEFAULT 'uploaded',
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create verification_requests table
CREATE TABLE IF NOT EXISTS public.verification_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  account_type text NOT NULL,
  status text DEFAULT 'pending',
  submitted_data jsonb,
  admin_notes text,
  reviewed_by uuid,
  reviewed_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on new tables
ALTER TABLE public.verification_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for verification_documents
CREATE POLICY "Users can view their own documents" ON public.verification_documents
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own documents" ON public.verification_documents
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own documents" ON public.verification_documents
  FOR UPDATE USING (auth.uid() = user_id);

-- Create RLS policies for verification_requests
CREATE POLICY "Users can view their own verification requests" ON public.verification_requests
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own verification requests" ON public.verification_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own verification requests" ON public.verification_requests
  FOR UPDATE USING (auth.uid() = user_id);

-- Create storage bucket for verification documents
INSERT INTO storage.buckets (id, name, public) 
VALUES ('verification-documents', 'verification-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for verification documents bucket
CREATE POLICY "Users can upload their verification documents" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'verification-documents' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view their own verification documents" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'verification-documents' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update their own verification documents" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'verification-documents' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own verification documents" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'verification-documents' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );
