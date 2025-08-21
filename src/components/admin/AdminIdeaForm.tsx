import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
  status?: string;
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
    submitted_by_email: '',
    status: 'approved'
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (idea) {
      setFormData({
        title: idea.title,
        description: idea.description,
        submitted_by: idea.submitted_by,
        submitted_by_email: idea.submitted_by_email || '',
        status: idea.status || 'approved'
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
          {idea ? 'Update the idea details below.' : 'Create a new community idea.'}
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Enter idea title"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Describe the idea in detail"
              rows={4}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="submitted_by">Submitted By</Label>
            <Input
              id="submitted_by"
              value={formData.submitted_by}
              onChange={(e) => setFormData(prev => ({ ...prev, submitted_by: e.target.value }))}
              placeholder="Enter submitter's name"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="submitted_by_email">Email (Optional)</Label>
            <Input
              id="submitted_by_email"
              type="email"
              value={formData.submitted_by_email}
              onChange={(e) => setFormData(prev => ({ ...prev, submitted_by_email: e.target.value }))}
              placeholder="Enter submitter's email"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="needs_review">Needs Review</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : (idea ? 'Update Idea' : 'Create Idea')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};