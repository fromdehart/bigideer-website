import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Heart, MessageCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Idea {
  id: string;
  title: string;
  description: string;
  submitted_by: string;
  submitted_by_email?: string;
  upvotes: number;
  created_at: string;
  updated_at: string;
}

interface AdminIdeasListProps {
  onEdit: (idea: Idea) => void;
}

export const AdminIdeasList = ({ onEdit }: AdminIdeasListProps) => {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [commentCounts, setCommentCounts] = useState<{ [key: string]: number }>({});
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchIdeas = async () => {
    try {
      const { data, error } = await supabase
        .from('ideas')
        .select('*')
        .order('upvotes', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setIdeas(data || []);
      
      // Fetch comment counts for each idea
      if (data && data.length > 0) {
        const { data: comments } = await supabase
          .from('comments')
          .select('idea_id')
          .in('idea_id', data.map(idea => idea.id));
        
        const counts: { [key: string]: number } = {};
        comments?.forEach(comment => {
          counts[comment.idea_id] = (counts[comment.idea_id] || 0) + 1;
        });
        setCommentCounts(counts);
      }
    } catch (error) {
      console.error('Error fetching ideas:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch ideas',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIdeas();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      // First delete associated comments
      await supabase
        .from('comments')
        .delete()
        .eq('idea_id', id);
      
      // Then delete associated votes
      await supabase
        .from('votes')
        .delete()
        .eq('idea_id', id);

      // Finally delete the idea
      const { error } = await supabase
        .from('ideas')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setIdeas(ideas.filter(idea => idea.id !== id));
      toast({
        title: 'Success',
        description: 'Idea deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting idea:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete idea',
        variant: 'destructive'
      });
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 bg-muted rounded w-3/4"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="h-3 bg-muted rounded mb-2"></div>
              <div className="h-3 bg-muted rounded w-2/3"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {ideas.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">No ideas found. The community hasn't shared any ideas yet!</p>
          </CardContent>
        </Card>
      ) : (
        ideas.map((idea) => (
          <Card key={idea.id} className="shadow-card">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1">
                  <CardTitle className="line-clamp-1">{idea.title}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {idea.description}
                  </CardDescription>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>By {idea.submitted_by}</span>
                    {idea.submitted_by_email && (
                      <span>({idea.submitted_by_email})</span>
                    )}
                    <span>•</span>
                    <span>{new Date(idea.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-success" />
                    <span className="text-sm font-medium">{idea.upvotes}</span>
                    <span className="text-sm text-muted-foreground">upvotes</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{commentCounts[idea.id] || 0}</span>
                    <span className="text-sm text-muted-foreground">comments</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(idea)}
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete the idea "{idea.title}" and all its comments and votes. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={() => handleDelete(idea.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
};