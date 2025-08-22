import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Lightbulb, Send, Sparkles, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface IdeaFormProps {
  onIdeaSubmitted: () => void;
}

export const IdeaForm = ({ onIdeaSubmitted }: IdeaFormProps) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [submittedBy, setSubmittedBy] = useState("");
  const [submittedByEmail, setSubmittedByEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModerating, setIsModerating] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !submittedBy.trim() || !submittedByEmail.trim()) return;

    setIsSubmitting(true);

    try {
      // First, insert the idea with 'needs_review' status
      const { data: ideaData, error: insertError } = await supabase
        .from('ideas')
        .insert({
          title: title.trim(),
          description: description.trim(),
          submitted_by: submittedBy.trim(),
          submitted_by_email: submittedByEmail.trim(),
          status: 'needs_review' // Explicitly set status
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // Show moderation message
      setIsModerating(true);
      toast({
        description: "Your idea has been submitted and is being reviewed by AI...",
      });

      // Call the edge function for AI moderation
      const { data: moderationResult, error: moderationError } = await supabase.functions.invoke('moderate-content', {
        body: {
          content: description.trim(),
          type: 'idea'
        }
      });

      console.log('🔍 Moderation response:', { moderationResult, moderationError });

      if (moderationError) {
        console.error('Moderation error:', moderationError);
        // Even if moderation fails, the idea is still submitted and will be reviewed manually
        toast({
          description: "Your idea has been submitted and will be reviewed shortly!",
        });
      } else {
        console.log('✅ Moderation successful:', moderationResult);
        toast({
          description: moderationResult?.moderation_result === 'approved' 
            ? "Your idea has been approved and is now live!" 
            : "Your idea has been submitted and is under review.",
        });
      }

      // Reset form
      setTitle("");
      setDescription("");
      setSubmittedBy("");
      setSubmittedByEmail("");
      
      // Notify parent component
      onIdeaSubmitted();

    } catch (error) {
      console.error('Error submitting idea:', error);
      toast({
        description: "Failed to submit idea. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
      setIsModerating(false);
    }
  };

  return (
    <Card className="bg-gradient-card shadow-magical hover:shadow-glow transition-all duration-300 border-primary/20">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2 text-2xl bg-gradient-primary bg-clip-text text-transparent">
          <Lightbulb className="w-6 h-6 text-primary animate-bounce-in" />
          Share Your Idea
        </CardTitle>
        <p className="text-muted-foreground">
          Have an innovative concept? Share it with the community and get feedback.
        </p>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium text-foreground">
              Your Name
            </label>
            <Input
              id="name"
              placeholder="Enter your name"
              value={submittedBy}
              onChange={(e) => setSubmittedBy(e.target.value)}
              required
              className="transition-all duration-200 focus:shadow-card"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium text-foreground">
              Your Email
            </label>
            <Input
              id="email"
              type="email"
              placeholder="your.email@example.com"
              value={submittedByEmail}
              onChange={(e) => setSubmittedByEmail(e.target.value)}
              required
              className="transition-all duration-200 focus:shadow-card"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium text-foreground">
              Idea Title
            </label>
            <Input
              id="title"
              placeholder="Give your idea a clear, descriptive title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="transition-all duration-200 focus:shadow-card"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium text-foreground">
              Description
            </label>
            <Textarea
              id="description"
              placeholder="Describe your idea in detail. What problem does it solve? How would it work?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              className="transition-all duration-200 focus:shadow-card resize-none"
            />
          </div>

          <Button 
            type="submit" 
            disabled={isSubmitting || isModerating || !title.trim() || !description.trim() || !submittedBy.trim() || !submittedByEmail.trim()}
            variant="hero"
            size="lg"
            className="w-full animate-bounce-in"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 mr-2 animate-spin border-2 border-white border-t-transparent rounded-full" />
                Sharing your idea...
              </>
            ) : isModerating ? (
              <>
                <Clock className="w-4 h-4 mr-2" />
                AI is reviewing your idea...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Share My Idea!
                <Send className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};