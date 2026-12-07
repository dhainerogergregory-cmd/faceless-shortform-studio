-- Ensure the private storage buckets referenced by the studio upload and render code exist.
-- This migration is idempotent and keeps both buckets private.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'project-media',
    'project-media',
    false,
    52428800,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm', 'video/quicktime']::text[]
  ),
  (
    'video-renders',
    'video-renders',
    false,
    52428800,
    ARRAY['video/mp4']::text[]
  )
ON CONFLICT (id) DO UPDATE
SET
  name = EXCLUDED.name,
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;
