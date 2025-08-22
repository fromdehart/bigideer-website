-- Fix null values in existing projects to prevent frontend errors

-- Ensure tags is never null (default to empty array)
UPDATE public.projects 
SET tags = ARRAY[]::text[] 
WHERE tags IS NULL;

-- Ensure media_type is never null (default to 'image')
UPDATE public.projects 
SET media_type = 'image' 
WHERE media_type IS NULL;

-- Ensure video_url is never null (default to empty string)
UPDATE public.projects 
SET video_url = '' 
WHERE video_url IS NULL;

-- Add NOT NULL constraints to prevent future null values
ALTER TABLE public.projects ALTER COLUMN tags SET NOT NULL;
ALTER TABLE public.projects ALTER COLUMN media_type SET NOT NULL;
ALTER TABLE public.projects ALTER COLUMN video_url SET NOT NULL;

-- Set default values for new rows
ALTER TABLE public.projects ALTER COLUMN tags SET DEFAULT ARRAY[]::text[];
ALTER TABLE public.projects ALTER COLUMN media_type SET DEFAULT 'image';
ALTER TABLE public.projects ALTER COLUMN video_url SET DEFAULT '';
