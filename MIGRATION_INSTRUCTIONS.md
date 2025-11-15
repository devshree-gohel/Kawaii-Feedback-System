# 🗄️ Database Migration Instructions

## Quick Fix for "user_id column not found" Error

If you're getting the error: `Could not find the 'user_id' column of 'feedback_submissions' in the schema cache`

This means the database migration hasn't been run yet. Follow these steps:

---

## Option 1: Run Migration in Supabase Dashboard (Recommended)

1. **Open Supabase Dashboard**
   - Go to [supabase.com](https://supabase.com)
   - Sign in and select your project

2. **Navigate to SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New query"

3. **Run the Migration**
   - Copy the entire contents of `supabase/migrations/20251115062540_create_feedback_system_schema.sql`
   - Paste it into the SQL Editor
   - Click "Run" or press `Ctrl+Enter` (Windows) / `Cmd+Enter` (Mac)

4. **Verify the Migration**
   - Go to "Table Editor" in the left sidebar
   - Click on `feedback_submissions` table
   - Verify that `user_id` column exists

---

## Option 2: Add user_id Column Manually

If the table already exists but is missing the `user_id` column, run this SQL:

```sql
-- Add user_id column if it doesn't exist
ALTER TABLE feedback_submissions 
ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

-- Create index for faster user queries
CREATE INDEX IF NOT EXISTS idx_feedback_user_id ON feedback_submissions(user_id);

-- Update RLS policy to allow users to see their own feedback
DROP POLICY IF EXISTS "Users can view their own feedback" ON feedback_submissions;
CREATE POLICY "Users can view their own feedback"
  ON feedback_submissions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR user_id IS NULL);
```

---

## Option 3: Use Supabase CLI (Advanced)

If you have Supabase CLI installed:

```bash
# Initialize Supabase (if not already done)
supabase init

# Link to your project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push
```

---

## Verify Migration Success

After running the migration, verify:

1. **Check Table Structure**
   ```sql
   SELECT column_name, data_type 
   FROM information_schema.columns 
   WHERE table_name = 'feedback_submissions';
   ```
   
   You should see `user_id` in the list.

2. **Test Insert**
   ```sql
   INSERT INTO feedback_submissions (type, rating, description)
   VALUES ('rating', 5, 'Test submission')
   RETURNING *;
   ```

3. **Check RLS Policies**
   ```sql
   SELECT * FROM pg_policies 
   WHERE tablename = 'feedback_submissions';
   ```

---

## Troubleshooting

### Error: "relation auth.users does not exist"
- This means you're not connected to the correct Supabase project
- Make sure you're using the Supabase Dashboard SQL Editor
- Or ensure your Supabase CLI is linked to the correct project

### Error: "permission denied"
- Make sure you're running the migration as the database owner
- In Supabase Dashboard, you should have full permissions
- If using CLI, ensure you're authenticated

### Error: "column already exists"
- The migration has already been run
- You can safely ignore this error
- The `IF NOT EXISTS` clause should prevent this

---

## Need Help?

If you're still having issues:
1. Check the browser console for detailed error messages
2. Verify your Supabase project is active
3. Ensure your environment variables are set correctly
4. Check Supabase logs in the Dashboard

---

**Last Updated**: 2025-11-15

