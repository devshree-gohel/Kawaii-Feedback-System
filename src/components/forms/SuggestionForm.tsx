import { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import TagChip from '../ui/TagChip';
import { supabase, FeedbackSubmission } from '../../lib/supabase';
import { Lightbulb } from 'lucide-react';

interface SuggestionFormProps {
  onSuccess?: () => void;
}

const categories = [
  { label: 'Feature Request', emoji: '✨', color: '#FFE5D9' },
  { label: 'Improvement', emoji: '📈', color: '#B8E6FF' },
  { label: 'Design', emoji: '🎨', color: '#FFB6E0' },
  { label: 'Content', emoji: '📝', color: '#C1E1C1' },
  { label: 'Integration', emoji: '🔗', color: '#E0BBE4' },
];

export default function SuggestionForm({ onSuccess }: SuggestionFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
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
      const submission: FeedbackSubmission = {
        type: 'suggestion',
        title,
        description,
        tags: selectedTags,
      };

      const { error } = await supabase.from('feedback_submissions').insert([submission]);

      if (error) throw error;

      setTitle('');
      setDescription('');
      setSelectedTags([]);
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
          <div className="inline-flex items-center gap-2 text-3xl font-bold gradient-text mb-2">
            <Lightbulb className="text-[#FFE5D9]" size={32} />
            Share Your Ideas
          </div>
          <p className="text-gray-600">We'd love to hear your suggestions!</p>
        </div>

        <Input
          label="Suggestion Title"
          placeholder="What's your idea?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3 ml-2">
            Category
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

        <Textarea
          label="Details"
          placeholder="Tell us more about your suggestion. How would this improve your experience?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={6}
          required
        />

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          disabled={!title || !description || loading}
        >
          {loading ? 'Submitting...' : 'Submit Suggestion'}
        </Button>
      </form>
    </Card>
  );
}
