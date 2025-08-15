-- Fix function search path security issue
CREATE OR REPLACE FUNCTION update_idea_upvotes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  UPDATE public.ideas 
  SET upvotes = (
    SELECT COUNT(*) FROM public.votes WHERE idea_id = NEW.idea_id
  )
  WHERE id = NEW.idea_id;
  RETURN NEW;
END;
$$;