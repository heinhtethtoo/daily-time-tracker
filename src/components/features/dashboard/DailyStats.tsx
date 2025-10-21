'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { TrendingUp, TrendingDown, Minus, Clock, Hash, Target } from 'lucide-react';
import { format, startOfDay, subDays } from 'date-fns';

export function DailyStats() {
  const activities = useActivitiesStore((state) => state.activities);

  const stats = useMemo(() => {
    const now = new Date();
    const todayStart = startOfDay(now);
    const yesterdayStart = startOfDay(subDays(now, 1));
    const yesterdayEnd = startOfDay(now);

    // Today's activities
    const todayActivities = activities.filter((a) => {
      const activityDate = new Date(a.startTime);
      return activityDate >= todayStart && !a.inProgress;
    });

    // Yesterday's activities
    const yesterdayActivities = activities.filter((a) => {
      const activityDate = new Date(a.startTime);
      return activityDate >= yesterdayStart && activityDate < yesterdayEnd;
    });

    // Calculate totals
    const calculateTotals = (acts: typeof activities) => {
      const totalHours =
        acts.reduce((sum, a) => {
          const duration = a.durationInSeconds || 0;
          return sum + duration / 3600;
        }, 0) || 0;

      const totalActivities = acts.length;
      const uniqueCategories = new Set(acts.map((a) => a.category)).size;

      return { totalHours, totalActivities, uniqueCategories };
    };

    const today = calculateTotals(todayActivities);
    const yesterday = calculateTotals(yesterdayActivities);

    // Calculate differences
    const hoursDiff = today.totalHours - yesterday.totalHours;
    const activitiesDiff = today.totalActivities - yesterday.totalActivities;
    const categoriesDiff = today.uniqueCategories - yesterday.uniqueCategories;

    return {
      today,
      yesterday,
      diffs: {
        hours: hoursDiff,
        activities: activitiesDiff,
        categories: categoriesDiff,
      },
    };
  }, [activities]);

  const getTrendIcon = (diff: number) => {
    if (diff > 0) return <TrendingUp className="w-4 h-4 text-success" />;
    if (diff < 0) return <TrendingDown className="w-4 h-4 text-error" />;
    return <Minus className="w-4 h-4 text-muted-foreground" />;
  };

  const getTrendColor = (diff: number) => {
    if (diff > 0) return 'text-success';
    if (diff < 0) return 'text-error';
    return 'text-muted-foreground';
  };

  const formatDiff = (diff: number, suffix: string = '') => {
    if (diff === 0) return 'Same';
    const sign = diff > 0 ? '+' : '';
    return `${sign}${diff.toFixed(diff % 1 === 0 ? 0 : 1)}${suffix}`;
  };

  return (
    <Card className="overflow-hidden border-2">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold">Today vs Yesterday</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Hours Tracked */}
          <motion.div
            className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Hours Tracked</p>
                <p className="text-2xl font-bold">{stats.today.totalHours.toFixed(1)}</p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              {getTrendIcon(stats.diffs.hours)}
              <span className={`text-xs font-semibold ${getTrendColor(stats.diffs.hours)}`}>
                {formatDiff(stats.diffs.hours, 'h')}
              </span>
            </div>
          </motion.div>

          {/* Activities Count */}
          <motion.div
            className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-info/10 flex items-center justify-center">
                <Hash className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Activities</p>
                <p className="text-2xl font-bold">{stats.today.totalActivities}</p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              {getTrendIcon(stats.diffs.activities)}
              <span className={`text-xs font-semibold ${getTrendColor(stats.diffs.activities)}`}>
                {formatDiff(stats.diffs.activities)}
              </span>
            </div>
          </motion.div>

          {/* Categories Used */}
          <motion.div
            className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center">
                <Target className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Categories</p>
                <p className="text-2xl font-bold">{stats.today.uniqueCategories}</p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              {getTrendIcon(stats.diffs.categories)}
              <span className={`text-xs font-semibold ${getTrendColor(stats.diffs.categories)}`}>
                {formatDiff(stats.diffs.categories)}
              </span>
            </div>
          </motion.div>
        </div>

        {/* Summary message */}
        <motion.div
          className="mt-4 p-3 bg-primary/5 rounded-lg border border-primary/20"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <p className="text-xs text-center text-muted-foreground">
            {stats.today.totalHours === 0 && "Haven't tracked anything today yet! 🚀"}
            {stats.today.totalHours > 0 && stats.diffs.hours > 0 && '🔥 Doing better than yesterday! Keep it up!'}
            {stats.today.totalHours > 0 && stats.diffs.hours < 0 && "📈 Yesterday was stronger, but you've got this!"}
            {stats.today.totalHours > 0 && stats.diffs.hours === 0 && '⚖️ Perfectly balanced with yesterday!'}
          </p>
        </motion.div>
      </CardContent>
    </Card>
  );
}
