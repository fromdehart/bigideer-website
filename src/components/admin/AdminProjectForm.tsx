import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { X, Plus, Upload, Image, Video, Trash2, Play } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Project {
  id: string;
  title: string;
  description: string;
  image_url?: string;
  video_url?: string;
  media_type?: 'image' | 'video';
  demo_url?: string;
  video_demo_url?: string;
  tags: string[];
  featured: boolean;
  created_at: string;
  updated_at: string;
}

interface AdminProjectFormProps {
  project?: Project | null;
  onSubmit: () => void;
  onCancel: () => void;
}

export const AdminProjectForm = ({ project, onSubmit, onCancel }: AdminProjectFormProps) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image_url: '',
    video_url: '',
    media_type: 'image' as 'image' | 'video',
    demo_url: '',
    video_demo_url: '',
    tags: [] as string[],
    featured: false
  });
  const [newTag, setNewTag] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (project) {
      setFormData({
        title: project.title,
        description: project.description,
        image_url: project.image_url || '',
        video_url: project.video_url || '',
        media_type: project.media_type || 'image',
        demo_url: project.demo_url || '',
        video_demo_url: project.video_demo_url || '',
        tags: project.tags || [],
        featured: project.featured
      });
    }
  }, [project]);

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    // Check file type
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/') || 
                   file.name.toLowerCase().endsWith('.mov') ||
                   file.name.toLowerCase().endsWith('.mp4') ||
                   file.name.toLowerCase().endsWith('.webm') ||
                   file.name.toLowerCase().endsWith('.avi') ||
                   file.name.toLowerCase().endsWith('.mkv');

    if (!isImage && !isVideo) {
      toast({
        title: 'Unsupported file type',
        description: 'Please upload an image or video file',
        variant: 'destructive'
      });
      return;
    }

    const fileSize = file.size / (1024 * 1024); // MB
    const maxSize = isVideo ? 100 : 10; // 100MB for videos, 10MB for images

    if (fileSize > maxSize) {
      toast({
        title: 'File too large',
        description: `Maximum file size is ${maxSize}MB`,
        variant: 'destructive'
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const fileExt = file.name.split('.').pop()?.toLowerCase();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = fileName; // Remove the project-media/ prefix

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('project-media')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('project-media')
        .getPublicUrl(filePath);

      // Update form data
      if (isVideo) {
        setFormData(prev => ({
          ...prev,
          video_url: publicUrl,
          media_type: 'video',
          image_url: '' // Clear image if video is uploaded
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          image_url: publicUrl,
          media_type: 'image',
          video_url: '' // Clear video if image is uploaded
        }));
      }

      toast({
        title: 'Upload successful',
        description: `File uploaded successfully! Type: ${isVideo ? 'Video' : 'Image'}`,
      });

    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload failed',
        description: 'Failed to upload file. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const removeMedia = () => {
    setFormData(prev => ({
      ...prev,
      image_url: '',
      video_url: '',
      media_type: 'image'
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const projectData = {
        ...formData,
        tags: formData.tags.length > 0 ? formData.tags : []
      };

      if (project) {
        // Update existing project
        const { error } = await supabase
          .from('projects')
          .update(projectData)
          .eq('id', project.id);

        if (error) throw error;
        toast({
          title: 'Success',
          description: 'Project updated successfully'
        });
      } else {
        // Create new project
        const { error } = await supabase
          .from('projects')
          .insert([projectData]);

        if (error) throw error;
        toast({
          title: 'Success',
          description: 'Project created successfully'
        });
      }

      onSubmit();
    } catch (error) {
      console.error('Error saving project:', error);
      toast({
        title: 'Error',
        description: 'Failed to save project',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, newTag.trim()]
      });
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle>{project ? 'Edit Project' : 'Add New Project'}</CardTitle>
        <CardDescription>
          {project ? 'Update project information' : 'Create a new project to showcase'}
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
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
              <Label>Media Upload</Label>
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*,.mov,.mp4,.webm,.avi,.mkv"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file);
                  }}
                  className="hidden"
                />
                
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="w-full"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {uploading ? 'Uploading...' : 'Choose File'}
                </Button>
                
                {uploading && (
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                )}
                
                <p className="text-xs text-muted-foreground">
                  Supports images (JPG, PNG, GIF) and videos (MP4, MOV, WebM, AVI, MKV). Max: 10MB for images, 100MB for videos.
                </p>
              </div>
            </div>
          </div>

          {/* Media Preview */}
          {(formData.image_url || formData.video_url) && (
            <div className="space-y-2">
              <Label>Media Preview</Label>
              <div className="relative">
                {formData.media_type === 'video' && formData.video_url ? (
                  <div className="aspect-video w-full max-w-md rounded-lg overflow-hidden bg-gray-100">
                    <video 
                      src={formData.video_url} 
                      controls 
                      className="w-full h-full object-cover"
                    >
                      Your browser does not support the video tag.
                    </video>
                  </div>
                ) : formData.image_url ? (
                  <div className="aspect-video w-full max-w-md rounded-lg overflow-hidden bg-gray-100">
                    <img 
                      src={formData.image_url} 
                      alt="Project preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : null}
                
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={removeMedia}
                  className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
          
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
              <Label htmlFor="demo_url">Demo URL</Label>
              <Input
                id="demo_url"
                type="url"
                value={formData.demo_url}
                onChange={(e) => setFormData({ ...formData, demo_url: e.target.value })}
                placeholder="https://demo.example.com"
                className="focus-ring"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="video_demo_url">Video Demo URL</Label>
              <Input
                id="video_demo_url"
                type="url"
                value={formData.video_demo_url}
                onChange={(e) => setFormData({ ...formData, video_demo_url: e.target.value })}
                placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                className="focus-ring"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label>Tags</Label>
            <div className="flex gap-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Add a tag..."
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                className="focus-ring"
              />
              <Button type="button" variant="outline" onClick={addTag}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.tags.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1">
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <Switch
              id="featured"
              checked={formData.featured}
              onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
            />
            <Label htmlFor="featured">Featured Project</Label>
          </div>
          
          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={loading || uploading}>
              {loading ? 'Saving...' : (project ? 'Update Project' : 'Create Project')}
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