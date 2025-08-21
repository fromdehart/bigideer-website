import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Settings, Plus, Edit, Trash2, Users, FileText, MessageCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router-dom';
import { AdminProjectsList } from '@/components/admin/AdminProjectsList';
import { AdminIdeasList } from '@/components/admin/AdminIdeasList';
import { AdminCommentsList } from '@/components/admin/AdminCommentsList';
import { AdminProjectForm } from '@/components/admin/AdminProjectForm';
import { AdminIdeaForm } from '@/components/admin/AdminIdeaForm';

const Admin = () => {
  const { user, isAdmin, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('projects');
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [showIdeaForm, setShowIdeaForm] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);
  const [editingIdea, setEditingIdea] = useState<any>(null);
  
  console.log('Admin component is rendering!');
  console.log('User:', user);
  console.log('IsAdmin:', isAdmin);
  console.log('Loading:', loading);
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-primary/5 to-accent/10">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }
  
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-primary/5 to-accent/10">
        <div className="text-center space-y-6">
          <div className="bg-gradient-primary p-4 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
            <Settings className="w-10 h-10 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-2">Access Denied</h1>
            <p className="text-muted-foreground mb-6">You need admin privileges to access this page.</p>
            <Button asChild>
              <Link to="/">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/10">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link 
              to="/" 
              className="flex items-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Home
            </Link>
            
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-primary p-3 rounded-full">
                <Settings className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
                <p className="text-muted-foreground">Manage projects, ideas, and comments</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Content Management</CardTitle>
            <CardDescription>
              Manage projects, community ideas, and comments with AI-powered moderation
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="projects">Projects</TabsTrigger>
                <TabsTrigger value="ideas">Ideas</TabsTrigger>
                <TabsTrigger value="comments">Comments</TabsTrigger>
                <TabsTrigger value="users">Users</TabsTrigger>
              </TabsList>
              
              <TabsContent value="projects" className="space-y-6 mt-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Manage Projects</h3>
                  <Button 
                    onClick={() => setShowProjectForm(true)}
                    className="flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Project
                  </Button>
                </div>
                
                {showProjectForm && (
                  <AdminProjectForm
                    project={editingProject}
                    onSubmit={() => {
                      setShowProjectForm(false);
                      setEditingProject(null);
                    }}
                    onCancel={() => {
                      setShowProjectForm(false);
                      setEditingProject(null);
                    }}
                  />
                )}
                
                <AdminProjectsList 
                  onEdit={(project) => {
                    setEditingProject(project);
                    setShowProjectForm(true);
                  }}
                />
              </TabsContent>
              
              <TabsContent value="ideas" className="space-y-6 mt-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Manage Ideas</h3>
                  <Button 
                    onClick={() => setShowIdeaForm(true)}
                    className="flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Idea
                  </Button>
                </div>
                
                {showIdeaForm && (
                  <AdminIdeaForm
                    idea={editingIdea}
                    onSubmit={() => {
                      setShowIdeaForm(false);
                      setEditingIdea(null);
                    }}
                    onCancel={() => {
                      setShowIdeaForm(false);
                      setEditingIdea(null);
                    }}
                  />
                )}
                
                <AdminIdeasList 
                  onEdit={(idea) => {
                    setEditingIdea(idea);
                    setShowIdeaForm(true);
                  }}
                />
              </TabsContent>
              
              <TabsContent value="comments" className="space-y-6 mt-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Manage Comments</h3>
                  <div className="text-sm text-muted-foreground">
                    Review and moderate community comments
                  </div>
                </div>
                
                <AdminCommentsList />
              </TabsContent>
              
              <TabsContent value="users" className="space-y-6 mt-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">User Management</h3>
                  <div className="text-sm text-muted-foreground">
                    Manage user accounts and permissions
                  </div>
                </div>
                
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">User management features coming soon...</p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Admin;