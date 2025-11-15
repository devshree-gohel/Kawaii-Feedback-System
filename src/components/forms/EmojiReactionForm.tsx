import { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import EmojiReaction from '../ui/EmojiReaction';
import { supabase, FeedbackSubmission } from '../../lib/supabase';

interface EmojiReactionFormProps {
  onSuccess?: () => void;
}

const reactions = [
  { emoji: '😍', label: 'Love it', value: 'love' },
  { emoji: '😊', label: 'Like it', value: 'like' },
  { emoji: '😐', label: 'Okay', value: 'okay' },
  { emoji: '😕', label: 'Dislike', value: 'dislike' },
  { emoji: '😢', label: 'Hate it', value: 'hate' },
];

export default function EmojiReactionForm({ onSuccess }: EmojiReactionFormProps) {
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const selectedReaction = reactions.find(r => r.value === selected);
      const submission: FeedbackSubmission = {
        type: 'emoji',
        emoji_reaction: selectedReaction?.emoji,
        metadata: { reaction_type: selected, label: selectedReaction?.label },
      };

      const { error } = await supabase.from('feedback_submissions').insert([submission]);

      if (error) throw error;

      setSelected('');
      onSuccess?.();
    } catch (error) {
      console.error('Error submitting feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="text-center">
          <div className="text-3xl font-bold gradient-text mb-2">
            Quick Reaction
          </div>
          <p className="text-gray-600">How are you feeling about this?</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {reactions.map((reaction) => (
            <EmojiReaction
              key={reaction.value}
              emoji={reaction.emoji}
              label={reaction.label}
              selected={selected === reaction.value}
              onClick={() => setSelected(reaction.value)}
            />
          ))}
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          disabled={!selected || loading}
        >
          {loading ? 'Submitting...' : 'Submit Reaction'}
        </Button>
      </form>
    </Card>
  );
}
