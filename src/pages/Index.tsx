import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, Lightbulb, Heart, Rocket } from "lucide-react";
import { ProjectCard } from "@/components/ProjectCard";
import { IdeaCard } from "@/components/IdeaCard";
import { IdeaForm } from "@/components/IdeaForm";
import { supabase } from "@/integrations/supabase/client";

interface Project {
  id: string;
  title: string;
  description: string;
  image_url?: string;
  demo_url?: string;
  github_url?: string;
  tags: string[];
  featured: boolean;
  created_at: string;
  updated_at: string;
}

interface Idea {
  id: string;
  title: string;
  description: string;
  submitted_by: string;
  upvotes: number;
  created_at: string;
  updated_at: string;
}

const Index = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [showIdeaForm, setShowIdeaForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch projects and ideas in parallel
    const [projectsResult, ideasResult] = await Promise.all([
      supabase.from('projects').select('*').order('featured', { ascending: false }).order('created_at', { ascending: false }),
      supabase.from('ideas').select('*').order('upvotes', { ascending: false }).order('created_at', { ascending: false })
    ]);

    if (projectsResult.data) {
      setProjects(projectsResult.data);
    }

    if (ideasResult.data) {
      setIdeas(ideasResult.data);
    }

    setLoading(false);
  };

  const handleUpvote = async (ideaId: string) => {
    // Optimistically update the UI
    setIdeas(prev => prev.map(idea => 
      idea.id === ideaId 
        ? { ...idea, upvotes: idea.upvotes + 1 }
        : idea
    ));
  };

  const handleIdeaSubmitted = () => {
    setShowIdeaForm(false);
    fetchData(); // Refresh data to show new idea
  };

  const handleCommentAdded = () => {
    // Could implement comment count updates here if needed
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-primary/5 to-accent/10">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-muted-foreground">Loading the big ideas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/10">
      {/* Hero Section */}
      <header className="container mx-auto px-4 py-12 text-center">
        <div className="max-w-4xl mx-auto animate-slide-up">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-primary p-6 rounded-full shadow-glow animate-float">
              <Sparkles className="w-12 h-12 text-white" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-6 animate-bounce-in">
            What's the Big Ideer!?
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 animate-slide-up">
            Discover fun creative projects and share your wildest ideas with our playful community! 
            ✨ From vibe coding to big dreams - let's build something amazing together!
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-bounce-in">
            <Button 
              variant="hero" 
              size="lg"
              onClick={() => setShowIdeaForm(true)}
              className="animate-glow-pulse"
            >
              <Lightbulb className="w-5 h-5 mr-2" />
              Share Your Idea
            </Button>
            <Button variant="outline" size="lg">
              <Heart className="w-5 h-5 mr-2" />
              Explore Projects
            </Button>
          </div>
        </div>
      </header>

      {/* Projects Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-foreground mb-4 flex items-center justify-center gap-3">
            <Rocket className="w-8 h-8 text-primary animate-bounce-in" />
            Our Creative Projects
          </h2>
          <p className="text-xl text-muted-foreground">
            Check out what we've been building! Each project is a little experiment in fun.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <div key={project.id} style={{ animationDelay: `${index * 100}ms` }}>
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
        
        {projects.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              🚧 Projects coming soon! We're cooking up something special...
            </p>
          </div>
        )}
      </section>

      {/* Ideas Section */}
      <section className="container mx-auto px-4 py-16 bg-gradient-to-r from-primary/5 via-transparent to-accent/5 rounded-3xl mx-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-foreground mb-4 flex items-center justify-center gap-3">
            <Lightbulb className="w-8 h-8 text-accent animate-bounce-in" />
            Community Ideas
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Browse ideas from our community, upvote your favorites, and join the conversation!
          </p>
          
          {!showIdeaForm && (
            <Button 
              variant="hero" 
              onClick={() => setShowIdeaForm(true)}
              size="lg"
              className="mb-8"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Add Your Idea
            </Button>
          )}
        </div>

        {showIdeaForm && (
          <div className="max-w-2xl mx-auto mb-12">
            <IdeaForm onIdeaSubmitted={handleIdeaSubmitted} />
            <div className="text-center mt-4">
              <Button 
                variant="ghost" 
                onClick={() => setShowIdeaForm(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
        
        <div className="grid md:grid-cols-2 gap-6 max-w-6xl mx-auto">
          {ideas.map((idea, index) => (
            <div key={idea.id} style={{ animationDelay: `${index * 50}ms` }}>
              <IdeaCard 
                idea={idea} 
                onUpvote={handleUpvote}
                onCommentAdded={handleCommentAdded}
              />
            </div>
          ))}
        </div>
        
        {ideas.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              💡 Be the first to share an idea! What's brewing in your creative mind?
            </p>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-12 text-center">
        <div className="max-w-2xl mx-auto">
          <p className="text-muted-foreground mb-4">
            Built with ❤️ for creative minds who love to share and build together.
          </p>
          <p className="text-sm text-muted-foreground">
            Have a project idea? Want to collaborate? The community is here for you! 🌟
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;