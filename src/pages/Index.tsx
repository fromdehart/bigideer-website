import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, Settings, LogIn, LogOut, User } from "lucide-react";
import { ProjectCard } from "@/components/ProjectCard";
import { IdeaCard } from "@/components/IdeaCard";
import { IdeaForm } from "@/components/IdeaForm";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";

interface Project {
  id: string;
  title: string;
  description: string;
  image_url?: string;
  demo_url?: string;
  video_demo_url?: string;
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
  status: string;
}

const Index = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [showIdeaForm, setShowIdeaForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user, isAdmin, signOut } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    
    try {
      const projectsQuery = supabase.from('projects').select('*').order('featured', { ascending: false });
      const ideasQuery = supabase.from('ideas').select('*').eq('status', 'approved').order('upvotes', { ascending: false });
      
      const [projectsResult, ideasResult] = await Promise.all([projectsQuery, ideasQuery]);

      if (projectsResult.data) {
        setProjects(projectsResult.data as any);
      }

      if (ideasResult.data) {
        setIdeas(ideasResult.data as any);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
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

  const handleProjectCommentAdded = (projectId: string) => {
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
      {/* Header with auth controls */}
      <header className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-gradient-primary p-2 rounded-full">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Big Ideer
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            {user ? (
              <>
                <div className="flex items-center space-x-2 mr-4">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {user.email}
                  </span>
                </div>
                
                {isAdmin && (
                  <Button variant="outline" asChild size="sm">
                    <Link to="/admin">
                      <Settings className="w-4 h-4 mr-2" />
                      Admin
                    </Link>
                  </Button>
                )}
                
                <Button variant="outline" onClick={signOut} size="sm">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </>
            ) : (
              <Button variant="outline" asChild size="sm">
                <Link to="/auth">
                  <LogIn className="w-4 h-4 mr-2" />
                  Sign In
                </Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Projects Section - Now the main focus */}
      <section className="container mx-auto px-4 py-6">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-primary p-6 rounded-full shadow-glow animate-float">
              <Sparkles className="w-12 h-12 text-white" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-6 animate-bounce-in">
            What's the Big Ideer!?
          </h1>
        </div>
        
        <div className="mb-4">
          <h2 className="text-3xl font-semibold text-foreground">
            Our Current Projects
          </h2>
          <p className="text-muted-foreground">
          Check out what we've been building!
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <div key={project.id} style={{ animationDelay: `${index * 100}ms` }}>
              <ProjectCard 
                project={project} 
                onCommentAdded={handleProjectCommentAdded}
              />
            </div>
          ))}
        </div>
        
        {projects.length === 0 && (
          <div className="text-center py-6">
            <p className="text-muted-foreground text-lg">
              Projects coming soon! We're working on something special.
            </p>
          </div>
        )}
      </section>

      {/* Ideas Section */}
      <section className="container mx-auto px-4 py-12 bg-gradient-to-r from-primary/5 via-transparent to-accent/5 rounded-3xl mx-4">
        <div className="mb-8">
          <h2 className="text-3xl font-semibold text-foreground">
            Community Ideers
          </h2>
          <p className="text-muted-foreground mb-6">
            Browse ideers from our community, upvote your favorites, and join the conversation.
          </p>
          
          {!showIdeaForm && (
            <Button 
              variant="hero" 
              onClick={() => setShowIdeaForm(true)}
              size="lg"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Share Your Ideer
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
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {ideas.map((idea, index) => (
            <div key={idea.id} style={{ animationDelay: `${index * 100}ms` }}>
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
              Be the first to share an ideer! What's brewing in your creative mind?
            </p>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-12 text-center">
        <div className="max-w-2xl mx-auto">
          <p className="text-muted-foreground mb-4">
            Built with passion for creative minds who love to share and build together.
          </p>
          <p className="text-sm text-muted-foreground">
            Have a project ideer? Want to collaborate? The community is here for you.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;