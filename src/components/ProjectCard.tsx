import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Github, Sparkles, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

interface Project {
  id: string;
  title: string;
  description: string;
  image_url?: string;
  demo_url?: string;
  github_url?: string;
  tags: string[];
  featured: boolean;
}

interface ProjectCardProps {
  project: Project;
}

export const ProjectCard = ({ project }: ProjectCardProps) => {
  const [showFullDescription, setShowFullDescription] = useState(false);
  const descriptionLength = project.description.length;
  const shouldShowToggle = descriptionLength > 100; // Show toggle if description is longer than 100 characters
  
  const toggleDescription = () => {
    setShowFullDescription(!showFullDescription);
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't trigger card click if clicking on buttons or toggle
    if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('a')) {
      return;
    }
    
    // If there's a demo URL, navigate to it
    if (project.demo_url) {
      window.open(project.demo_url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <Card 
      className={`group relative overflow-hidden bg-gradient-card shadow-card hover:shadow-magical transition-all duration-300 cursor-pointer ${
        project.featured ? 'ring-2 ring-primary/20' : ''
      }`}
      onClick={project.demo_url ? handleCardClick : undefined}
    >
      {project.featured && (
        <div className="absolute top-3 right-3 z-10">
          <Badge variant="default" className="bg-gradient-primary text-primary-foreground shadow-glow">
            <Sparkles className="w-3 h-3 mr-1" />
            Featured
          </Badge>
        </div>
      )}
      
      {project.image_url && (
        <div className="aspect-video w-full overflow-hidden">
          <img 
            src={project.image_url} 
            alt={project.title}
            className="w-full h-full object-cover transition-transform duration-500"
          />
        </div>
      )}
      
      <CardContent className="p-6">
        <h3 className="text-xl font-bold text-card-foreground mb-2 group-hover:text-primary transition-colors">
          {project.title}
        </h3>
        
        <div className="mb-4">
          <p className="text-muted-foreground">
            {showFullDescription 
              ? project.description 
              : shouldShowToggle 
                ? `${project.description.slice(0, 100)}...` 
                : project.description
            }
          </p>
          
          {shouldShowToggle && (
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleDescription}
              className="mt-2 p-0 h-auto text-primary hover:text-primary/80 hover:bg-transparent"
            >
              {showFullDescription ? (
                <>
                  Show Less <ChevronUp className="w-4 h-4 ml-1" />
                </>
              ) : (
                <>
                  Show More <ChevronDown className="w-4 h-4 ml-1" />
                </>
              )}
            </Button>
          )}
        </div>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {project.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
        
        <div className="flex gap-2">
          {project.demo_url && (
            <Button variant="hero" size="sm" asChild>
              <a href={project.demo_url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-4 h-4 mr-1" />
                Try it Out
              </a>
            </Button>
          )}
          
          {project.github_url && (
            <Button variant="outline" size="sm" asChild>
              <a href={project.github_url} target="_blank" rel="noopener noreferrer">
                <Github className="w-4 h-4 mr-1" />
                View Code
              </a>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};