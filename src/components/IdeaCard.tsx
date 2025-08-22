import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Heart, MessageCircle, Send, Calendar, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Idea {
  id: string;
  title: string;
  description: string;
  submitted_by: string;
  upvotes: number;
  created_at: string;
  status: string;
}

interface Comment {
  id: string;
  author_name: string;
  content: string;
  created_at: string;
  status: string;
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
  const [isModeratingComment, setIsModeratingComment] = useState(false);
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const { toast } = useToast();

  const fetchComments = async () => {
    if (comments.length === 0) {
        try {
          const result = await supabase
            .from('comments')
            .select('*')
            .eq('idea_id', idea.id)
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
        description: "Thank you for your upvote!",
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

    try {
      // First, insert the comment with 'needs_review' status
      const { data: commentData, error: insertError } = await supabase
        .from('comments')
        .insert({
          idea_id: idea.id,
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

      console.log('🔍 Comment moderation response:', { moderationResult, moderationError });

      if (moderationError) {
        console.error('Moderation error:', moderationError);
        // Even if moderation fails, the comment is still submitted and will be reviewed manually
        toast({
          description: "Your comment has been submitted and will be reviewed shortly!",
        });
      } else {
        console.log('✅ Comment moderation successful:', moderationResult);
        toast({
          description: moderationResult?.moderation_result === 'approved' 
            ? "Your comment has been approved and is now visible!" 
            : "Your comment has been submitted and is under review.",
        });
      }

      // Reset form
      setNewComment("");
      setAuthorName("");
      setAuthorEmail("");
      
      // Refresh comments to show the new one if approved
      if (moderationResult?.moderation_result === 'approved') {
        await fetchComments();
        onCommentAdded(idea.id);
      }

    } catch (error) {
      console.error('Error submitting comment:', error);
      toast({
        description: "Failed to add comment. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmittingComment(false);
      setIsModeratingComment(false);
    }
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
    <Card className="group relative overflow-hidden bg-gradient-card shadow-card hover:shadow-magical transition-all duration-500 hover:-translate-y-2 flashcard-hover animate-flashcard-flip border-2 border-primary/20">
      <CardContent className="p-8">
        <div className="absolute top-4 right-4">
          <div className="w-3 h-3 rounded-full bg-primary animate-pulse"></div>
        </div>
        
        <h3 className="font-serif text-2xl font-bold text-card-foreground mb-4 group-hover:text-primary transition-colors leading-tight">
          {idea.title}
        </h3>
        
        <p className="text-muted-foreground mb-4 line-clamp-2">
          {idea.description}
        </p>
        
        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="secondary" className="text-xs">
            by {idea.submitted_by}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {formatDate(idea.created_at)}
          </Badge>
          {idea.status === 'needs_review' && (
            <Badge variant="outline" className="text-xs bg-yellow-100 text-yellow-800 border-yellow-200">
              <Clock className="w-3 h-3 mr-1" />
              Under Review
            </Badge>
          )}
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="hero"
            size="sm"
            onClick={handleUpvote}
            disabled={hasUpvoted}
            className={`${hasUpvoted ? 'bg-success text-success-foreground' : ''} transition-colors`}
          >
            <Heart className={`w-4 h-4 mr-1 ${hasUpvoted ? 'fill-current' : ''}`} />
            {idea.upvotes}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleToggleComments}
          >
            <MessageCircle className="w-4 h-4 mr-1" />
            {comments.length} Comments
          </Button>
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
                placeholder="Add your comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                required
                rows={3}
                className="resize-none"
              />
              <Button 
                type="submit" 
                variant="hero" 
                size="sm" 
                disabled={isSubmittingComment || isModeratingComment}
                className="w-full"
              >
                {isSubmittingComment ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                    Adding...
                  </>
                ) : isModeratingComment ? (
                  <>
                    <Clock className="w-4 h-4 mr-2" />
                    AI is reviewing...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-1" />
                    Add Comment
                  </>
                )}
              </Button>
            </form>
          </div>
        )}
      </CardContent>
    </Card>
  );
};