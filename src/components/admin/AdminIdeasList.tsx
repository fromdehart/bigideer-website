import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Heart, MessageCircle, CheckCircle, XCircle, Clock } from 'lucide-react';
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
  status: string;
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
      const response = await supabase
        .from('ideas')
        .select('*')
        .order('status', { ascending: false }) // Show needs_review first
        .order('upvotes', { ascending: false })
        .order('created_at', { ascending: false });

      if (response.error) throw response.error;
      if (response.data) {
        setIdeas(response.data.map((idea: any) => ({ 
          ...idea, 
          status: idea.status || 'needs_review' 
        })));
      }
      
      // Fetch comment counts for each idea
      if (response.data && response.data.length > 0) {
        const commentsResponse = await supabase
          .from('comments')
          .select('idea_id')
          .eq('status', 'approved') // Only count approved comments
          .in('idea_id', response.data.map((idea: any) => idea.id));
        
        const counts: { [key: string]: number } = {};
        commentsResponse.data?.forEach((comment: any) => {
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

  const handleStatusUpdate = async (ideaId: string, newStatus: 'approved' | 'needs_review') => {
    try {
      const { error } = await supabase
        .from('ideas')
        .update({ status: newStatus } as any)
        .eq('id', ideaId);

      if (error) throw error;

      // Update local state
      setIdeas(prev => prev.map(idea => 
        idea.id === ideaId 
          ? { ...idea, status: newStatus }
          : idea
      ));

      toast({
        title: 'Success',
        description: `Idea ${newStatus === 'approved' ? 'approved' : 'marked for review'} successfully`
      });
    } catch (error) {
      console.error('Error updating idea status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update idea status',
        variant: 'destructive'
      });
    }
  };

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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return (
          <Badge variant="default" className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        );
      case 'needs_review':
        return (
          <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">
            <Clock className="w-3 h-3 mr-1" />
            Needs Review
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            {status}
          </Badge>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-muted-foreground">Loading ideas...</p>
        </div>
      </div>
    );
  }

  if (ideas.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No ideas found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {ideas.map((idea) => (
        <Card key={idea.id} className="shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-lg">{idea.title}</h4>
                  {getStatusBadge(idea.status)}
                </div>
                
                <p className="text-muted-foreground text-sm line-clamp-2">
                  {idea.description}
                </p>
                
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>by {idea.submitted_by}</span>
                  <span>•</span>
                  <span>{new Date(idea.created_at).toLocaleDateString()}</span>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <Heart className="w-4 h-4" />
                    {idea.upvotes}
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <MessageCircle className="w-4 h-4" />
                    {commentCounts[idea.id] || 0}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2 ml-4">
                {idea.status === 'needs_review' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStatusUpdate(idea.id, 'approved')}
                    className="text-green-600 border-green-200 hover:bg-green-50"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Approve
                  </Button>
                )}
                
                {idea.status === 'approved' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStatusUpdate(idea.id, 'needs_review')}
                    className="text-yellow-600 border-yellow-200 hover:bg-yellow-50"
                  >
                    <Clock className="w-4 h-4 mr-1" />
                    Mark for Review
                  </Button>
                )}
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onEdit(idea)}
                >
                  <Edit className="w-4 h-4" />
                </Button>
                
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Idea</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this idea? This action cannot be undone and will also delete all associated comments and votes.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDelete(idea.id)}
                        className="bg-red-600 hover:bg-red-700"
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
      ))}
    </div>
  );
};