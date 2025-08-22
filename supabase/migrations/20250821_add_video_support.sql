-- Add video_url field to projects table
ALTER TABLE public.projects ADD COLUMN video_url TEXT;

-- Add media_type field to distinguish between image and video
ALTER TABLE public.projects ADD COLUMN media_type TEXT DEFAULT 'image' CHECK (media_type IN ('image', 'video'));

-- Update existing projects to have media_type 'image' if they have image_url
UPDATE public.projects SET media_type = 'image' WHERE image_url IS NOT NULL;

-- Create storage bucket for project media if it doesn't exist
-- Note: This will be handled by the storage setup below
