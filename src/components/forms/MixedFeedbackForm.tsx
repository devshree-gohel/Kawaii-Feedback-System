import { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import RatingStars from '../ui/RatingStars';
import TagChip from '../ui/TagChip';
import EmojiReaction from '../ui/EmojiReaction';
import { supabase, FeedbackSubmission } from '../../lib/supabase';
import { MessageSquare } from 'lucide-react';

interface MixedFeedbackFormProps {
  onSuccess?: () => void;
}

const reactions = [
  { emoji: '😍', label: 'Love', value: 'love' },
  { emoji: '😊', label: 'Like', value: 'like' },
  { emoji: '😐', label: 'Neutral', value: 'neutral' },
  { emoji: '😕', label: 'Dislike', value: 'dislike' },
];

const categories = [
  { label: 'UI/UX', emoji: '🎨', color: '#FFB6E0' },
  { label: 'Performance', emoji: '⚡', color: '#E0BBE4' },
  { label: 'Features', emoji: '✨', color: '#B8E6FF' },
  { label: 'Content', emoji: '📝', color: '#C1E1C1' },
];

export default function MixedFeedbackForm({ onSuccess }: MixedFeedbackFormProps) {
  const [rating, setRating] = useState(0);
  const [emoji, setEmoji] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const selectedReaction = reactions.find(r => r.value === emoji);
      const submission: FeedbackSubmission = {
        type: 'mixed',
        rating,
        emoji_reaction: selectedReaction?.emoji,
        title,
        description,
        tags: selectedTags,
        user_email: email,
      };

      const { error } = await supabase.from('feedback_submissions').insert([submission]);

      if (error) throw error;

      setRating(0);
      setEmoji('');
      setTitle('');
      setDescription('');
      setSelectedTags([]);
      setEmail('');
      onSuccess?.();
    } catch (error) {
      console.error('Error submitting feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-3xl font-bold gradient-text mb-2">
            <MessageSquare className="text-[#B8E6FF]" size={32} />
            Complete Feedback
          </div>
          <p className="text-gray-600">Share your comprehensive feedback with us</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
            Overall Rating
          </label>
          <div className="flex justify-center">
            <RatingStars value={rating} onChange={setRating} size="md" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
            Quick Reaction
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {reactions.map((reaction) => (
              <EmojiReaction
                key={reaction.value}
                emoji={reaction.emoji}
                label={reaction.label}
                selected={emoji === reaction.value}
                onClick={() => setEmoji(reaction.value)}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3 ml-2">
            Categories
          </label>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <TagChip
                key={category.label}
                label={category.label}
                emoji={category.emoji}
                color={category.color}
                selected={selectedTags.includes(category.label)}
                onToggle={() => toggleTag(category.label)}
              />
            ))}
          </div>
        </div>

        <Input
          label="Title"
          placeholder="Brief summary of your feedback"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <Textarea
          label="Detailed Feedback"
          placeholder="Tell us everything on your mind..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={6}
          required
        />

        <Input
          label="Email (optional)"
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          disabled={!rating || !title || !description || loading}
        >
          {loading ? 'Submitting...' : 'Submit Complete Feedback'}
        </Button>
      </form>
    </Card>
  );
}
