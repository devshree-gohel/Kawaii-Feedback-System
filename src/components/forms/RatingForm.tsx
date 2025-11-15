import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Textarea from '../ui/Textarea';
import RatingStars from '../ui/RatingStars';
import Toast from '../ui/Toast';
import { supabase, FeedbackSubmission } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Sparkles, Star } from 'lucide-react';

interface RatingFormProps {
  onSuccess?: () => void;
}

export default function RatingForm({ onSuccess }: RatingFormProps) {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (rating === 0) {
      setError('Please select a rating! ⭐');
      setToastType('error');
      setToastMessage('Please select a rating before submitting! 😢');
      setShowToast(true);
      return;
    }

    setLoading(true);

    try {
      // Build submission object - only include user_id if user is logged in
      // This makes it work even if the column doesn't exist yet
      const submission: any = {
        type: 'rating',
        rating,
        description: comment || undefined,
        user_email: user?.email || undefined,
      };

      // Only add user_id if user exists and column might exist
      // If column doesn't exist, Supabase will ignore it
      if (user?.id) {
        submission.user_id = user.id;
      }

      let data, submitError;
      
      // Try with user_id first
      const result = await supabase
        .from('feedback_submissions')
        .insert([submission])
        .select();
      
      data = result.data;
      submitError = result.error;

      // If error is about user_id column not existing, try without it
      if (submitError && submitError.message?.includes('user_id')) {
        console.warn('user_id column not found, retrying without it...');
        const submissionWithoutUserId = { ...submission };
        delete submissionWithoutUserId.user_id;
        
        const retryResult = await supabase
          .from('feedback_submissions')
          .insert([submissionWithoutUserId])
          .select();
        
        data = retryResult.data;
        submitError = retryResult.error;
        
        if (!submitError) {
          // Success without user_id - show helpful message
          setToastType('info');
          setToastMessage('Feedback submitted! 💖 (Tip: Add user_id column to enable user tracking - see QUICK_FIX.sql)');
        }
      }

      if (submitError) {
        console.error('Supabase error:', submitError);
        
        // Provide helpful error message
        let errorMsg = submitError.message || 'Failed to submit feedback. Please try again.';
        if (submitError.message?.includes('user_id')) {
          errorMsg = 'Database setup needed: Please run the SQL in QUICK_FIX.sql file in your Supabase dashboard. 😢';
        }
        
        throw new Error(errorMsg);
      }

      if (!data || data.length === 0) {
        throw new Error('No data returned from submission. Please try again.');
      }

      // Success!
      setRating(0);
      setComment('');
      setToastType('success');
      setToastMessage('Thank you for your feedback! Your rating has been submitted. 💖');
      setShowToast(true);
      
      // Call onSuccess after a short delay
      setTimeout(() => {
        onSuccess?.();
      }, 1500);
    } catch (err: any) {
      console.error('Error submitting feedback:', err);
      const errorMessage = err?.message || 'Something went wrong. Please try again later. 😢';
      setError(errorMessage);
      setToastType('error');
      setToastMessage(errorMessage);
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {showToast && (
        <Toast
          type={toastType}
          message={toastMessage}
          onClose={() => setShowToast(false)}
        />
      )}
      <Card className="max-w-md mx-auto glass-card">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <form onSubmit={handleSubmit} className="space-y-6 p-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="text-center"
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-[#FFD4E5] to-[#E0BBE4] mb-4 shadow-lg"
            >
              <Star className="text-white" size={32} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="inline-flex items-center gap-2 text-3xl font-bold gradient-text mb-2"
            >
              <Sparkles className="text-[#E0BBE4]" size={32} />
              Rate Your Experience ⭐
            </motion.div>
            <p className="text-gray-600">How would you rate your experience?</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="flex justify-center"
          >
            <RatingStars value={rating} onChange={setRating} size="lg" />
          </motion.div>

          <AnimatePresence>
            {rating > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Textarea
                  placeholder="Tell us more about your experience... (optional) 💭"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {rating > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="space-y-2"
            >
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm text-red-500 text-center bg-red-50 rounded-xl p-3"
                >
                  {error}
                </motion.div>
              )}
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={loading || rating === 0}
              >
                {loading ? 'Submitting... ✨' : 'Submit Rating 💖'}
              </Button>
            </motion.div>
          )}
        </form>
      </motion.div>
    </Card>
    </>
  );
}
