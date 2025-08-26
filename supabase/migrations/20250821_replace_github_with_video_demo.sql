-- Replace github_url with video_demo_url in projects table
-- This migration updates the schema to support video demo links instead of GitHub links

-- Add the new video_demo_url column
ALTER TABLE public.projects 
ADD COLUMN video_demo_url text;

-- Copy any existing github_url data to video_demo_url (optional - you can remove this if you don't want to migrate existing data)
-- UPDATE public.projects SET video_demo_url = github_url WHERE github_url IS NOT NULL;

-- Drop the old github_url column
ALTER TABLE public.projects 
DROP COLUMN github_url;

-- Note: This migration replaces the github_url field with video_demo_url
-- The video_demo_url will be used for linking to video demonstrations of projects
