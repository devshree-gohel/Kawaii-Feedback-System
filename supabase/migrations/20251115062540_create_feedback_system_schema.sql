/*
  # Kawaii Feedback System - Complete Database Schema

  ## Overview
  This migration creates a magical, complete feedback system with support for:
  - Multiple feedback types (rating, emoji, bug reports, suggestions, voice)
  - Screenshot uploads
  - Multi-step wizard tracking
  - Category tagging
  - Analytics and reporting
  - User tracking with user_id

  ## New Tables
  
  ### 1. `feedback_submissions`
  Main feedback table storing all submission types
  - `id` (uuid, primary key)
  - `type` (text) - Type of feedback form used
  - `rating` (integer) - Star/heart rating (1-5)
  - `emoji_reaction` (text) - Emoji selected
  - `title` (text) - Feedback title
  - `description` (text) - Detailed feedback
  - `tags` (text[]) - Category tags
  - `screenshot_url` (text) - Screenshot storage path
  - `voice_recording_url` (text) - Voice feedback path
  - `user_id` (uuid) - User who submitted (references auth.users)
  - `user_email` (text) - Optional user contact
  - `user_name` (text) - Optional user name
  - `metadata` (jsonb) - Additional form-specific data
  - `status` (text) - new, reviewed, resolved
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. `feedback_categories`
  Predefined categories for feedback
  - `id` (uuid, primary key)
  - `name` (text) - Category name
  - `emoji` (text) - Category emoji
  - `color` (text) - Pastel color code
  - `order` (integer) - Display order
  - `created_at` (timestamptz)

  ### 3. `feedback_analytics`
  Aggregated analytics data
  - `id` (uuid, primary key)
  - `date` (date) - Analytics date
  - `total_submissions` (integer)
  - `average_rating` (numeric)
  - `type_breakdown` (jsonb)
  - `tag_breakdown` (jsonb)
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Public can submit feedback (insert only)
  - Authenticated users can view all feedback (admin dashboard)
  - Analytics are viewable by authenticated users only

  ## Notes
  - Supports all 12 feedback form types
  - Screenshot URLs stored for Supabase Storage integration
  - JSONB metadata allows flexible form-specific data
  - Analytics table enables cute dashboard charts
*/

-- Create feedback_submissions table
CREATE TABLE IF NOT EXISTS feedback_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'general',
  rating integer CHECK (rating >= 1 AND rating <= 5),
  emoji_reaction text,
  title text,
  description text,
  tags text[] DEFAULT '{}',
  screenshot_url text,
  voice_recording_url text,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email text,
  user_name text,
  metadata jsonb DEFAULT '{}',
  status text DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'resolved')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create feedback_categories table
CREATE TABLE IF NOT EXISTS feedback_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  emoji text DEFAULT '⭐',
  color text DEFAULT '#FFB6C1',
  "order" integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create feedback_analytics table
CREATE TABLE IF NOT EXISTS feedback_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL UNIQUE,
  total_submissions integer DEFAULT 0,
  average_rating numeric(3,2),
  type_breakdown jsonb DEFAULT '{}',
  tag_breakdown jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_feedback_type ON feedback_submissions(type);
CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback_submissions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback_submissions(status);
CREATE INDEX IF NOT EXISTS idx_feedback_tags ON feedback_submissions USING gin(tags);
CREATE INDEX IF NOT EXISTS idx_feedback_user_id ON feedback_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_date ON feedback_analytics(date DESC);

-- Enable Row Level Security
ALTER TABLE feedback_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_analytics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for feedback_submissions
CREATE POLICY "Anyone can submit feedback"
  ON feedback_submissions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view all feedback"
  ON feedback_submissions
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update feedback"
  ON feedback_submissions
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can view their own feedback"
  ON feedback_submissions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR user_id IS NULL);

-- RLS Policies for feedback_categories
CREATE POLICY "Anyone can view categories"
  ON feedback_categories
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage categories"
  ON feedback_categories
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for feedback_analytics
CREATE POLICY "Authenticated users can view analytics"
  ON feedback_analytics
  FOR SELECT
  TO authenticated
  USING (true);

-- Insert default kawaii categories
INSERT INTO feedback_categories (name, emoji, color, "order") VALUES
  ('Bug Report', '🐞', '#FFB6E0', 1),
  ('Feature Request', '💡', '#B8E6FF', 2),
  ('User Experience', '✨', '#FFE5B4', 3),
  ('Performance', '⚡', '#E0BBE4', 4),
  ('Design', '🎨', '#FFC1CC', 5),
  ('Documentation', '📚', '#C1E1C1', 6),
  ('General', '💖', '#FFD4E5', 7)
ON CONFLICT (name) DO NOTHING;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_feedback_updated_at ON feedback_submissions;
CREATE TRIGGER update_feedback_updated_at
  BEFORE UPDATE ON feedback_submissions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
