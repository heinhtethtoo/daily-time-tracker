'use client';

import { Suspense } from 'react';
import { motion } from 'framer-motion';
import { WeeklyChart } from '@/components/features/insights/WeeklyChart';
import { CategoryBreakdown } from '@/components/features/insights/CategoryBreakdown';
import { FocusInsights } from '@/components/features/insights/FocusInsights';
import { AchievementGrid } from '@/components/features/insights/AchievementGrid';
import { WeeklyChartSkeleton, FocusInsightsSkeleton } from '@/components/ui/widget-skeleton';
import { BarChart3 } from 'lucide-react';

export default function InsightsPage() {
  return (
    <div className="min-h-screen p-6 space-y-6">
      {/* Header */}
      <motion.div
        className="space-y-2"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary/10 rounded-xl">
            <BarChart3 className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Insights</h1>
            <p className="text-muted-foreground">
              Deep dive into your productivity patterns and achievements
            </p>
          </div>
        </div>
      </motion.div>

      {/* Charts Section */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Suspense fallback={<WeeklyChartSkeleton />}>
          <WeeklyChart />
        </Suspense>
        <CategoryBreakdown />
      </motion.div>

      {/* Focus Insights Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Suspense fallback={<FocusInsightsSkeleton />}>
          <FocusInsights />
        </Suspense>
      </motion.div>

      {/* Achievements Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <AchievementGrid />
      </motion.div>
    </div>
  );
}
