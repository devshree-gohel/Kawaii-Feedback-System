import { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Textarea from '../ui/Textarea';
import { supabase, FeedbackSubmission } from '../../lib/supabase';
import { Heart } from 'lucide-react';

interface HeartFeedbackFormProps {
  onSuccess?: () => void;
}

export default function HeartFeedbackForm({ onSuccess }: HeartFeedbackFormProps) {
  const [hearts, setHearts] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [hoverHearts, setHoverHearts] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submission: FeedbackSubmission = {
        type: 'heart',
        rating: hearts,
        description: comment,
      };

      const { error } = await supabase.from('feedback_submissions').insert([submission]);

      if (error) throw error;

      setHearts(0);
      setComment('');
      onSuccess?.();
    } catch (error) {
      console.error('Error submitting feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-md mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="text-center">
          <div className="text-3xl font-bold gradient-text mb-2">
            Share the Love
          </div>
          <p className="text-gray-600">How much did you love it?</p>
        </div>

        <div className="flex justify-center gap-3">
          {[1, 2, 3, 4, 5].map((heart) => {
            const isFilled = heart <= (hoverHearts || hearts);
            return (
              <button
                key={heart}
                type="button"
                onMouseEnter={() => setHoverHearts(heart)}
                onMouseLeave={() => setHoverHearts(0)}
                onClick={() => setHearts(heart)}
                className="transition-all duration-200 transform hover:scale-110"
              >
                <Heart
                  size={48}
                  className={`
                    transition-all duration-200
                    ${isFilled
                      ? 'fill-[#FFB6C1] stroke-[#FFB6C1] animate-pulse'
                      : 'fill-none stroke-gray-300'
                    }
                  `}
                />
              </button>
            );
          })}
        </div>

        {hearts > 0 && (
          <div className="animate-in slide-in-from-bottom duration-300">
            <Textarea
              placeholder="Tell us what made you love it... (optional)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
            />
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          disabled={hearts === 0 || loading}
        >
          {loading ? 'Submitting...' : 'Send Love'}
        </Button>
      </form>
    </Card>
  );
}
