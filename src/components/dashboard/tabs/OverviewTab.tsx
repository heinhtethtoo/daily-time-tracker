'use client';

import { motion } from 'framer-motion';
import {
  Flame,
  Target,
  TrendingUp,
  Award,
  Clock,
  Calendar,
  Activity,
  Zap
} from 'lucide-react';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { formatDuration } from '@/utils/format';
import { designSystem } from '@/lib/design-system';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import confetti from 'canvas-confetti';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3 }
  }
};

export function OverviewTab() {
  const { activities, streak } = useActivitiesStore();
  const router = useRouter();

  // Calculate today's stats
  const today = new Date().toDateString();
  const todayActivities = activities.filter(a =>
    new Date(a.startTime).toDateString() === today
  );

  const totalTimeToday = todayActivities.reduce((acc, activity) =>
    acc + activity.duration, 0
  );

  const focusTimeToday = todayActivities
    .filter(a => a.category !== 'break')
    .reduce((acc, activity) => acc + activity.duration, 0);

  const categoryCounts = todayActivities.reduce((acc, activity) => {
    acc[activity.category] = (acc[activity.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const mostActiveCategory = Object.entries(categoryCounts)
    .sort(([,a], [,b]) => b - a)[0]?.[0] || 'None';

  const handleQuickAction = (action: string) => {
    if (action === 'timer') {
      router.push('/timer');
    } else if (action === 'insights') {
      router.push('/insights');
    }
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  return (
    <motion.div
      className="p-4 md:p-6 max-w-7xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header with greeting */}
      <motion.div variants={itemVariants} className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          Welcome back! 👋
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Here&apos;s your productivity overview
        </p>
      </motion.div>

      {/* Main Stats Grid */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"
      >
        {/* Streak Card */}
        <Card className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 border-orange-200/50 dark:border-orange-800/50">
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Flame className="w-5 h-5 text-orange-500" />
              <motion.span
                className="text-xs font-medium text-orange-600 dark:text-orange-400"
                whileHover={{ scale: 1.05 }}
                onClick={triggerConfetti}
                style={{ cursor: 'pointer' }}
              >
                {streak} days
              </motion.span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{streak}🔥</p>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Day Streak</p>
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </Card>

        {/* Focus Time Card */}
        <Card className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-200/50 dark:border-blue-800/50">
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Target className="w-5 h-5 text-blue-500" />
              <span className="text-xs font-medium text-blue-600 dark:text-blue-400">Today</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatDuration(focusTimeToday)}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Focus Time</p>
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </Card>

        {/* Activities Count */}
        <Card className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-200/50 dark:border-green-800/50">
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Activity className="w-5 h-5 text-green-500" />
              <span className="text-xs font-medium text-green-600 dark:text-green-400">Sessions</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {todayActivities.length}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Completed</p>
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </Card>

        {/* Most Active Category */}
        <Card className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border-purple-200/50 dark:border-purple-800/50">
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Award className="w-5 h-5 text-purple-500" />
              <span className="text-xs font-medium text-purple-600 dark:text-purple-400">Top</span>
            </div>
            <p className="text-lg font-bold text-gray-900 dark:text-white capitalize">
              {mostActiveCategory}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Most Active</p>
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </Card>
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={itemVariants} className="mb-6">
        <h2 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              onClick={() => handleQuickAction('timer')}
              className="w-full h-auto py-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-lg"
            >
              <div className="flex flex-col items-center space-y-2">
                <Clock className="w-6 h-6" />
                <span className="text-sm font-medium">Start Timer</span>
              </div>
            </Button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              variant="outline"
              className="w-full h-auto py-4 border-2 hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <div className="flex flex-col items-center space-y-2">
                <Calendar className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                <span className="text-sm font-medium">Schedule</span>
              </div>
            </Button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              onClick={() => handleQuickAction('insights')}
              variant="outline"
              className="w-full h-auto py-4 border-2 hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <div className="flex flex-col items-center space-y-2">
                <TrendingUp className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                <span className="text-sm font-medium">View Insights</span>
              </div>
            </Button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              variant="outline"
              className="w-full h-auto py-4 border-2 hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <div className="flex flex-col items-center space-y-2">
                <Zap className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                <span className="text-sm font-medium">Quick Break</span>
              </div>
            </Button>
          </motion.div>
        </div>
      </motion.div>

      {/* Recent Activities */}
      <motion.div variants={itemVariants}>
        <h2 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">Recent Activities</h2>
        <div className="space-y-2">
          {todayActivities.slice(0, 3).map((activity) => (
            <Card
              key={activity.id}
              className="p-3 hover:shadow-md transition-all duration-300 backdrop-blur-sm bg-white/70 dark:bg-gray-900/70"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-2 h-8 rounded-full"
                    style={{
                      backgroundColor: designSystem.colors.categories[activity.category as keyof typeof designSystem.colors.categories]?.main || '#6B7280'
                    }}
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                      {activity.category}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(activity.startTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {formatDuration(activity.duration)}
                  </p>
                  {activity.rating && (
                    <div className="flex items-center justify-end mt-1">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className={`text-xs ${i < activity.rating! ? 'text-yellow-500' : 'text-gray-300'}`}>
                          ★
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {activity.notes && (
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 line-clamp-1">
                  {activity.notes}
                </p>
              )}
            </Card>
          ))}

          {todayActivities.length === 0 && (
            <Card className="p-8 text-center backdrop-blur-sm bg-white/70 dark:bg-gray-900/70">
              <Activity className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 dark:text-gray-400">No activities yet today</p>
              <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                Start your first timer to begin tracking
              </p>
            </Card>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}