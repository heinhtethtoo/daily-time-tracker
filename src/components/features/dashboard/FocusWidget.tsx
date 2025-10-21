'use client';

import { useMemo, memo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { calculateFocusScore, getFocusGrade } from '@/lib/utils/focus-score';
import { calculateStreaks } from '@/lib/utils/streak-calculator';
import { designSystem } from '@/lib/design-system';

export const FocusWidget = memo(function FocusWidget() {
  const activities = useActivitiesStore((state) => state.activities);

  // Memoize expensive calculations
  const focusData = useMemo(() => {
    const streakData = calculateStreaks(activities);
    return calculateFocusScore(activities, streakData.currentStreak);
  }, [activities]);

  const { totalScore, breakdown, grade } = focusData;
  const gradeInfo = getFocusGrade(totalScore);

  // Memoize score color calculation
  const scoreColor = useMemo(() => {
    if (totalScore >= 85) return designSystem.colors.success.main;
    if (totalScore >= 70) return designSystem.colors.info.main;
    if (totalScore >= 55) return designSystem.colors.warning.main;
    return designSystem.colors.error.main;
  }, [totalScore]);

  return (
    <Card className="overflow-hidden border-2">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Focus Score</CardTitle>
          <Badge
            variant={grade === 'A+' || grade === 'A' ? 'success' : grade === 'B' ? 'secondary' : 'outline'}
            className="text-sm font-bold"
          >
            {grade}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Circular Progress */}
        <div className="flex flex-col items-center py-6">
          <div className="relative w-40 h-40">
            {/* Background Circle */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="currentColor"
                strokeWidth="12"
                fill="none"
                className="text-muted/20"
              />
              {/* Progress Circle */}
              <motion.circle
                cx="80"
                cy="80"
                r="70"
                stroke={scoreColor}
                strokeWidth="12"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 70}`}
                initial={{ strokeDashoffset: 2 * Math.PI * 70 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 70 * (1 - totalScore / 100) }}
                transition={{ duration: 1, ease: 'easeOut', delay: 0.1 }}
                style={{ willChange: 'stroke-dashoffset' }}
              />
            </svg>

            {/* Score in Center */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.div
                className="text-4xl font-bold"
                style={{ color: scoreColor, willChange: 'transform, opacity' }}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.2, ease: 'easeOut' }}
              >
                {Math.round(totalScore)}
              </motion.div>
              <div className="text-sm text-muted-foreground">out of 100</div>
            </div>
          </div>

          {/* Grade Message */}
          <div className="text-center mt-4">
            <p className="text-sm font-medium">{gradeInfo.message}</p>
            <p className="text-xs text-muted-foreground mt-1">{gradeInfo.emoji}</p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t my-4" />

        {/* Breakdown */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Breakdown</h4>

          {/* Consistency */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Consistency</span>
              <span className="font-semibold">{Math.round(breakdown.consistency.score)}/40</span>
            </div>
            <Progress value={(breakdown.consistency.score / 40) * 100} className="h-2" />
          </div>

          {/* Deep Work */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Deep Work</span>
              <span className="font-semibold">{Math.round(breakdown.deepWork.score)}/30</span>
            </div>
            <Progress value={(breakdown.deepWork.score / 30) * 100} className="h-2" />
          </div>

          {/* Balance */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Balance</span>
              <span className="font-semibold">{Math.round(breakdown.balance.score)}/20</span>
            </div>
            <Progress value={(breakdown.balance.score / 20) * 100} className="h-2" />
          </div>

          {/* Streak Bonus */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Streak Bonus</span>
              <span className="font-semibold">{Math.round(breakdown.streakBonus.score)}/10</span>
            </div>
            <Progress value={(breakdown.streakBonus.score / 10) * 100} className="h-2" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
});
