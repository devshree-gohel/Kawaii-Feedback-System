import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Star, Heart, MessageSquare, TrendingUp, Award, Filter } from 'lucide-react';
import Card from '../ui/Card';
import TagChip from '../ui/TagChip';
import Button from '../ui/Button';
import { supabase, FeedbackSubmission } from '../../lib/supabase';
import { getFormTypeName, getFormTypeShortName } from '../../lib/formTypes';
import { useAuth } from '../../contexts/AuthContext';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function UserDashboard() {
  const { user, signOut } = useAuth();
  const [submissions, setSubmissions] = useState<FeedbackSubmission[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    avgRating: 0,
    byType: {} as Record<string, number>,
    totalRatings: 0,
    milestone: '',
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'rating' | 'heart' | 'emoji' | 'bug' | 'suggestion' | 'screenshot' | 'mobile' | 'celebration' | 'mixed'>('all');

  useEffect(() => {
    if (user) {
      fetchUserFeedback();
    }
  }, [user, filter]);

  const fetchUserFeedback = async () => {
    try {
      let query = supabase
        .from('feedback_submissions')
        .select('*')
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('type', filter);
      }

      const { data, error } = await query;

      if (error) throw error;

      if (data) {
        // Filter by user email if available
        const userSubmissions = data.filter(
          (sub) => sub.user_email === user?.email || !sub.user_email
        );
        setSubmissions(userSubmissions);
        calculateStats(userSubmissions);
      }
    } catch (error) {
      console.error('Error fetching feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data: FeedbackSubmission[]) => {
    const total = data.length;
    const ratingsSum = data.reduce((sum, item) => sum + (item.rating || 0), 0);
    const ratingsCount = data.filter(item => item.rating).length;
    const avgRating = ratingsCount > 0 ? ratingsSum / ratingsCount : 0;

    const byType = data.reduce((acc, item) => {
      acc[item.type] = (acc[item.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Calculate milestone
    let milestone = '';
    if (total >= 50) milestone = '🌟 Master Feedbacker';
    else if (total >= 25) milestone = '⭐ Expert Contributor';
    else if (total >= 10) milestone = '💖 Active Member';
    else if (total >= 5) milestone = '🌸 Getting Started';
    else milestone = '🌱 New Member';

    setStats({ total, avgRating, byType, totalRatings: ratingsCount, milestone });
  };

  const pieData = Object.entries(stats.byType).map(([name, value]) => ({
    name: getFormTypeShortName(name),
    value,
  }));

  const COLORS = ['#E0BBE4', '#FFD4E5', '#B8E6FF', '#C1E1C1', '#FFE5D9', '#FFB6C1', '#FFB6E0', '#FFFACD'];

  const monthlyData = submissions.reduce((acc, sub) => {
    const month = new Date(sub.created_at!).toLocaleDateString('en-US', { month: 'short' });
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const lineData = Object.entries(monthlyData).map(([month, count]) => ({
    month,
    count,
  }));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 border-4 border-[#E0BBE4] border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-[#FFF8E7] via-[#FFE5D9] to-[#E0BBE4]">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between flex-wrap gap-4"
        >
          <div>
            <h1 className="text-4xl font-bold gradient-text mb-2 flex items-center gap-3">
              <Sparkles className="text-[#E0BBE4]" size={36} />
              My Dashboard ✨
            </h1>
            <p className="text-gray-600">Welcome back, {user?.email}!</p>
          </div>
          <Button variant="ghost" onClick={() => signOut()}>
            Sign Out
          </Button>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="text-center glass-card">
              <MessageSquare className="mx-auto mb-2 text-[#E0BBE4]" size={32} />
              <div className="text-3xl font-bold text-gray-800">{stats.total}</div>
              <div className="text-sm text-gray-600">Total Feedback</div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="text-center glass-card">
              <Star className="mx-auto mb-2 text-[#FFD700]" size={32} />
              <div className="text-3xl font-bold text-gray-800">
                {stats.avgRating.toFixed(1)}
              </div>
              <div className="text-sm text-gray-600">Avg Rating</div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="text-center glass-card">
              <Heart className="mx-auto mb-2 text-[#FFB6C1]" size={32} />
              <div className="text-3xl font-bold text-gray-800">{stats.totalRatings}</div>
              <div className="text-sm text-gray-600">Ratings Given</div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="text-center glass-card">
              <Award className="mx-auto mb-2 text-[#B8E6FF]" size={32} />
              <div className="text-lg font-bold text-gray-800">{stats.milestone}</div>
              <div className="text-sm text-gray-600">Your Badge</div>
            </Card>
          </motion.div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="glass-card p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingUp className="text-[#E0BBE4]" size={24} />
              Feedback by Type
            </h2>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-gray-500 py-12">No data yet! 🌸</div>
            )}
          </Card>

          <Card className="glass-card p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingUp className="text-[#FFD4E5]" size={24} />
              Monthly Trend
            </h2>
            {lineData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={lineData}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#E0BBE4"
                    strokeWidth={3}
                    dot={{ fill: '#FFD4E5', r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-gray-500 py-12">No data yet! 🌸</div>
            )}
          </Card>
        </div>

        {/* Filters */}
        <Card className="glass-card p-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="text-[#E0BBE4]" size={20} />
            <span className="font-medium text-gray-700">Filter by type:</span>
            {['all', 'rating', 'heart', 'emoji', 'bug', 'suggestion', 'screenshot', 'mobile', 'celebration', 'mixed'].map((type) => (
              <button
                key={type}
                onClick={() => setFilter(type as any)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  filter === type
                    ? 'bg-gradient-to-r from-[#E0BBE4] to-[#FFD4E5] text-white'
                    : 'bg-white/60 text-gray-700 hover:bg-white/80'
                }`}
              >
                {type === 'all' ? 'All' : getFormTypeShortName(type)}
              </button>
            ))}
          </div>
        </Card>

        {/* Feedback History */}
        <Card className="glass-card p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <MessageSquare className="text-[#E0BBE4]" size={24} />
            Your Feedback History
          </h2>
          <div className="space-y-3">
            {submissions.length > 0 ? (
              submissions.map((submission, index) => (
                <motion.div
                  key={submission.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="glass-card rounded-2xl p-4 hover:bg-white/60 transition-all"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <TagChip
                          label={getFormTypeShortName(submission.type)}
                          color="#E0BBE4"
                          disabled
                        />
                        {submission.rating && (
                          <div className="flex items-center gap-1">
                            <Star className="fill-[#FFD700] stroke-[#FFD700]" size={16} />
                            <span className="text-sm font-medium">{submission.rating}</span>
                          </div>
                        )}
                        {submission.emoji_reaction && (
                          <span className="text-xl">{submission.emoji_reaction}</span>
                        )}
                      </div>
                      {submission.title && (
                        <h3 className="font-semibold text-gray-800 mb-1">
                          {submission.title}
                        </h3>
                      )}
                      {submission.description && (
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {submission.description}
                        </p>
                      )}
                      {submission.tags && submission.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {submission.tags.map((tag, i) => (
                            <TagChip key={i} label={tag} color="#B8E6FF" disabled />
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 whitespace-nowrap">
                      {new Date(submission.created_at!).toLocaleDateString()}
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center text-gray-500 py-12">
                <Sparkles className="mx-auto mb-4 text-[#E0BBE4]" size={48} />
                <p className="text-lg">No feedback yet! 🌸</p>
                <p className="text-sm">Start sharing your thoughts!</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

