import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Image as ImageIcon, Sparkles } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { supabase, FeedbackSubmission } from '../../lib/supabase';

interface ScreenshotFormProps {
  onSuccess?: () => void;
}

export default function ScreenshotForm({ onSuccess }: ScreenshotFormProps) {
  const [screenshots, setScreenshots] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = (files: File[]) => {
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    const newFiles = [...screenshots, ...imageFiles].slice(0, 5); // Max 5 screenshots
    setScreenshots(newFiles);

    // Create previews
    const newPreviews = newFiles.map(file => URL.createObjectURL(file));
    setPreviews(newPreviews);
  };

  const removeScreenshot = (index: number) => {
    const newFiles = screenshots.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);
    setScreenshots(newFiles);
    setPreviews(newPreviews);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (screenshots.length === 0) return;

    setLoading(true);

    try {
      // Upload screenshots to Supabase Storage (if configured)
      const screenshotUrls: string[] = [];
      
      // For now, we'll store the file names
      // In production, upload to Supabase Storage bucket
      for (const file of screenshots) {
        screenshotUrls.push(file.name);
      }

      const submission: FeedbackSubmission = {
        type: 'screenshot',
        description,
        screenshot_url: screenshotUrls.join(','),
        metadata: {
          screenshotCount: screenshots.length,
        },
      };

      const { error } = await supabase.from('feedback_submissions').insert([submission]);

      if (error) throw error;

      setScreenshots([]);
      setPreviews([]);
      setDescription('');
      onSuccess?.();
    } catch (error) {
      console.error('Error submitting feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6"
      >
        <div className="text-center mb-6">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-[#FFD4E5] to-[#E0BBE4] mb-4 shadow-lg"
          >
            <ImageIcon className="text-white" size={32} />
          </motion.div>
          <h2 className="text-3xl font-bold gradient-text mb-2 flex items-center justify-center gap-2">
            <Sparkles className="text-[#E0BBE4]" size={28} />
            Screenshot Feedback 📸
          </h2>
          <p className="text-gray-600">Share your screen with us!</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <motion.div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`relative border-2 border-dashed rounded-2xl p-8 transition-all ${
              dragActive
                ? 'border-[#E0BBE4] bg-[#FFD4E5]/20 scale-105'
                : 'border-gray-300 bg-white/40 hover:border-[#E0BBE4]'
            }`}
          >
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileInput}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="text-center">
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Upload className="mx-auto text-[#E0BBE4] mb-4" size={48} />
              </motion.div>
              <p className="text-lg font-semibold text-gray-700 mb-2">
                Drag & drop screenshots here ✨
              </p>
              <p className="text-sm text-gray-500">
                or click to browse (up to 5 images)
              </p>
            </div>
          </motion.div>

          <AnimatePresence>
            {previews.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="grid grid-cols-2 md:grid-cols-3 gap-4"
              >
                {previews.map((preview, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="relative group rounded-xl overflow-hidden border-2 border-white/60 shadow-lg"
                  >
                    <img
                      src={preview}
                      alt={`Screenshot ${index + 1}`}
                      className="w-full h-32 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeScreenshot(index)}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500/80 hover:bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={16} />
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-2">
                      <p className="text-white text-xs font-medium">
                        Screenshot {index + 1}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes (Optional) 💭
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell us more about these screenshots..."
              rows={4}
              className="input-kawaii w-full"
            />
          </motion.div>

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={screenshots.length === 0 || loading}
          >
            {loading ? 'Uploading... ✨' : `Submit ${screenshots.length} Screenshot${screenshots.length !== 1 ? 's' : ''} 📸`}
          </Button>
        </form>
      </motion.div>
    </Card>
  );
}

