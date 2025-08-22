import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Github, Sparkles, ChevronDown, ChevronUp, Play, Image, Video } from "lucide-react";
import { useState } from "react";

interface Project {
  id: string;
  title: string;
  description: string;
  image_url?: string;
  video_url?: string;
  media_type?: 'image' | 'video';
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
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const descriptionLength = project.description.length;
  const shouldShowToggle = descriptionLength > 100;
  
  const toggleDescription = () => {
    setShowFullDescription(!showFullDescription);
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't trigger card click if clicking on buttons, toggle, or media
    if ((e.target as HTMLElement).closest('button') || 
        (e.target as HTMLElement).closest('a') || 
        (e.target as HTMLElement).closest('video') ||
        (e.target as HTMLElement).closest('img') ||
        (e.target as HTMLElement).closest('input') ||
        (e.target as HTMLElement).closest('select') ||
        (e.target as HTMLElement).closest('textarea')) {
      return;
    }
    
    // If there's a demo URL, navigate to it
    if (project.demo_url) {
      window.open(project.demo_url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleVideoPlay = () => {
    setIsVideoPlaying(true);
  };

  const handleVideoPause = () => {
    setIsVideoPlaying(false);
  };

  const handleVideoClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click from triggering
    const video = e.currentTarget as HTMLVideoElement;
    if (video.paused) {
      video.play();
    } else {
      video.pause();
    }
  };

  const handleVideoLoadStart = () => {
    setIsVideoPlaying(false);
  };

  const handleVideoEnded = () => {
    setIsVideoPlaying(false);
  };

  const handleVideoSeeked = () => {
    // Don't change state on seek, let the video continue playing if it was playing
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
      
      {/* Media Display */}
      {(project.image_url || project.video_url) && (
        <div className="aspect-video w-full overflow-hidden relative">
          {project.media_type === 'video' && project.video_url ? (
            <div className="relative w-full h-full bg-black">
              <video 
                src={project.video_url} 
                controls
                onPlay={handleVideoPlay}
                onPause={handleVideoPause}
                onLoadStart={handleVideoLoadStart}
                onEnded={handleVideoEnded}
                onSeeked={handleVideoSeeked}
                className="w-full h-full object-cover cursor-pointer"
                poster={project.image_url || undefined} // Use image as video poster
                preload="metadata"
                style={{ pointerEvents: 'auto' }}
                onClick={handleVideoClick}
              >
                <source src={project.video_url} type="video/mp4" />
                <source src={project.video_url} type="video/webm" />
                <source src={project.video_url} type="video/quicktime" />
                Your browser does not support the video tag.
              </video>
              {!isVideoPlaying && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/5 pointer-events-none z-10 transition-opacity duration-200">
                  <div className="bg-white/80 rounded-full p-2 shadow-lg backdrop-blur-sm">
                    <Play className="w-4 h-4 text-gray-700" />
                  </div>
                </div>
              )}
            </div>
          ) : project.image_url ? (
            <div className="relative w-full h-full">
              <img 
                src={project.image_url} 
                alt={project.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="bg-white/90 rounded-full p-3">
                  <Image className="w-6 h-6 text-gray-700" />
                </div>
              </div>
            </div>
          ) : null}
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
          {project.tags && project.tags.length > 0 && project.tags.map((tag) => (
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