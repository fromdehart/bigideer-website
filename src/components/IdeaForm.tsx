import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Lightbulb, Send, Sparkles } from "lucide-react";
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
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !submittedBy.trim() || !submittedByEmail.trim()) return;

    setIsSubmitting(true);

    const { error } = await supabase
      .from('ideas')
      .insert({
        title: title.trim(),
        description: description.trim(),
        submitted_by: submittedBy.trim(),
        submitted_by_email: submittedByEmail.trim()
      });

    if (!error) {
      setTitle("");
      setDescription("");
      setSubmittedBy("");
      setSubmittedByEmail("");
      onIdeaSubmitted();
      toast({
        description: "Your idea has been shared! 🎉 Thanks for contributing!",
      });
    } else {
      toast({
        description: "Failed to submit idea. Please try again.",
        variant: "destructive"
      });
    }

    setIsSubmitting(false);
  };

  return (
    <Card className="bg-gradient-card shadow-magical hover:shadow-glow transition-all duration-300 border-primary/20">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2 text-2xl bg-gradient-primary bg-clip-text text-transparent">
          <Lightbulb className="w-6 h-6 text-primary animate-bounce-in" />
          Share Your Big Idea!
        </CardTitle>
        <p className="text-muted-foreground">
          Got something cool brewing? Let the community know and see what others think!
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
              placeholder="What should we call you?"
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
              placeholder="What's your big idea called?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="transition-all duration-200 focus:shadow-card"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium text-foreground">
              Tell us about it!
            </label>
            <Textarea
              id="description"
              placeholder="Describe your idea... what makes it special? What would it do? Why is it awesome?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              required
              className="resize-none transition-all duration-200 focus:shadow-card"
            />
          </div>

          <Button 
            type="submit" 
            disabled={isSubmitting || !title.trim() || !description.trim() || !submittedBy.trim() || !submittedByEmail.trim()}
            variant="hero"
            size="lg"
            className="w-full animate-bounce-in"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 mr-2 animate-spin border-2 border-white border-t-transparent rounded-full" />
                Sharing your idea...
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