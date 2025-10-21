'use client';

import { useMemo, memo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { calculateStreaks, getStreakEmoji, getStreakMessage } from '@/lib/utils/streak-calculator';
import { designSystem } from '@/lib/design-system';

export const StreakCard = memo(function StreakCard() {
  const activities = useActivitiesStore((state) => state.activities);

  // Memoize streak calculation
  const streakData = useMemo(() => calculateStreaks(activities), [activities]);

  const { currentStreak, longestStreak, status, daysUntilBreak, freezesUsedThisWeek, canUseFreezeToday } = streakData;
  const streakEmoji = getStreakEmoji(currentStreak);
  const streakMessage = getStreakMessage(streakData);

  // Status colors (no need to memoize - object literal is cheap)
  const statusColors = {
    active: designSystem.colors.success.main,
    'at-risk': designSystem.colors.warning.main,
    broken: designSystem.colors.error.main,
    none: designSystem.colors.gray[400],
  };

  return (
    <Card className="overflow-hidden border-2">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Daily Streak</CardTitle>
          <Badge variant={status === 'active' ? 'success' : status === 'at-risk' ? 'warning' : 'secondary'}>
            {status === 'active' ? 'Going Strong' : status === 'at-risk' ? 'At Risk' : status === 'broken' ? 'Start Fresh' : 'Start Today'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Current Streak - Main Focus */}
        <div className="flex items-center justify-center py-6">
          <motion.div
            className="flex flex-col items-center"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, type: 'spring' }}
          >
            {/* Flame Icon with Animation */}
            <motion.div
              className="text-7xl mb-3"
              animate={{
                scale: status === 'active' ? [1, 1.1, 1] : 1,
                rotate: status === 'active' ? [0, -5, 5, -5, 0] : 0,
              }}
              transition={{
                duration: 2,
                repeat: status === 'active' ? Infinity : 0,
                repeatDelay: 1,
              }}
            >
              {streakEmoji}
            </motion.div>

            {/* Streak Number */}
            <div className="text-5xl font-bold bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 bg-clip-text text-transparent">
              {currentStreak}
            </div>

            <div className="text-sm text-muted-foreground mt-1">
              {currentStreak === 1 ? 'Day' : 'Days'}
            </div>
          </motion.div>
        </div>

        {/* Streak Message */}
        <div className="text-center mb-4">
          <p className="text-sm text-muted-foreground">{streakMessage}</p>
        </div>

        {/* Divider */}
        <div className="border-t my-4" />

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          {/* Longest Streak */}
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-primary">{longestStreak}</div>
            <div className="text-xs text-muted-foreground">Longest Streak</div>
          </div>

          {/* Days Until Break (if at risk) */}
          {status === 'at-risk' && daysUntilBreak !== null && (
            <div className="text-center p-3 bg-warning/10 rounded-lg border border-warning/20">
              <div className="text-2xl font-bold text-warning">{daysUntilBreak}</div>
              <div className="text-xs text-muted-foreground">
                {daysUntilBreak === 1 ? 'Day Left' : 'Days Left'}
              </div>
            </div>
          )}

          {/* Freezes Available (if not at risk) */}
          {status !== 'at-risk' && (
            <div className="text-center p-3 bg-info/10 rounded-lg border border-info/20">
              <div className="text-2xl font-bold text-info">{1 - freezesUsedThisWeek}</div>
              <div className="text-xs text-muted-foreground">
                {freezesUsedThisWeek === 0 ? 'Freeze Available' : 'Freezes Used'}
              </div>
            </div>
          )}
        </div>

        {/* Freeze Info */}
        {canUseFreezeToday && status === 'at-risk' && (
          <motion.div
            className="mt-4 p-3 bg-info/10 border border-info/20 rounded-lg"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <p className="text-xs text-center text-info">
              ❄️ You can still use your weekly freeze today to save your streak!
            </p>
          </motion.div>
        )}

        {/* No Freeze Warning */}
        {!canUseFreezeToday && status === 'at-risk' && (
          <motion.div
            className="mt-4 p-3 bg-error/10 border border-error/20 rounded-lg"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <p className="text-xs text-center text-error">
              ⚠️ No freezes left this week - Track something today to keep your streak!
            </p>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
});
