import { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import TagChip from '../ui/TagChip';
import { supabase, FeedbackSubmission } from '../../lib/supabase';
import { Bug, Upload } from 'lucide-react';

interface BugReportFormProps {
  onSuccess?: () => void;
}

const bugTypes = [
  { label: 'UI Issue', emoji: '🎨', color: '#FFB6E0' },
  { label: 'Crash', emoji: '💥', color: '#FFB6C1' },
  { label: 'Performance', emoji: '⚡', color: '#E0BBE4' },
  { label: 'Data Loss', emoji: '📉', color: '#B8E6FF' },
  { label: 'Security', emoji: '🔒', color: '#C1E1C1' },
  { label: 'Other', emoji: '🐞', color: '#FFE5D9' },
];

export default function BugReportForm({ onSuccess }: BugReportFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [screenshot, setScreenshot] = useState<File | null>(null);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setScreenshot(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submission: FeedbackSubmission = {
        type: 'bug',
        title,
        description,
        tags: selectedTags,
      };

      const { error } = await supabase.from('feedback_submissions').insert([submission]);

      if (error) throw error;

      setTitle('');
      setDescription('');
      setSelectedTags([]);
      setScreenshot(null);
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
            <Bug className="text-[#FFB6E0]" size={32} />
            Report a Bug
          </div>
          <p className="text-gray-600">Help us squash those bugs!</p>
        </div>

        <Input
          label="Bug Title"
          placeholder="Brief description of the bug"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3 ml-2">
            Bug Type
          </label>
          <div className="flex flex-wrap gap-2">
            {bugTypes.map((type) => (
              <TagChip
                key={type.label}
                label={type.label}
                emoji={type.emoji}
                color={type.color}
                selected={selectedTags.includes(type.label)}
                onToggle={() => toggleTag(type.label)}
              />
            ))}
          </div>
        </div>

        <Textarea
          label="Description"
          placeholder="Please describe the bug in detail. What happened? What did you expect to happen?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={6}
          required
        />

        <div>
          <input
            type="file"
            id="screenshot-upload"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
          <label
            htmlFor="screenshot-upload"
            className="glass-card rounded-2xl p-6 text-center cursor-pointer hover:bg-white/60 transition-all border-2 border-dashed border-[#E0BBE4] block"
          >
            <Upload className="mx-auto mb-2 text-[#E0BBE4]" size={32} />
            <p className="text-sm text-gray-600">
              {screenshot ? `✓ ${screenshot.name}` : 'Click to upload screenshot (optional)'}
            </p>
          </label>
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          disabled={!title || !description || loading}
        >
          {loading ? 'Submitting...' : 'Submit Bug Report'}
        </Button>
      </form>
    </Card>
  );
}
