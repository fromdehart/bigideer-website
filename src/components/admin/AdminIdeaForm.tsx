import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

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

interface AdminIdeaFormProps {
  idea?: Idea | null;
  onSubmit: () => void;
  onCancel: () => void;
}

export const AdminIdeaForm = ({ idea, onSubmit, onCancel }: AdminIdeaFormProps) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    submitted_by: '',
    submitted_by_email: ''
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (idea) {
      setFormData({
        title: idea.title,
        description: idea.description,
        submitted_by: idea.submitted_by,
        submitted_by_email: idea.submitted_by_email || ''
      });
    }
  }, [idea]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const ideaData = {
        ...formData,
        submitted_by_email: formData.submitted_by_email || null
      };

      if (idea) {
        // Update existing idea
        const { error } = await supabase
          .from('ideas')
          .update(ideaData)
          .eq('id', idea.id);

        if (error) throw error;
        toast({
          title: 'Success',
          description: 'Idea updated successfully'
        });
      } else {
        // Create new idea
        const { error } = await supabase
          .from('ideas')
          .insert([{ ...ideaData, upvotes: 0 }]);

        if (error) throw error;
        toast({
          title: 'Success',
          description: 'Idea created successfully'
        });
      }

      onSubmit();
    } catch (error) {
      console.error('Error saving idea:', error);
      toast({
        title: 'Error',
        description: 'Failed to save idea',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle>{idea ? 'Edit Idea' : 'Add New Idea'}</CardTitle>
        <CardDescription>
          {idea ? 'Update idea information' : 'Create a new community idea'}
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              className="focus-ring"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows={4}
              className="focus-ring"
            />
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="submitted_by">Submitted By *</Label>
              <Input
                id="submitted_by"
                value={formData.submitted_by}
                onChange={(e) => setFormData({ ...formData, submitted_by: e.target.value })}
                required
                className="focus-ring"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="submitted_by_email">Submitter Email</Label>
              <Input
                id="submitted_by_email"
                type="email"
                value={formData.submitted_by_email}
                onChange={(e) => setFormData({ ...formData, submitted_by_email: e.target.value })}
                className="focus-ring"
              />
            </div>
          </div>
          
          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : (idea ? 'Update Idea' : 'Create Idea')}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};