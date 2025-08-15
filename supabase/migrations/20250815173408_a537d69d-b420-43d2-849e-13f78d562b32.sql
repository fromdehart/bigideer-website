-- Create projects table for showcasing creative work
CREATE TABLE public.projects (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT,
  demo_url TEXT,
  github_url TEXT,
  tags TEXT[],
  featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create ideas table for community submissions
CREATE TABLE public.ideas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  submitted_by TEXT NOT NULL, -- Simple name field, no auth required
  upvotes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create votes table to track upvotes (simple IP-based voting)
CREATE TABLE public.votes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  idea_id UUID NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  voter_ip TEXT NOT NULL, -- Simple IP-based voting
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(idea_id, voter_ip)
);

-- Create comments table for idea discussions
CREATE TABLE public.comments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  idea_id UUID NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security (public read access)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Projects are viewable by everyone" 
ON public.projects FOR SELECT 
USING (true);

CREATE POLICY "Ideas are viewable by everyone" 
ON public.ideas FOR SELECT 
USING (true);

CREATE POLICY "Anyone can create ideas" 
ON public.ideas FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can vote" 
ON public.votes FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Votes are viewable by everyone" 
ON public.votes FOR SELECT 
USING (true);

CREATE POLICY "Anyone can comment" 
ON public.comments FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Comments are viewable by everyone" 
ON public.comments FOR SELECT 
USING (true);

-- Create function to update upvote counts
CREATE OR REPLACE FUNCTION update_idea_upvotes()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.ideas 
  SET upvotes = (
    SELECT COUNT(*) FROM public.votes WHERE idea_id = NEW.idea_id
  )
  WHERE id = NEW.idea_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update upvote counts
CREATE TRIGGER update_upvotes_on_vote
  AFTER INSERT ON public.votes
  FOR EACH ROW
  EXECUTE FUNCTION update_idea_upvotes();

-- Insert some sample projects
INSERT INTO public.projects (title, description, tags, featured) VALUES
('Mood Color Generator', 'A fun tool that generates color palettes based on your current mood. Pick an emotion and get a beautiful palette!', ARRAY['javascript', 'design', 'colors'], true),
('Micro Animation Library', 'A tiny CSS library for delightful micro-interactions. Less than 5kb and works everywhere!', ARRAY['css', 'animations', 'library'], true),
('Random Recipe Roulette', 'Can''t decide what to cook? Spin the wheel and get a random recipe with ingredients you probably have!', ARRAY['react', 'food', 'fun'], false);

-- Insert some sample ideas
INSERT INTO public.ideas (title, description, submitted_by) VALUES
('Weather-Based Playlist Generator', 'An app that creates Spotify playlists based on current weather conditions. Rainy day? Here''s some cozy indie music!', 'Sarah M.'),
('Virtual Plant Watering Game', 'Like Tamagotchi but for plants. Users water virtual plants and learn real plant care tips along the way.', 'Alex K.'),
('Code Snippet Haiku Generator', 'Transform your code into beautiful haiku poems. Perfect for making programming more poetic!', 'Jamie L.');