import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Star, Smile, Bug, Lightbulb, Wand2, PartyPopper, MessageSquare, BarChart3, Image, Smartphone, LogOut, User } from 'lucide-react';
import Button from './components/ui/Button';
import Card from './components/ui/Card';
import Toast from './components/ui/Toast';
import RatingForm from './components/forms/RatingForm';
import HeartFeedbackForm from './components/forms/HeartFeedbackForm';
import EmojiReactionForm from './components/forms/EmojiReactionForm';
import BugReportForm from './components/forms/BugReportForm';
import SuggestionForm from './components/forms/SuggestionForm';
import MultiStepWizard from './components/forms/MultiStepWizard';
import CelebrationForm from './components/forms/CelebrationForm';
import MixedFeedbackForm from './components/forms/MixedFeedbackForm';
import ScreenshotForm from './components/forms/ScreenshotForm';
import MobileTapForm from './components/forms/MobileTapForm';
import Dashboard from './components/admin/Dashboard';
import UserDashboard from './components/dashboard/UserDashboard';
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import { useAuth } from './contexts/AuthContext';

type FormType = 
  | 'rating' 
  | 'heart' 
  | 'emoji' 
  | 'bug' 
  | 'suggestion' 
  | 'wizard' 
  | 'celebration' 
  | 'mixed'
  | 'screenshot'
  | 'mobile'
  | 'dashboard' 
  | 'user-dashboard'
  | null;

type AuthView = 'login' | 'signup' | null;

interface ToastState {
  show: boolean;
  type: 'success' | 'error' | 'info';
  message: string;
}

function App() {
  const { user, loading: authLoading } = useAuth();
  const [selectedForm, setSelectedForm] = useState<FormType>(null);
  const [authView, setAuthView] = useState<AuthView>(null);
  const [toast, setToast] = useState<ToastState>({ show: false, type: 'success', message: '' });

  const showToast = (type: ToastState['type'], message: string) => {
    setToast({ show: true, type, message });
  };

  const hideToast = () => {
    setToast({ ...toast, show: false });
  };

  const handleSuccess = () => {
    showToast('success', 'Thank you for your feedback! Your input helps us improve. 💖');
    setTimeout(() => setSelectedForm(null), 2000);
  };

  const handleAuthSuccess = () => {
    setAuthView(null);
    showToast('success', 'Welcome! You can now access your dashboard. ✨');
  };

  // Show loading state
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#FFF8E7] via-[#FFE5D9] to-[#E0BBE4]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 border-4 border-[#E0BBE4] border-t-transparent rounded-full"
        />
      </div>
    );
  }

  // Show auth screens if not logged in and trying to access protected routes
  if (!user && (selectedForm === 'dashboard' || selectedForm === 'user-dashboard')) {
    return <Login onSwitchToSignup={() => setAuthView('signup')} onSuccess={handleAuthSuccess} />;
  }

  // Show login/signup if explicitly requested
  if (authView === 'login') {
    return <Login onSwitchToSignup={() => setAuthView('signup')} onSuccess={handleAuthSuccess} />;
  }

  if (authView === 'signup') {
    return <Signup onSwitchToLogin={() => setAuthView('login')} onSuccess={handleAuthSuccess} />;
  }

  // Show user dashboard
  if (selectedForm === 'user-dashboard') {
    return (
      <div className="min-h-screen">
        <div className="fixed top-4 left-4 z-10">
          <Button variant="ghost" onClick={() => setSelectedForm(null)}>
            Back to Forms
          </Button>
        </div>
        <UserDashboard />
      </div>
    );
  }

  // Show admin dashboard
  if (selectedForm === 'dashboard') {
    return (
      <div className="min-h-screen">
        <div className="fixed top-4 left-4 z-10">
          <Button variant="ghost" onClick={() => setSelectedForm(null)}>
            Back to Forms
          </Button>
        </div>
        <Dashboard />
      </div>
    );
  }

  // Show selected form
  if (selectedForm) {
    return (
      <div className="min-h-screen py-12 px-4 bg-gradient-to-br from-[#FFF8E7] via-[#FFE5D9] to-[#E0BBE4]">
        <AnimatePresence>
          {toast.show && (
            <Toast type={toast.type} message={toast.message} onClose={hideToast} />
          )}
        </AnimatePresence>
        <div className="fixed top-4 left-4 z-10">
          <Button variant="ghost" onClick={() => setSelectedForm(null)}>
            Back
          </Button>
        </div>
        <div className="container mx-auto">
          {selectedForm === 'rating' && <RatingForm onSuccess={handleSuccess} />}
          {selectedForm === 'heart' && <HeartFeedbackForm onSuccess={handleSuccess} />}
          {selectedForm === 'emoji' && <EmojiReactionForm onSuccess={handleSuccess} />}
          {selectedForm === 'bug' && <BugReportForm onSuccess={handleSuccess} />}
          {selectedForm === 'suggestion' && <SuggestionForm onSuccess={handleSuccess} />}
          {selectedForm === 'wizard' && <MultiStepWizard onSuccess={handleSuccess} />}
          {selectedForm === 'celebration' && <CelebrationForm onSuccess={handleSuccess} />}
          {selectedForm === 'mixed' && <MixedFeedbackForm onSuccess={handleSuccess} />}
          {selectedForm === 'screenshot' && <ScreenshotForm onSuccess={handleSuccess} />}
          {selectedForm === 'mobile' && <MobileTapForm onSuccess={handleSuccess} />}
        </div>
      </div>
    );
  }

  // Main home page
  const forms = [
    { id: 'rating', name: 'Star Rating', icon: Star, color: 'from-[#FFD700] to-[#FFA500]', emoji: '⭐' },
    { id: 'heart', name: 'Heart Feedback', icon: Star, color: 'from-[#FFB6C1] to-[#FF69B4]', emoji: '💖' },
    { id: 'emoji', name: 'Emoji Reaction', icon: Smile, color: 'from-[#FFD4E5] to-[#FFB6E0]', emoji: '😍' },
    { id: 'bug', name: 'Bug Report', icon: Bug, color: 'from-[#FFB6E0] to-[#E0BBE4]', emoji: '🐞' },
    { id: 'suggestion', name: 'Suggestion Box', icon: Lightbulb, color: 'from-[#FFE5D9] to-[#FFD4E5]', emoji: '💡' },
    { id: 'screenshot', name: 'Screenshot Only', icon: Image, color: 'from-[#B8E6FF] to-[#C1E1C1]', emoji: '📸' },
    { id: 'mobile', name: 'Mobile Tap-to-Rate', icon: Smartphone, color: 'from-[#E0BBE4] to-[#B8E6FF]', emoji: '📱' },
    { id: 'celebration', name: 'Celebration', icon: PartyPopper, color: 'from-[#B8E6FF] to-[#C1E1C1]', emoji: '🎉' },
  ];

  return (
    <div className="min-h-screen py-12 px-4 bg-gradient-to-br from-[#FFF8E7] via-[#FFE5D9] to-[#E0BBE4]">
      <AnimatePresence>
        {toast.show && (
          <Toast type={toast.type} message={toast.message} onClose={hideToast} />
        )}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto">
        {/* Header with Auth */}
        <div className="flex justify-between items-center mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-center flex-1"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="inline-flex items-center gap-3 text-5xl font-bold gradient-text mb-4"
            >
              <Sparkles className="text-[#E0BBE4]" size={48} />
              Kawaii Feedback System
              <Sparkles className="text-[#FFD4E5]" size={48} />
            </motion.div>
            <p className="text-xl text-gray-600 mb-6">
              A magical, cute, and beautiful feedback collection system ✨
            </p>
          </motion.div>
          <div className="flex gap-2">
            {user ? (
              <>
                <Button
                  variant="ghost"
                  onClick={() => setSelectedForm('user-dashboard')}
                  icon={<User size={20} />}
                >
                  My Dashboard
                </Button>
              </>
            ) : (
              <Button
                variant="ghost"
                onClick={() => setAuthView('login')}
                icon={<User size={20} />}
              >
                Sign In
              </Button>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex justify-center gap-4 flex-wrap mb-12">
          <Button
            variant="primary"
            onClick={() => setSelectedForm('dashboard')}
            icon={<BarChart3 size={20} />}
          >
            View Admin Dashboard
          </Button>
          {user && (
            <Button
              variant="secondary"
              onClick={() => setSelectedForm('user-dashboard')}
              icon={<User size={20} />}
            >
              My Feedback
            </Button>
          )}
        </div>

        {/* Forms Grid */}
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Choose Your Feedback Style 🌸
          </h2>
          <p className="text-gray-600">
            Select from 8 unique, beautiful form types
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {forms.map((form, index) => {
            const Icon = form.icon;
            return (
              <motion.div
                key={form.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  console.log('Form clicked:', form.id);
                  setSelectedForm(form.id as FormType);
                }}
                className="cursor-pointer"
              >
                <Card
                  className="hover:shadow-xl transition-all duration-300"
                >
                  <div className="text-center">
                    <motion.div
                      whileHover={{ rotate: [0, -10, 10, 0] }}
                      className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${form.color} flex items-center justify-center shadow-lg`}
                    >
                      <Icon className="text-white" size={32} />
                    </motion.div>
                    <h3 className="font-bold text-gray-800 text-lg mb-1 flex items-center justify-center gap-2">
                      <span>{form.emoji}</span>
                      {form.name}
                    </h3>
                    <p className="text-sm text-gray-600">Click to try</p>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Features Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12"
        >
          <Card className="max-w-3xl mx-auto glass-card">
            <h3 className="text-2xl font-bold gradient-text mb-4 text-center">
              Features ✨
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              <div className="flex items-start gap-3">
                <Sparkles className="text-[#E0BBE4] flex-shrink-0 mt-1" size={20} />
                <div>
                  <h4 className="font-semibold text-gray-800">Pastel Design System</h4>
                  <p className="text-sm text-gray-600">Beautiful kawaii aesthetic with soft gradients</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Sparkles className="text-[#FFD4E5] flex-shrink-0 mt-1" size={20} />
                <div>
                  <h4 className="font-semibold text-gray-800">8 Form Types</h4>
                  <p className="text-sm text-gray-600">From simple ratings to complex wizards</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Sparkles className="text-[#B8E6FF] flex-shrink-0 mt-1" size={20} />
                <div>
                  <h4 className="font-semibold text-gray-800">Supabase Backend</h4>
                  <p className="text-sm text-gray-600">Secure, scalable database with RLS</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Sparkles className="text-[#C1E1C1] flex-shrink-0 mt-1" size={20} />
                <div>
                  <h4 className="font-semibold text-gray-800">Analytics Dashboard</h4>
                  <p className="text-sm text-gray-600">Track and analyze all feedback</p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

export default App;
