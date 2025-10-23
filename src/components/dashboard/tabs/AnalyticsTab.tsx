'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  Calendar,
  Clock,
  Award,
  Target,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { formatDuration } from '@/utils/format';
import { designSystem } from '@/lib/design-system';
import { Card } from '@/components/ui/card';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart as RePieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';

const COLORS = [
  '#4F46E5', // Indigo
  '#10B981', // Green
  '#F59E0B', // Amber
  '#8B5CF6', // Purple
  '#EF4444', // Red
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#6B7280', // Gray
];

export function AnalyticsTab() {
  const { activities } = useActivitiesStore();

  // Calculate analytics data
  const analytics = useMemo(() => {
    const now = new Date();
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Filter activities by time period
    const recentActivities = activities.filter(a => new Date(a.startTime) > last7Days);
    const monthlyActivities = activities.filter(a => new Date(a.startTime) > last30Days);

    // Category breakdown
    const categoryBreakdown = activities.reduce((acc, activity) => {
      if (!acc[activity.category]) {
        acc[activity.category] = {
          name: activity.category,
          duration: 0,
          count: 0,
          avgRating: 0,
          ratings: []
        };
      }
      acc[activity.category].duration += activity.duration;
      acc[activity.category].count += 1;
      if (activity.rating) {
        acc[activity.category].ratings.push(activity.rating);
      }
      return acc;
    }, {} as Record<string, { name: string; duration: number; count: number; avgRating: number; ratings: number[] }>);

    // Calculate average ratings
    Object.values(categoryBreakdown).forEach((cat) => {
      if (cat.ratings.length > 0) {
        cat.avgRating = cat.ratings.reduce((a: number, b: number) => a + b, 0) / cat.ratings.length;
      }
    });

    // Daily activity trend (last 7 days)
    const dailyTrend = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(now.getTime() - (6 - i) * 24 * 60 * 60 * 1000);
      const dateStr = date.toDateString();
      const dayActivities = activities.filter(a =>
        new Date(a.startTime).toDateString() === dateStr
      );

      return {
        day: date.toLocaleDateString('en', { weekday: 'short' }),
        date: date.toLocaleDateString('en', { month: 'short', day: 'numeric' }),
        duration: dayActivities.reduce((sum, a) => sum + a.duration, 0) / 60, // in minutes
        activities: dayActivities.length
      };
    });

    // Hourly distribution
    const hourlyDistribution = Array.from({ length: 24 }, (_, hour) => {
      const hourActivities = activities.filter(a => {
        const activityHour = new Date(a.startTime).getHours();
        return activityHour === hour;
      });

      return {
        hour: hour.toString().padStart(2, '0') + ':00',
        count: hourActivities.length,
        duration: hourActivities.reduce((sum, a) => sum + a.duration, 0) / 60
      };
    });

    // Find peak hours
    const peakHours = hourlyDistribution
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 3)
      .map(h => h.hour);

    // Calculate statistics
    const totalDuration = activities.reduce((sum, a) => sum + a.duration, 0);
    const avgDuration = activities.length > 0 ? totalDuration / activities.length : 0;
    const longestActivity = activities.reduce((max, a) =>
      a.duration > (max?.duration || 0) ? a : max, activities[0]);
    const mostProductiveDay = dailyTrend.reduce((max, day) =>
      day.duration > (max?.duration || 0) ? day : max, dailyTrend[0]);

    return {
      categoryBreakdown: Object.values(categoryBreakdown),
      dailyTrend,
      hourlyDistribution: hourlyDistribution.filter(h => h.count > 0),
      totalActivities: activities.length,
      totalDuration,
      avgDuration,
      recentActivities: recentActivities.length,
      monthlyActivities: monthlyActivities.length,
      longestActivity,
      mostProductiveDay,
      peakHours
    };
  }, [activities]);

  const pieData = analytics.categoryBreakdown
    .sort((a, b) => b.duration - a.duration)
    .slice(0, 8);

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
          Analytics & Insights
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Track your productivity patterns and progress
        </p>
      </motion.div>

      {/* Key Metrics */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        <Card className="p-4 backdrop-blur-sm bg-white/70 dark:bg-gray-900/70">
          <div className="flex items-center justify-between mb-2">
            <Clock className="w-5 h-5 text-blue-500" />
            <span className="text-xs text-gray-500">Total</span>
          </div>
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            {formatDuration(analytics.totalDuration)}
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            Time tracked
          </p>
        </Card>

        <Card className="p-4 backdrop-blur-sm bg-white/70 dark:bg-gray-900/70">
          <div className="flex items-center justify-between mb-2">
            <Activity className="w-5 h-5 text-green-500" />
            <span className="text-xs text-gray-500">Count</span>
          </div>
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            {analytics.totalActivities}
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            Activities
          </p>
        </Card>

        <Card className="p-4 backdrop-blur-sm bg-white/70 dark:bg-gray-900/70">
          <div className="flex items-center justify-between mb-2">
            <Target className="w-5 h-5 text-purple-500" />
            <span className="text-xs text-gray-500">Average</span>
          </div>
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            {formatDuration(analytics.avgDuration)}
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            Per session
          </p>
        </Card>

        <Card className="p-4 backdrop-blur-sm bg-white/70 dark:bg-gray-900/70">
          <div className="flex items-center justify-between mb-2">
            <Award className="w-5 h-5 text-amber-500" />
            <span className="text-xs text-gray-500">Longest</span>
          </div>
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            {analytics.longestActivity ? formatDuration(analytics.longestActivity.duration) : '—'}
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            Single session
          </p>
        </Card>
      </motion.div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Trend Chart */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6 backdrop-blur-sm bg-white/70 dark:bg-gray-900/70">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-500" />
              7-Day Activity Trend
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={analytics.dailyTrend}>
                <defs>
                  <linearGradient id="colorDuration" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    backdropFilter: 'blur(10px)',
                    border: 'none',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="duration"
                  stroke="#4F46E5"
                  fillOpacity={1}
                  fill="url(#colorDuration)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Category Pie Chart */}
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-6 backdrop-blur-sm bg-white/70 dark:bg-gray-900/70">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <PieChart className="w-5 h-5 text-green-500" />
              Category Distribution
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <RePieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="duration"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => formatDuration(value)}
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    backdropFilter: 'blur(10px)',
                    border: 'none',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                />
              </RePieChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Category Bar Chart */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-6 backdrop-blur-sm bg-white/70 dark:bg-gray-900/70">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-500" />
              Category Performance
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={pieData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={70} />
                <YAxis />
                <Tooltip
                  formatter={(value: number) => formatDuration(value)}
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    backdropFilter: 'blur(10px)',
                    border: 'none',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Bar dataKey="duration" fill="#4F46E5" radius={[8, 8, 0, 0]}>
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Peak Hours */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="p-6 backdrop-blur-sm bg-white/70 dark:bg-gray-900/70">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" />
              Peak Productivity Hours
            </h3>
            <div className="space-y-3">
              {analytics.peakHours.map((hour, index) => (
                <div key={hour} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`text-2xl font-bold ${
                      index === 0 ? 'text-amber-500' :
                      index === 1 ? 'text-gray-500' :
                      'text-orange-600'
                    }`}>
                      #{index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{hour}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Most productive time
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Insights Section */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <Card className="p-6 backdrop-blur-sm bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-950/20">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            💡 Insights & Recommendations
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div className="text-2xl">📈</div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Most Productive Day</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {analytics.mostProductiveDay?.date} with {formatDuration(analytics.mostProductiveDay?.duration * 60 || 0)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="text-2xl">⏰</div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Optimal Work Time</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  You&apos;re most active at {analytics.peakHours[0] || 'various times'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="text-2xl">🎯</div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Focus Recommendation</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Try longer sessions for better deep work
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="text-2xl">💪</div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Consistency Tip</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Maintain your streak with daily tracking
                </p>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}