import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, Trash2, MessageCircle } from 'lucide-react';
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

interface Comment {
  id: string;
  idea_id: string | null;
  project_id: string | null;
  author_name: string;
  author_email?: string;
  content: string;
  created_at: string;
  status: string;
}

interface Idea {
  id: string;
  title: string;
}

interface Project {
  id: string;
  title: string;
}

interface AdminCommentsListProps {}

export const AdminCommentsList = ({}: AdminCommentsListProps) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [ideas, setIdeas] = useState<{ [key: string]: Idea }>({});
  const [projects, setProjects] = useState<{ [key: string]: Project }>({});
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchComments = async () => {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .order('status', { ascending: false }) // Show needs_review first
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) {
        setComments(data.map(comment => ({ 
          ...comment, 
          status: (comment as any).status || 'needs_review' 
        })));
      }
      
      // Fetch idea and project titles for each comment
      if (data && data.length > 0) {
        const ideaIds = [...new Set(data.map(comment => comment.idea_id).filter(Boolean))];
        const projectIds = [...new Set(data.map(comment => comment.project_id).filter(Boolean))];
        
        // Fetch ideas
        if (ideaIds.length > 0) {
          const { data: ideasData } = await supabase
            .from('ideas')
            .select('id, title')
            .in('id', ideaIds);
          
          const ideasMap: { [key: string]: Idea } = {};
          ideasData?.forEach(idea => {
            ideasMap[idea.id] = idea;
          });
          setIdeas(ideasMap);
        }
        
        // Fetch projects
        if (projectIds.length > 0) {
          const { data: projectsData } = await supabase
            .from('projects')
            .select('id, title')
            .in('id', projectIds);
          
          const projectsMap: { [key: string]: Project } = {};
          projectsData?.forEach(project => {
            projectsMap[project.id] = project;
          });
          setProjects(projectsMap);
        }
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch comments',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, []);

  const handleStatusUpdate = async (commentId: string, newStatus: 'approved' | 'needs_review') => {
    try {
      const { error } = await supabase
        .from('comments')
        .update({ status: newStatus } as any)
        .eq('id', commentId);

      if (error) throw error;

      // Update local state
      setComments(prev => prev.map(comment => 
        comment.id === commentId 
          ? { ...comment, status: newStatus }
          : comment
      ));

      toast({
        title: 'Success',
        description: `Comment ${newStatus === 'approved' ? 'approved' : 'marked for review'} successfully`
      });
    } catch (error) {
      console.error('Error updating comment status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update comment status',
        variant: 'destructive'
      });
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId);

      if (error) throw error;

      setComments(prev => prev.filter(comment => comment.id !== commentId));
      toast({
        title: 'Success',
        description: 'Comment deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting comment:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete comment',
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
          <p className="text-muted-foreground">Loading comments...</p>
        </div>
      </div>
    );
  }

  if (comments.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No comments found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <Card key={comment.id} className="shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-sm text-muted-foreground">
                    Comment on: {
                      comment.idea_id 
                        ? ideas[comment.idea_id]?.title || 'Unknown Idea'
                        : comment.project_id 
                        ? projects[comment.project_id]?.title || 'Unknown Project'
                        : 'Unknown'
                    }
                  </h4>
                  {getStatusBadge(comment.status)}
                </div>
                
                <p className="text-foreground text-sm">
                  {comment.content}
                </p>
                
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>by {comment.author_name}</span>
                  {comment.author_email && (
                    <>
                      <span>•</span>
                      <span>{comment.author_email}</span>
                    </>
                  )}
                  <span>•</span>
                  <span>{new Date(comment.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2 ml-4">
                {comment.status === 'needs_review' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStatusUpdate(comment.id, 'approved')}
                    className="text-green-600 border-green-200 hover:bg-green-50"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Approve
                  </Button>
                )}
                
                {comment.status === 'approved' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStatusUpdate(comment.id, 'needs_review')}
                    className="text-yellow-600 border-yellow-200 hover:bg-yellow-50"
                  >
                    <Clock className="w-4 h-4 mr-1" />
                    Mark for Review
                  </Button>
                )}
                
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Comment</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this comment? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDelete(comment.id)}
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
