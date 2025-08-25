import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Github, Sparkles, ChevronDown, ChevronUp, Play, Image, Video, MessageCircle, ChevronDown as ChevronDownIcon, ChevronUp as ChevronUpIcon } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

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

interface Comment {
  id: string;
  author_name: string;
  content: string;
  created_at: string;
  status: string;
}

interface ProjectCardProps {
  project: Project;
  onCommentAdded?: (projectId: string) => void;
}

export const ProjectCard = ({ project, onCommentAdded }: ProjectCardProps) => {
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isModeratingComment, setIsModeratingComment] = useState(false);
  const descriptionLength = project.description.length;
  const shouldShowToggle = descriptionLength > 100;
  const { toast } = useToast();
  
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

  const fetchComments = async () => {
    if (comments.length === 0) {
      try {
        const result = await supabase
          .from('comments')
          .select('*')
          .eq('project_id', project.id)
          .eq('status', 'approved')
          .order('created_at', { ascending: true });
      
        if (result.data) {
          setComments(result.data as any);
        }
      } catch (error) {
        console.error('Error fetching comments:', error);
      }
    }
  };

  const handleToggleComments = async () => {
    setShowComments(!showComments);
    if (!showComments) {
      await fetchComments();
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !authorName.trim() || !authorEmail.trim()) return;

    setIsSubmittingComment(true);

    try {
      // First, insert the comment with 'needs_review' status
      const { data: commentData, error: insertError } = await supabase
        .from('comments')
        .insert({
          project_id: project.id,
          author_name: authorName.trim(),
          author_email: authorEmail.trim(),
          content: newComment.trim(),
          status: 'needs_review' // Explicitly set status
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // Show moderation message
      setIsModeratingComment(true);
      toast({
        description: "Your comment has been submitted and is being reviewed by AI...",
      });

      // Call the edge function for AI moderation
      const { data: moderationResult, error: moderationError } = await supabase.functions.invoke('moderate-content', {
        body: {
          content: newComment.trim(),
          type: 'comment'
        }
      });

      if (moderationError) {
        console.error('Moderation error:', moderationError);
        // Even if moderation fails, the comment is still submitted for manual review
        toast({
          description: "Comment submitted for manual review.",
        });
      } else if (moderationResult?.status === 'approved') {
        // Update the comment status to approved
        const { error: updateError } = await supabase
          .from('comments')
          .update({ status: 'approved' })
          .eq('id', commentData.id);

        if (!updateError) {
          toast({
            description: "Comment approved and posted!",
          });
          // Refresh comments to show the new one
          setComments([]);
          await fetchComments();
          if (onCommentAdded) {
            onCommentAdded(project.id);
          }
        }
      } else {
        // Comment needs manual review
        toast({
          description: "Comment submitted for manual review.",
        });
      }

      // Reset form
      setNewComment("");
      setAuthorName("");
      setAuthorEmail("");
      setIsModeratingComment(false);
    } catch (error) {
      console.error('Error submitting comment:', error);
      toast({
        description: "Failed to submit comment. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmittingComment(false);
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
        
        <div className="flex gap-2 mb-4">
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

        {/* Comments Section */}
        <div className="border-t pt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleToggleComments}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
          >
            <MessageCircle className="w-4 h-4" />
            {showComments ? 'Hide Comments' : `Comments (${comments.length})`}
            {showComments ? <ChevronUpIcon className="w-4 h-4" /> : <ChevronDownIcon className="w-4 h-4" />}
          </Button>

          {showComments && (
            <div className="mt-4 space-y-4">
              {/* Comment Form */}
              <form onSubmit={handleSubmitComment} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Your name"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="px-3 py-2 border rounded-md text-sm bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                    required
                  />
                  <input
                    type="email"
                    placeholder="Your email"
                    value={authorEmail}
                    onChange={(e) => setAuthorEmail(e.target.value)}
                    className="px-3 py-2 border rounded-md text-sm bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                    required
                  />
                </div>
                <textarea
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md text-sm bg-background text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
                  rows={3}
                  required
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubmittingComment || isModeratingComment}
                  className="w-full"
                >
                  {isSubmittingComment ? 'Submitting...' : isModeratingComment ? 'Reviewing...' : 'Post Comment'}
                </Button>
              </form>

              {/* Comments List */}
              <div className="space-y-3">
                {comments.map((comment) => (
                  <div key={comment.id} className="bg-muted/50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium text-sm text-foreground">
                        {comment.author_name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(comment.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-foreground">{comment.content}</p>
                  </div>
                ))}
                {comments.length === 0 && (
                  <p className="text-center text-sm text-muted-foreground py-4">
                    No comments yet. Be the first to share your thoughts!
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};