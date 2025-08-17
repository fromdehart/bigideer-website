-- Add email columns to ideas and comments tables
ALTER TABLE public.ideas 
ADD COLUMN submitted_by_email text NOT NULL DEFAULT '';

ALTER TABLE public.comments 
ADD COLUMN author_email text NOT NULL DEFAULT '';

-- Add email validation constraints
ALTER TABLE public.ideas 
ADD CONSTRAINT ideas_email_valid 
CHECK (submitted_by_email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

ALTER TABLE public.comments 
ADD CONSTRAINT comments_email_valid 
CHECK (author_email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');