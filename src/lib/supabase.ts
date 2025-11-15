import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type FeedbackType =
  | 'rating'
  | 'heart'
  | 'emoji'
  | 'bug'
  | 'suggestion'
  | 'screenshot'
  | 'mobile'
  | 'wizard'
  | 'voice'
  | 'celebration'
  | 'support'
  | 'mixed';

export interface FeedbackSubmission {
  id?: string;
  type: FeedbackType;
  rating?: number;
  emoji_reaction?: string;
  title?: string;
  description?: string;
  tags?: string[];
  screenshot_url?: string;
  voice_recording_url?: string;
  user_id?: string;
  user_email?: string;
  user_name?: string;
  metadata?: Record<string, unknown>;
  status?: 'new' | 'reviewed' | 'resolved';
  created_at?: string;
  updated_at?: string;
}

export interface FeedbackCategory {
  id: string;
  name: string;
  emoji: string;
  color: string;
  order: number;
  created_at: string;
}
