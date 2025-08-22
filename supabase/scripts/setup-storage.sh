#!/bin/bash

echo "🚀 Setting up Supabase storage for project media..."

# Create storage bucket
echo "📦 Creating project-media storage bucket..."
supabase storage create project-media --public

# Set up RLS policies for the bucket
echo "🔒 Setting up Row Level Security policies..."

# Allow public read access
supabase db policy create "Allow public read access to project-media" \
  --table storage.objects \
  --operation SELECT \
  --definition "bucket_id = 'project-media'"

# Allow authenticated users to upload
supabase db policy create "Allow authenticated users to upload to project-media" \
  --table storage.objects \
  --operation INSERT \
  --definition "bucket_id = 'project-media' AND auth.role() = 'authenticated'"

# Allow authenticated users to update
supabase db policy create "Allow authenticated users to update project-media" \
  --table storage.objects \
  --operation UPDATE \
  --definition "bucket_id = 'project-media' AND auth.role() = 'authenticated'"

echo "✅ Storage setup complete!"
echo "📁 Bucket: project-media"
echo "🔓 Public read access enabled"
echo "🔐 Authenticated users can upload/update"
