'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Save, Coffee } from 'lucide-react';
import { useTimerStore } from '@/lib/stores/timer-store';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { formatDuration } from '@/utils/format';
import { designSystem } from '@/lib/design-system';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import confetti from 'canvas-confetti';

const categories = [
  { id: 'work', label: 'Work', icon: '💼', color: designSystem.colors.categories.work },
  { id: 'personal', label: 'Personal', icon: '🏠', color: designSystem.colors.categories.personal },
  { id: 'learning', label: 'Learning', icon: '📚', color: designSystem.colors.categories.learning },
  { id: 'spiritual', label: 'Spiritual', icon: '🧘', color: designSystem.colors.categories.spiritual },
  { id: 'business', label: 'Business', icon: '📈', color: designSystem.colors.categories.business },
  { id: 'health', label: 'Health', icon: '🏃', color: designSystem.colors.categories.health },
  { id: 'planning', label: 'Planning', icon: '📅', color: designSystem.colors.categories.planning },
  { id: 'break', label: 'Break', icon: '☕', color: designSystem.colors.categories.break },
];

export function TimerTab() {
  const {
    isRunning,
    elapsedTime,
    currentCategory,
    startTimer,
    pauseTimer,
    resetTimer,
    setCategory
  } = useTimerStore();

  const { addActivity } = useActivitiesStore();
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  // Calculate circular progress
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const maxTime = 3600; // 1 hour max for visualization
  const progress = Math.min(elapsedTime / maxTime, 1);
  const strokeDashoffset = circumference - (progress * circumference);

  const selectedCategory = categories.find(c => c.id === currentCategory) || categories[0];

  const handleCategorySelect = (categoryId: string) => {
    if (!isRunning) {
      setCategory(categoryId);
    }
  };

  const handleStartPause = () => {
    if (isRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  };

  const handleSave = () => {
    if (elapsedTime > 0) {
      addActivity({
        category: currentCategory,
        duration: elapsedTime,
        notes: '',
        rating: 0,
      });

      // Celebrate!
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      resetTimer();
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset the timer?')) {
      resetTimer();
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      {/* Timer Display */}
      <motion.div
        className="flex flex-col items-center justify-center mb-8"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Circular Timer with Glassmorphism */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full blur-3xl opacity-20" />

          <Card className="relative p-8 backdrop-blur-xl bg-white/30 dark:bg-gray-900/30 border border-white/20 dark:border-gray-800/20 rounded-full shadow-2xl">
            <svg className="w-64 h-64 -rotate-90">
              {/* Background circle */}
              <circle
                cx="128"
                cy="128"
                r={radius}
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
                className="text-gray-200 dark:text-gray-700"
              />
              {/* Progress circle */}
              <circle
                cx="128"
                cy="128"
                r={radius}
                stroke={selectedCategory.color.main}
                strokeWidth="4"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500 ease-linear"
                strokeLinecap="round"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.div
                animate={isRunning ? { scale: [1, 1.05, 1] } : {}}
                transition={{ repeat: Infinity, duration: 2 }}
                className="text-6xl mb-2"
              >
                {selectedCategory.icon}
              </motion.div>
              <div className="text-4xl font-bold text-gray-900 dark:text-white">
                {formatDuration(elapsedTime)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1 capitalize">
                {selectedCategory.label}
              </div>
            </div>
          </Card>
        </div>
      </motion.div>

      {/* Control Buttons */}
      <motion.div
        className="flex justify-center space-x-4 mb-8"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            onClick={handleStartPause}
            size="lg"
            className={cn(
              "px-8 py-6 rounded-2xl shadow-lg",
              isRunning
                ? "bg-gradient-to-r from-red-500 to-orange-600 hover:from-red-600 hover:to-orange-700"
                : "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            )}
          >
            {isRunning ? (
              <>
                <Pause className="w-6 h-6 mr-2" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-6 h-6 mr-2" />
                Start
              </>
            )}
          </Button>
        </motion.div>

        {elapsedTime > 0 && (
          <>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                onClick={handleSave}
                size="lg"
                variant="outline"
                className="px-6 py-6 rounded-2xl border-2"
              >
                <Save className="w-6 h-6 mr-2" />
                Save
              </Button>
            </motion.div>

            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                onClick={handleReset}
                size="lg"
                variant="ghost"
                className="px-6 py-6 rounded-2xl"
              >
                <RotateCcw className="w-6 h-6" />
              </Button>
            </motion.div>
          </>
        )}
      </motion.div>

      {/* Category Selection */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <h3 className="text-lg font-semibold mb-4 text-center text-gray-900 dark:text-white">
          Select Category
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-2xl mx-auto">
          {categories.map((category) => (
            <motion.div
              key={category.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Card
                className={cn(
                  "p-4 cursor-pointer transition-all duration-300 backdrop-blur-sm border-2",
                  currentCategory === category.id
                    ? "border-indigo-500 shadow-lg bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30"
                    : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white/70 dark:bg-gray-900/70",
                  isRunning && "opacity-50 cursor-not-allowed"
                )}
                onClick={() => handleCategorySelect(category.id)}
              >
                <div className="flex flex-col items-center space-y-2">
                  <div className="text-2xl">{category.icon}</div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {category.label}
                  </span>
                </div>
                {currentCategory === category.id && (
                  <motion.div
                    layoutId="categoryIndicator"
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-indigo-500/10 to-purple-500/10"
                  />
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Quick Tips */}
      <motion.div
        className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="p-4 text-center backdrop-blur-sm bg-white/70 dark:bg-gray-900/70">
          <Coffee className="w-8 h-8 text-amber-500 mx-auto mb-2" />
          <p className="text-xs font-medium text-gray-900 dark:text-white">25-min Focus</p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            Use Pomodoro technique
          </p>
        </Card>

        <Card className="p-4 text-center backdrop-blur-sm bg-white/70 dark:bg-gray-900/70">
          <div className="text-2xl mb-2">🎯</div>
          <p className="text-xs font-medium text-gray-900 dark:text-white">Stay Focused</p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            One task at a time
          </p>
        </Card>

        <Card className="p-4 text-center backdrop-blur-sm bg-white/70 dark:bg-gray-900/70">
          <div className="text-2xl mb-2">💪</div>
          <p className="text-xs font-medium text-gray-900 dark:text-white">Build Habits</p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            Track consistently
          </p>
        </Card>
      </motion.div>
    </div>
  );
}