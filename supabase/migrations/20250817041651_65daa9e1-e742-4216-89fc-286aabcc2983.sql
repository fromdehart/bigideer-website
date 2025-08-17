-- Add email columns to ideas and comments tables (nullable for existing records)
ALTER TABLE public.ideas 
ADD COLUMN submitted_by_email text;

ALTER TABLE public.comments 
ADD COLUMN author_email text;

-- Add email validation constraints (only when email is provided)
ALTER TABLE public.ideas 
ADD CONSTRAINT ideas_email_valid 
CHECK (submitted_by_email IS NULL OR submitted_by_email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

ALTER TABLE public.comments 
ADD CONSTRAINT comments_email_valid 
CHECK (author_email IS NULL OR author_email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');