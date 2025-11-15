import { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import RatingStars from '../ui/RatingStars';
import TagChip from '../ui/TagChip';
import { supabase, FeedbackSubmission } from '../../lib/supabase';
import { ChevronLeft, ChevronRight, Wand2 } from 'lucide-react';

interface MultiStepWizardProps {
  onSuccess?: () => void;
}

const categories = [
  { label: 'Bug Report', emoji: '🐞', color: '#FFB6E0' },
  { label: 'Feature Request', emoji: '💡', color: '#B8E6FF' },
  { label: 'Feedback', emoji: '💬', color: '#C1E1C1' },
  { label: 'Question', emoji: '❓', color: '#FFE5D9' },
];

export default function MultiStepWizard({ onSuccess }: MultiStepWizardProps) {
  const [step, setStep] = useState(1);
  const [rating, setRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const totalSteps = 4;

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleNext = () => {
    if (step < totalSteps) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submission: FeedbackSubmission = {
        type: 'wizard',
        rating,
        title,
        description,
        tags: selectedTags,
        user_email: email,
      };

      const { error } = await supabase.from('feedback_submissions').insert([submission]);

      if (error) throw error;

      setStep(1);
      setRating(0);
      setSelectedTags([]);
      setTitle('');
      setDescription('');
      setEmail('');
      onSuccess?.();
    } catch (error) {
      console.error('Error submitting feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return rating > 0;
      case 2:
        return selectedTags.length > 0;
      case 3:
        return title.trim() !== '' && description.trim() !== '';
      case 4:
        return true;
      default:
        return false;
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="inline-flex items-center gap-2 text-2xl font-bold gradient-text">
            <Wand2 className="text-[#E0BBE4]" size={28} />
            Feedback Wizard
          </div>
          <span className="text-sm text-gray-500">
            Step {step} of {totalSteps}
          </span>
        </div>
        <div className="flex gap-2">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                i + 1 <= step
                  ? 'bg-gradient-to-r from-[#E0BBE4] to-[#FFD4E5]'
                  : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-right-5 duration-300">
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                How was your experience?
              </h3>
              <p className="text-gray-600">Rate your overall satisfaction</p>
            </div>
            <div className="flex justify-center">
              <RatingStars value={rating} onChange={setRating} size="lg" />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-5 duration-300">
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                What's this about?
              </h3>
              <p className="text-gray-600">Select all that apply</p>
            </div>
            <div className="flex flex-wrap gap-3 justify-center">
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
        )}

        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-right-5 duration-300 space-y-4">
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                Tell us more
              </h3>
              <p className="text-gray-600">Share the details</p>
            </div>
            <Input
              label="Title"
              placeholder="Brief summary"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <Textarea
              label="Description"
              placeholder="Tell us everything..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
              required
            />
          </div>
        )}

        {step === 4 && (
          <div className="animate-in fade-in slide-in-from-right-5 duration-300">
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                Almost done!
              </h3>
              <p className="text-gray-600">Want updates? (optional)</p>
            </div>
            <Input
              label="Email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        )}

        <div className="flex gap-3">
          {step > 1 && (
            <Button
              type="button"
              variant="ghost"
              onClick={handleBack}
              icon={<ChevronLeft size={20} />}
            >
              Back
            </Button>
          )}
          {step < totalSteps ? (
            <Button
              type="button"
              variant="primary"
              onClick={handleNext}
              disabled={!canProceed()}
              className="flex-1"
              icon={<ChevronRight size={20} />}
            >
              Next
            </Button>
          ) : (
            <Button
              type="submit"
              variant="success"
              disabled={loading}
              className="flex-1"
            >
              {loading ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
