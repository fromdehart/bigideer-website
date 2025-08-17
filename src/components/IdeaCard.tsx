import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Heart, MessageCircle, Send, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Idea {
  id: string;
  title: string;
  description: string;
  submitted_by: string;
  upvotes: number;
  created_at: string;
}

interface Comment {
  id: string;
  author_name: string;
  content: string;
  created_at: string;
}

interface IdeaCardProps {
  idea: Idea;
  onUpvote: (ideaId: string) => void;
  onCommentAdded: (ideaId: string) => void;
}

export const IdeaCard = ({ idea, onUpvote, onCommentAdded }: IdeaCardProps) => {
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const { toast } = useToast();

  const fetchComments = async () => {
    if (comments.length === 0) {
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .eq('idea_id', idea.id)
        .order('created_at', { ascending: true });

      if (data && !error) {
        setComments(data);
      }
    }
  };

  const handleToggleComments = async () => {
    setShowComments(!showComments);
    if (!showComments) {
      await fetchComments();
    }
  };

  const handleUpvote = async () => {
    if (hasUpvoted) return;
    
    // Simple IP-based voting (in production, you'd want better user tracking)
    const voterIp = 'anonymous-' + Date.now() + Math.random();
    
    const { error } = await supabase
      .from('votes')
      .insert({ 
        idea_id: idea.id, 
        voter_ip: voterIp 
      });

    if (!error) {
      setHasUpvoted(true);
      onUpvote(idea.id);
      toast({
        description: "Thanks for your upvote! 💜",
      });
    } else if (error.code === '23505') { // Unique constraint violation
      toast({
        description: "You've already upvoted this idea!",
        variant: "destructive"
      });
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !authorName.trim() || !authorEmail.trim()) return;

    setIsSubmittingComment(true);

    const { error } = await supabase
      .from('comments')
      .insert({
        idea_id: idea.id,
        author_name: authorName.trim(),
        author_email: authorEmail.trim(),
        content: newComment.trim()
      });

    if (!error) {
      setNewComment("");
      setAuthorName("");
      setAuthorEmail("");
      toast({
        description: "Comment added successfully! ✨",
      });
      await fetchComments();
      onCommentAdded(idea.id);
    } else {
      toast({
        description: "Failed to add comment. Please try again.",
        variant: "destructive"
      });
    }

    setIsSubmittingComment(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    }).format(date);
  };

  return (
    <Card className="group bg-gradient-card shadow-card hover:shadow-magical transition-all duration-300 hover:-translate-y-1 animate-slide-up">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-card-foreground mb-2 group-hover:text-primary transition-colors">
              {idea.title}
            </h3>
            <p className="text-muted-foreground mb-3">
              {idea.description}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              by {idea.submitted_by}
            </Badge>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formatDate(idea.created_at)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleUpvote}
              disabled={hasUpvoted}
              className={`${hasUpvoted ? 'bg-success text-success-foreground' : 'hover:bg-success/10'} transition-colors`}
            >
              <Heart className={`w-4 h-4 mr-1 ${hasUpvoted ? 'fill-current' : ''}`} />
              {idea.upvotes}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleToggleComments}
              className="hover:bg-primary/10"
            >
              <MessageCircle className="w-4 h-4 mr-1" />
              {comments.length} Comments
            </Button>
          </div>
        </div>

        {showComments && (
          <div className="mt-6 pt-6 border-t border-border space-y-4">
            {comments.map((comment) => (
              <div key={comment.id} className="bg-muted/30 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm">{comment.author_name}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(comment.created_at)}
                  </span>
                </div>
                <p className="text-sm">{comment.content}</p>
              </div>
            ))}

            <form onSubmit={handleSubmitComment} className="space-y-3">
              <Input
                placeholder="Your name"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                required
              />
              <Input
                type="email"
                placeholder="Your email address"
                value={authorEmail}
                onChange={(e) => setAuthorEmail(e.target.value)}
                required
              />
              <Textarea
                placeholder="Add your thoughts..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={3}
                required
              />
              <Button 
                type="submit" 
                size="sm" 
                disabled={isSubmittingComment || !newComment.trim() || !authorName.trim() || !authorEmail.trim()}
                variant="hero"
              >
                <Send className="w-4 h-4 mr-1" />
                {isSubmittingComment ? "Sending..." : "Add Comment"}
              </Button>
            </form>
          </div>
        )}
      </CardContent>
    </Card>
  );
};