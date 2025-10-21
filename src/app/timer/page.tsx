'use client';

import { motion } from 'framer-motion';
import { CircularTimer } from '@/components/features/timer/CircularTimer';
import { CategorySuggestions } from '@/components/features/timer/CategorySuggestions';
import { TimerControls } from '@/components/features/timer/TimerControls';
import { QuickSaveDialog } from '@/components/features/timer/QuickSaveDialog';
import { useTimerStore } from '@/lib/stores/timer-store';
import { designSystem } from '@/lib/design-system';

const categories = [
  { id: 'work', color: designSystem.colors.categories.work.main },
  { id: 'personal', color: designSystem.colors.categories.personal.main },
  { id: 'learning', color: designSystem.colors.categories.learning.main },
  { id: 'spiritual', color: designSystem.colors.categories.spiritual.main },
  { id: 'business', color: designSystem.colors.categories.business.main },
  { id: 'health', color: designSystem.colors.categories.health.main },
  { id: 'planning', color: designSystem.colors.categories.planning.main },
  { id: 'break', color: designSystem.colors.categories.break.main },
];

const pageVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: 'easeOut',
    },
  },
};

export default function TimerPage() {
  const { currentCategory } = useTimerStore();

  const categoryColor =
    categories.find((c) => c.id === currentCategory)?.color || designSystem.colors.primary[500];

  return (
    <>
      <motion.div
        className="min-h-screen bg-background p-6"
        variants={pageVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Main Container */}
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-3xl font-bold mb-2">⏱️ Time Tracker</h1>
            <p className="text-muted-foreground">Track your activities with ease</p>
          </motion.div>

          {/* Timer Section */}
          <motion.div
            className="mb-12"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <CircularTimer categoryColor={categoryColor} />
          </motion.div>

          {/* Controls */}
          <motion.div
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <TimerControls />
          </motion.div>

          {/* Category Selection */}
          <motion.div
            className="max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <CategorySuggestions />
          </motion.div>

          {/* Tips Section */}
          <motion.div
            className="max-w-2xl mx-auto mt-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <div className="p-4 bg-muted/30 rounded-lg">
                <div className="text-2xl mb-2">🎯</div>
                <p className="text-xs font-medium mb-1">One-Tap Start</p>
                <p className="text-[10px] text-muted-foreground">Just pick a category and go!</p>
              </div>
              <div className="p-4 bg-muted/30 rounded-lg">
                <div className="text-2xl mb-2">💡</div>
                <p className="text-xs font-medium mb-1">Smart Suggestions</p>
                <p className="text-[10px] text-muted-foreground">AI picks based on your habits</p>
              </div>
              <div className="p-4 bg-muted/30 rounded-lg">
                <div className="text-2xl mb-2">⚡</div>
                <p className="text-xs font-medium mb-1">Quick Save</p>
                <p className="text-[10px] text-muted-foreground">No forms, just save & go</p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Completion Dialog */}
      <QuickSaveDialog />
    </>
  );
}
