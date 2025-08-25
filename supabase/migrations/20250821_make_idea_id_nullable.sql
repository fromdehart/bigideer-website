-- Make idea_id nullable to allow project comments
-- This is a follow-up to the previous migration that adds project support

-- Make idea_id nullable since comments can now be on projects
ALTER TABLE public.comments 
ALTER COLUMN idea_id DROP NOT NULL;

-- Add constraint to ensure a comment is either on an idea or a project, but not both
ALTER TABLE public.comments 
ADD CONSTRAINT comment_target_check 
CHECK (
  (idea_id IS NOT NULL AND project_id IS NULL) OR 
  (idea_id IS NULL AND project_id IS NOT NULL)
);

-- Note: This migration makes idea_id nullable, which allows project comments to work
-- while maintaining data integrity through the check constraint
