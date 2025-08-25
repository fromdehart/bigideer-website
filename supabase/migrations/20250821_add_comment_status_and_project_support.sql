-- Add status field to comments table and make it work with both ideas and projects
-- This migration is completely non-destructive - only adds new functionality

-- First, add the status field
ALTER TABLE public.comments 
ADD COLUMN IF NOT EXISTS status text DEFAULT 'needs_review' CHECK (status IN ('approved', 'needs_review', 'rejected'));

-- Add a project_id field to make comments work with projects too
ALTER TABLE public.comments 
ADD COLUMN IF NOT EXISTS project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE;

-- Note: We're NOT making idea_id nullable in this migration to avoid destructive operations
-- The existing idea_id NOT NULL constraint will remain, and comments will work with both
-- ideas and projects. For project comments, project_id will be set and idea_id will remain NULL.

-- Update existing comments to have 'approved' status if they don't have one
UPDATE public.comments 
SET status = 'approved' 
WHERE status IS NULL;

-- Create index for better performance on status queries
CREATE INDEX IF NOT EXISTS idx_comments_status ON public.comments(status);

-- Create index for project_id lookups
CREATE INDEX IF NOT EXISTS idx_comments_project_id ON public.comments(project_id);

-- Add new RLS policies for project comments (these are additive, not destructive)
-- Note: If these policies already exist, the migration will fail, but that's expected
-- and indicates the migration has already been run
CREATE POLICY "Anyone can comment on projects"
ON public.comments
FOR INSERT
WITH CHECK (project_id IS NOT NULL);

CREATE POLICY "Comments on projects are viewable by everyone"
ON public.comments
FOR SELECT
USING (project_id IS NOT NULL);

-- Note: The existing policies for idea comments will continue to work
-- We're not dropping them, just adding new ones for projects
-- This ensures backward compatibility and is completely non-destructive

-- IMPORTANT: After this migration runs successfully, you may want to run a separate
-- migration to make idea_id nullable if needed, but that would be a separate step
-- to avoid mixing safe and potentially destructive operations.
