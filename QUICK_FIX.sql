-- QUICK FIX: Add user_id column to feedback_submissions
-- Copy and paste this entire script into Supabase SQL Editor and run it

-- Step 1: Add the user_id column
ALTER TABLE feedback_submissions 
ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

-- Step 2: Create index for better performance
CREATE INDEX IF NOT EXISTS idx_feedback_user_id ON feedback_submissions(user_id);

-- Step 3: Update RLS policy (optional, but recommended)
DROP POLICY IF EXISTS "Users can view their own feedback" ON feedback_submissions;
CREATE POLICY "Users can view their own feedback"
  ON feedback_submissions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR user_id IS NULL);

-- Verify the column was added
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'feedback_submissions' 
AND column_name = 'user_id';

-- If you see a row with user_id, the fix worked! ✅

