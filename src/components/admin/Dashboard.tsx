import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { supabase, FeedbackSubmission } from '../../lib/supabase';
import { getFormTypeShortName } from '../../lib/formTypes';
import Card from '../ui/Card';
import TagChip from '../ui/TagChip';
import { BarChart3, TrendingUp, MessageSquare, Star, Sparkles, Download } from 'lucide-react';
import { PieChart, Pie, Cell, Bar as RechartsBar, BarChart as RechartsBarChart, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function Dashboard() {
  const [submissions, setSubmissions] = useState<FeedbackSubmission[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    avgRating: 0,
    byType: {} as Record<string, number>,
    recentCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeedback();
  }, []);

  const fetchFeedback = async () => {
    try {
      const { data, error } = await supabase
        .from('feedback_submissions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        setSubmissions(data);
        calculateStats(data);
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

    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentCount = data.filter(
      item => new Date(item.created_at!) > oneDayAgo
    ).length;

    setStats({ total, avgRating, byType, recentCount });
  };

  const pieData = Object.entries(stats.byType).map(([name, value]) => ({
    name: getFormTypeShortName(name),
    value,
  }));

  const barData = Object.entries(stats.byType).map(([name, value]) => ({
    name: getFormTypeShortName(name),
    count: value,
  }));

  const COLORS = ['#E0BBE4', '#FFD4E5', '#B8E6FF', '#C1E1C1', '#FFE5D9', '#FFB6C1', '#FFB6E0', '#FFFACD'];

  const exportData = () => {
    const csv = [
      ['Type', 'Rating', 'Emoji', 'Title', 'Description', 'Tags', 'Date'].join(','),
      ...submissions.map(s => [
        s.type,
        s.rating || '',
        s.emoji_reaction || '',
        s.title || '',
        (s.description || '').replace(/,/g, ';'),
        (s.tags || []).join(';'),
        s.created_at || '',
      ].join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `feedback-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (loading) {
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

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-[#FFF8E7] via-[#FFE5D9] to-[#E0BBE4]">
      <div className="max-w-7xl mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold gradient-text mb-2 flex items-center justify-center gap-3">
            <Sparkles className="text-[#E0BBE4]" size={36} />
            Admin Dashboard ✨
          </h1>
          <p className="text-gray-600">Analytics & Insights</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: MessageSquare, value: stats.total, label: 'Total Submissions', color: '#E0BBE4', delay: 0.1 },
            { icon: Star, value: stats.avgRating.toFixed(1), label: 'Average Rating', color: '#FFD700', delay: 0.2 },
            { icon: TrendingUp, value: stats.recentCount, label: 'Last 24 Hours', color: '#C1E1C1', delay: 0.3 },
            { icon: BarChart3, value: Object.keys(stats.byType).length, label: 'Form Types Used', color: '#B8E6FF', delay: 0.4 },
          ].map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: stat.delay }}
              >
                <Card className="text-center glass-card">
                  <Icon className="mx-auto mb-2" style={{ color: stat.color }} size={32} />
                  <div className="text-3xl font-bold text-gray-800">{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <BarChart3 className="text-[#E0BBE4]" size={24} />
                Submissions by Type
              </h2>
              <button
                onClick={exportData}
                className="px-4 py-2 rounded-full bg-gradient-to-r from-[#E0BBE4] to-[#FFD4E5] text-white text-sm font-medium hover:shadow-lg transition-all flex items-center gap-2"
              >
                <Download size={16} />
                Export CSV
              </button>
            </div>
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
              Type Distribution
            </h2>
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <RechartsBarChart data={barData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <RechartsBar dataKey="count" fill="#E0BBE4" radius={[8, 8, 0, 0]} />
                </RechartsBarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-gray-500 py-12">No data yet! 🌸</div>
            )}
          </Card>
        </div>

        <Card className="glass-card p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <MessageSquare className="text-[#E0BBE4]" size={24} />
            Submissions by Type (List)
          </h2>
          <div className="flex flex-wrap gap-3">
            {Object.entries(stats.byType).map(([type, count], index) => {
              const key = `${type}-${index}`;
              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="glass-card rounded-2xl px-4 py-3 flex items-center gap-3 hover:scale-105 transition-transform"
                >
                  <span className="text-lg font-semibold text-gray-700">
                    {getFormTypeShortName(type)}
                  </span>
                  <span className="bg-gradient-to-r from-[#E0BBE4] to-[#FFD4E5] text-white px-3 py-1 rounded-full text-sm font-medium">
                    {count}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </Card>

        <Card className="glass-card p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <MessageSquare className="text-[#E0BBE4]" size={24} />
            Recent Feedback
          </h2>
          <div className="space-y-3">
            {submissions.slice(0, 10).map((submission, index) => (
              <motion.div
                key={submission.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass-card rounded-2xl p-4 hover:bg-white/60 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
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
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
