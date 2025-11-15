import { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import RatingStars from '../ui/RatingStars';
import Textarea from '../ui/Textarea';
import Confetti from '../ui/Confetti';
import { supabase, FeedbackSubmission } from '../../lib/supabase';
import { PartyPopper, Sparkles } from 'lucide-react';

interface CelebrationFormProps {
  onSuccess?: () => void;
}

export default function CelebrationForm({ onSuccess }: CelebrationFormProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setShowConfetti(true);

    try {
      const submission: FeedbackSubmission = {
        type: 'celebration',
        rating,
        description: comment,
      };

      const { error } = await supabase.from('feedback_submissions').insert([submission]);

      if (error) throw error;

      setTimeout(() => {
        setRating(0);
        setComment('');
        setShowConfetti(false);
        onSuccess?.();
      }, 3000);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      setShowConfetti(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {showConfetti && <Confetti />}
      <Card className="max-w-md mx-auto" glow={rating >= 4}>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 text-3xl font-bold gradient-text mb-2 floating-animation">
              <PartyPopper className="text-[#FFD4E5]" size={36} />
              Celebrate With Us
              <Sparkles className="text-[#E0BBE4]" size={36} />
            </div>
            <p className="text-gray-600">Share your joy!</p>
          </div>

          <div className="flex justify-center">
            <RatingStars value={rating} onChange={setRating} size="lg" />
          </div>

          {rating >= 4 && (
            <div className="text-center py-4 animate-in zoom-in duration-500">
              <span className="text-6xl sparkle-animation">🎉</span>
            </div>
          )}

          {rating > 0 && (
            <div className="animate-in slide-in-from-bottom duration-300">
              <Textarea
                placeholder="What made you so happy? We'd love to hear! 🌟"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
              />
            </div>
          )}

          <Button
            type="submit"
            variant={rating >= 4 ? 'success' : 'primary'}
            className="w-full"
            disabled={rating === 0 || loading}
          >
            {loading ? '🎊 Celebrating...' : rating >= 4 ? '🎉 Celebrate!' : 'Share Feedback'}
          </Button>

          {rating >= 4 && !loading && (
            <p className="text-center text-sm text-gray-600 animate-pulse">
              Get ready for something magical...
            </p>
          )}
        </form>
      </Card>
    </>
  );
}
