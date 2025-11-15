-- Add user_id column to feedback_submissions for proper user tracking
ALTER TABLE feedback_submissions 
ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

-- Create index for faster user queries
CREATE INDEX IF NOT EXISTS idx_feedback_user_id ON feedback_submissions(user_id);

-- Update RLS policy to allow users to see their own feedback
CREATE POLICY "Users can view their own feedback"
  ON feedback_submissions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR user_id IS NULL);

