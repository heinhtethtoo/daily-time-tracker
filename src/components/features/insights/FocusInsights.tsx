'use client';

import { useMemo, memo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { calculateFocusScore } from '@/lib/utils/focus-score';
import { calculateStreaks } from '@/lib/utils/streak-calculator';
import { designSystem } from '@/lib/design-system';
import { TrendingUp, TrendingDown, Award, Target, Calendar, Zap } from 'lucide-react';

export const FocusInsights = memo(function FocusInsights() {
  const activities = useActivitiesStore((state) => state.activities);

  // Memoize expensive calculations
  const focusData = useMemo(() => {
    const streakData = calculateStreaks(activities);
    return calculateFocusScore(activities, streakData.currentStreak);
  }, [activities]);

  const { totalScore, breakdown, comparisonToLastWeek } = focusData;

  // Memoize insights array
  const insights = useMemo(() => [
    {
      icon: Calendar,
      title: 'Consistency',
      description: 'Track daily to build habits',
      score: breakdown.consistency.score,
      max: 40,
      color: designSystem.colors.primary[500],
    },
    {
      icon: Target,
      title: 'Deep Work',
      description: 'Long focused sessions',
      score: breakdown.deepWork.score,
      max: 30,
      color: designSystem.colors.success.main,
    },
    {
      icon: Zap,
      title: 'Balance',
      description: 'Variety across categories',
      score: breakdown.balance.score,
      max: 20,
      color: designSystem.colors.warning.main,
    },
    {
      icon: Award,
      title: 'Streak Bonus',
      description: 'Keep your streak alive',
      score: breakdown.streakBonus.score,
      max: 10,
      color: designSystem.colors.error.main,
    },
  ], [breakdown]);

  return (
    <Card className="overflow-hidden border-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Focus Insights</CardTitle>
          {comparisonToLastWeek !== 0 && (
            <div
              className={`flex items-center gap-1 text-sm font-semibold ${
                comparisonToLastWeek > 0 ? 'text-success' : 'text-error'
              }`}
            >
              {comparisonToLastWeek > 0 ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              <span>{Math.abs(comparisonToLastWeek)}%</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {/* Total Score */}
        <div className="text-center mb-6 pb-6 border-b">
          <motion.div
            className="text-5xl font-bold mb-2"
            style={{
              background: `linear-gradient(135deg, ${designSystem.colors.primary[400]}, ${designSystem.colors.primary[600]})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
          >
            {Math.round(totalScore)}
          </motion.div>
          <div className="text-sm text-muted-foreground">out of 100</div>
        </div>

        {/* Breakdown Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.map((insight, index) => {
            const Icon = insight.icon;
            const percentage = (insight.score / insight.max) * 100;

            return (
              <motion.div
                key={insight.title}
                className="p-4 border rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                {/* Header */}
                <div className="flex items-start gap-3 mb-3">
                  <div
                    className="p-2 rounded-lg shrink-0"
                    style={{ backgroundColor: `${insight.color}20` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: insight.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold mb-1">{insight.title}</h4>
                    <p className="text-xs text-muted-foreground">{insight.description}</p>
                  </div>
                  <div className="text-sm font-bold shrink-0">
                    {Math.round(insight.score)}/{insight.max}
                  </div>
                </div>

                {/* Progress Bar */}
                <Progress
                  value={percentage}
                  className="h-2"
                  style={
                    {
                      '--progress-background': insight.color,
                    } as React.CSSProperties
                  }
                />
              </motion.div>
            );
          })}
        </div>

        {/* Tips */}
        <div className="mt-6 p-4 bg-info/10 border border-info/20 rounded-lg">
          <h4 className="text-xs font-semibold text-info mb-2 flex items-center gap-2">
            💡 Pro Tip
          </h4>
          <p className="text-xs text-muted-foreground">
            {totalScore >= 85
              ? 'Amazing work! Keep this momentum going and inspire others.'
              : totalScore >= 70
              ? 'Great progress! Try tracking deeper work sessions (2+ hours) to boost your score.'
              : totalScore >= 55
              ? 'Good start! Focus on daily consistency - even 30 minutes counts.'
              : 'Start small! Track one activity today to begin your journey.'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
});
