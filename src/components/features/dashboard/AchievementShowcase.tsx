'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAchievementsStore } from '@/lib/stores/achievements-store';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { calculateStreaks } from '@/lib/utils/streak-calculator';
import { calculateAchievementStats } from '@/lib/utils/achievement-helpers';
import { Trophy, ArrowRight, Lock } from 'lucide-react';

export function AchievementShowcase() {
  const router = useRouter();
  const activities = useActivitiesStore((state) => state.activities);
  const { getUnlockedAchievements, getTotalUnlocked, checkAndUnlockAchievements } = useAchievementsStore();

  // Check for new unlocks on mount and when activities change
  useEffect(() => {
    const streakData = calculateStreaks(activities);
    const stats = calculateAchievementStats(activities, streakData.currentStreak);
    checkAndUnlockAchievements(stats);
  }, [activities, checkAndUnlockAchievements]);

  const unlockedAchievements = getUnlockedAchievements();
  const totalUnlocked = getTotalUnlocked();
  const latestAchievements = unlockedAchievements.slice(-3).reverse(); // Get 3 most recent

  return (
    <Card className="overflow-hidden border-2">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Achievements
          </CardTitle>
          <Badge variant="secondary" className="font-semibold">
            {totalUnlocked}/12
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* No achievements yet */}
        {totalUnlocked === 0 && (
          <div className="text-center py-8">
            <div className="text-5xl mb-3">🏆</div>
            <p className="text-sm text-muted-foreground mb-1">No achievements yet!</p>
            <p className="text-xs text-muted-foreground">Start tracking to unlock your first one</p>
          </div>
        )}

        {/* Show latest achievements */}
        {totalUnlocked > 0 && (
          <div className="space-y-3">
            {latestAchievements.map((achievement, index) => (
              <motion.div
                key={achievement.id}
                className="flex items-center gap-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 rounded-lg border border-yellow-200 dark:border-yellow-800"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                {/* Icon */}
                <div className="text-3xl">{achievement.icon}</div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-foreground">{achievement.name}</h4>
                  <p className="text-xs text-muted-foreground line-clamp-1">{achievement.description}</p>
                  {achievement.unlockedAt && (
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>

                {/* Badge */}
                <Badge variant="outline" className="text-xs bg-yellow-100 dark:bg-yellow-900/50 border-yellow-300">
                  {achievement.category}
                </Badge>
              </motion.div>
            ))}

            {/* See All Button */}
            <Button
              variant="outline"
              className="w-full mt-4"
              onClick={() => router.push('/insights?tab=achievements')}
            >
              <span>View All Achievements</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}

        {/* Progress indicator */}
        {totalUnlocked > 0 && totalUnlocked < 12 && (
          <motion.div
            className="mt-4 p-3 bg-muted/50 rounded-lg"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground">Overall Progress</span>
              <span className="text-xs font-semibold">{Math.round((totalUnlocked / 12) * 100)}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-yellow-400 to-orange-500"
                initial={{ width: 0 }}
                animate={{ width: `${(totalUnlocked / 12) * 100}%` }}
                transition={{ duration: 1, delay: 0.6 }}
              />
            </div>
            <p className="text-[10px] text-muted-foreground mt-2 text-center">
              {12 - totalUnlocked} more to unlock! 💪
            </p>
          </motion.div>
        )}

        {/* All unlocked! */}
        {totalUnlocked === 12 && (
          <motion.div
            className="mt-4 p-4 bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-950/30 dark:to-orange-950/30 rounded-lg border-2 border-yellow-300 dark:border-yellow-700 text-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="text-4xl mb-2">🎉</div>
            <p className="text-sm font-bold text-yellow-700 dark:text-yellow-300">Perfect Score!</p>
            <p className="text-xs text-muted-foreground">You&apos;ve unlocked all achievements!</p>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}
