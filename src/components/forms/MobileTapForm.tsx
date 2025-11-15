import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Smile, Frown, Meh, Heart } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { supabase, FeedbackSubmission } from '../../lib/supabase';

interface MobileTapFormProps {
  onSuccess?: () => void;
}

const emojiOptions = [
  { emoji: '😍', label: 'Love', value: 5, icon: Heart },
  { emoji: '😊', label: 'Happy', value: 4, icon: Smile },
  { emoji: '😐', label: 'Okay', value: 3, icon: Meh },
  { emoji: '😕', label: 'Sad', value: 2, icon: Frown },
  { emoji: '😢', label: 'Bad', value: 1, icon: Frown },
];

export default function MobileTapForm({ onSuccess }: MobileTapFormProps) {
  const [selectedEmoji, setSelectedEmoji] = useState<number | null>(null);
  const [sliderValue, setSliderValue] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedEmoji === null) return;

    setLoading(true);

    try {
      const submission: FeedbackSubmission = {
        type: 'mobile',
        rating: selectedEmoji,
        emoji_reaction: emojiOptions.find(e => e.value === selectedEmoji)?.emoji,
        description: comment,
        metadata: {
          sliderValue,
        },
      };

      const { error } = await supabase.from('feedback_submissions').insert([submission]);

      if (error) throw error;

      setSelectedEmoji(null);
      setSliderValue(5);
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
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="p-6"
      >
        <div className="text-center mb-8">
          <motion.div
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-[#FFD4E5] to-[#B8E6FF] mb-4 shadow-lg"
          >
            <Sparkles className="text-white" size={32} />
          </motion.div>
          <h2 className="text-3xl font-bold gradient-text mb-2">
            Quick Feedback 📱
          </h2>
          <p className="text-gray-600">Tap to rate your experience!</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Emoji Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-4 text-center">
              How do you feel? 💭
            </label>
            <div className="flex justify-center gap-4 flex-wrap">
              {emojiOptions.map((option) => {
                const Icon = option.icon;
                const isSelected = selectedEmoji === option.value;
                return (
                  <motion.button
                    key={option.value}
                    type="button"
                    onClick={() => setSelectedEmoji(option.value)}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className={`relative w-16 h-16 rounded-full flex items-center justify-center text-3xl transition-all ${
                      isSelected
                        ? 'bg-gradient-to-br from-[#FFD4E5] to-[#E0BBE4] shadow-lg scale-110 ring-4 ring-[#E0BBE4]/30'
                        : 'bg-white/60 hover:bg-white/80 shadow-md'
                    }`}
                  >
                    <span>{option.emoji}</span>
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1"
                      >
                        <Icon className="text-[#E0BBE4]" size={20} />
                      </motion.div>
                    )}
                  </motion.button>
                );
              })}
            </div>
            {selectedEmoji && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mt-4 text-sm font-medium text-gray-600"
              >
                {emojiOptions.find(e => e.value === selectedEmoji)?.label} ✨
              </motion.p>
            )}
          </div>

          {/* Slider */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: selectedEmoji ? 1 : 0.5 }}
            className="space-y-2"
          >
            <label className="block text-sm font-medium text-gray-700 text-center">
              Rate from 1-10: {sliderValue} ⭐
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={sliderValue}
              onChange={(e) => setSliderValue(Number(e.target.value))}
              className="w-full h-3 bg-gradient-to-r from-[#E0BBE4] to-[#FFD4E5] rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #E0BBE4 0%, #FFD4E5 ${(sliderValue - 1) * 11.11}%, #E5E7EB ${(sliderValue - 1) * 11.11}%, #E5E7EB 100%)`,
              }}
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>1</span>
              <span>10</span>
            </div>
          </motion.div>

          {/* Optional Comment */}
          {selectedEmoji && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-2"
            >
              <label className="block text-sm font-medium text-gray-700">
                Tell us more (optional) 💬
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts..."
                rows={3}
                className="input-kawaii w-full"
              />
            </motion.div>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={selectedEmoji === null || loading}
          >
            {loading ? 'Submitting... ✨' : 'Submit Feedback 💖'}
          </Button>
        </form>
      </motion.div>
    </Card>
  );
}

