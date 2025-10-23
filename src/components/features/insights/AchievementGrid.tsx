'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useAchievementsStore } from '@/lib/stores/achievements-store';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { calculateStreaks } from '@/lib/utils/streak-calculator';
import { designSystem } from '@/lib/design-system';
import { Lock } from 'lucide-react';
import { isToday } from 'date-fns';

export function AchievementGrid() {
  const { achievements, checkAndUnlockAchievements, initializeAchievements } =
    useAchievementsStore();
  const activities = useActivitiesStore((state) => state.activities);

  useEffect(() => {
    // Auto-initialize if needed
    if (Object.keys(achievements).length === 0) {
      initializeAchievements();
    }

    // Calculate stats
    const totalActivities = activities.length;
    const totalMinutes = activities.reduce((sum, a) => sum + a.duration, 0);
    const totalHours = totalMinutes / 60;
    const streakData = calculateStreaks(activities);
    const categoriesUsed = Array.from(new Set(activities.map((a) => a.categoryId)));

    // Activities today
    const activitiesToday = activities.filter((a) => isToday(new Date(a.startTime))).length;

    // Category hours (total hours per category)
    const categoryHours: Record<string, number> = {};
    activities.forEach((a) => {
      const hours = a.duration / 60;
      categoryHours[a.categoryId] = (categoryHours[a.categoryId] || 0) + hours;
    });

    const stats = {
      totalActivities,
      totalHours,
      currentStreak: streakData.currentStreak,
      categoriesUsed,
      activitiesToday,
      categoryHours,
    };

    checkAndUnlockAchievements(stats);
  }, [activities, checkAndUnlockAchievements, initializeAchievements]);

  const achievementList = Object.values(achievements);
  const unlockedCount = achievementList.filter((a) => a.unlocked).length;

  return (
    <Card className="overflow-hidden border-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">All Achievements</CardTitle>
          <Badge variant={unlockedCount === 12 ? 'success' : 'secondary'}>
            {unlockedCount}/12 Unlocked
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Achievement Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievementList.map((achievement, index) => {
            const progressPercent = achievement.requirement > 0
              ? Math.min(100, Math.max(0, (achievement.progress / achievement.requirement) * 100))
              : 0;
            const isUnlocked = achievement.unlocked;

            return (
              <motion.div
                key={achievement.id}
                className={`p-4 border rounded-lg transition-all ${
                  isUnlocked
                    ? 'bg-gradient-to-br from-primary/10 to-primary/5 border-primary/30 hover:border-primary/50'
                    : 'bg-muted/30 hover:bg-muted/50'
                }`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.02 }}
              >
                {/* Header */}
                <div className="flex items-start gap-3 mb-3">
                  {/* Icon */}
                  <div className="relative">
                    <motion.div
                      className={`text-4xl ${!isUnlocked && 'opacity-30 grayscale'}`}
                      animate={
                        isUnlocked
                          ? {
                              rotate: [0, -10, 10, -10, 0],
                              scale: [1, 1.1, 1.1, 1.1, 1],
                            }
                          : {}
                      }
                      transition={{ duration: 0.5 }}
                    >
                      {achievement.icon}
                    </motion.div>
                    {!isUnlocked && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Lock className="w-5 h-5 text-muted-foreground" />
                      </div>
                    )}
                  </div>

                  {/* Title & Description */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold mb-1 truncate">{achievement.title}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {achievement.description}
                    </p>
                  </div>
                </div>

                {/* Progress */}
                {!isUnlocked && (
                  <div className="space-y-2">
                    <Progress value={progressPercent} className="h-2" />
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {achievement.progress} / {achievement.requirement}
                      </span>
                      <span>{Math.round(progressPercent)}%</span>
                    </div>
                  </div>
                )}

                {/* Unlocked Badge */}
                {isUnlocked && achievement.unlockedAt && (
                  <div className="mt-2 flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className="text-xs"
                      style={{
                        borderColor: designSystem.colors.success.main,
                        color: designSystem.colors.success.main,
                      }}
                    >
                      ✓ Unlocked
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {new Date(achievement.unlockedAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Summary */}
        {unlockedCount === 12 && (
          <motion.div
            className="mt-6 p-4 bg-gradient-to-r from-primary/20 to-success/20 border-2 border-primary/30 rounded-lg text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="text-4xl mb-2">🏆</div>
            <h4 className="text-lg font-bold mb-1">Achievement Master!</h4>
            <p className="text-sm text-muted-foreground">
              You&apos;ve unlocked all achievements! You&apos;re a productivity legend!
            </p>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}
