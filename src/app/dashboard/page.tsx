'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Save, Clock, TrendingUp } from 'lucide-react';
import { useTimerStore } from '@/lib/stores/timer-store';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { CATEGORIES, getCategoryById } from '@/constants/categories';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import confetti from 'canvas-confetti';

function formatTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function DashboardPage() {
  const {
    isTracking,
    isPaused,
    currentCategory,
    startTime,
    elapsedTime,
    setElapsedTime,
    startTracking,
    pauseTracking,
    resumeTracking,
    stopTracking,
    resetTimer,
    setCurrentCategory,
  } = useTimerStore();

  const { addActivity, getTodayActivities, getTotalTrackedTime } = useActivitiesStore();

  const [selectedCategory, setSelectedCategory] = useState(currentCategory || 'work');

  // Update timer every second
  useEffect(() => {
    if (!isTracking || isPaused || !startTime) return;

    const interval = setInterval(() => {
      const now = Date.now();
      // Handle both Date object and ISO string from persistence
      const start = typeof startTime === 'string' ? new Date(startTime).getTime() : new Date(startTime).getTime();
      const elapsed = Math.floor((now - start) / 1000);
      setElapsedTime(elapsed);
    }, 1000);

    return () => clearInterval(interval);
  }, [isTracking, isPaused, startTime, setElapsedTime]);

  // Calculate today's stats
  const todayActivities = getTodayActivities();
  const totalTimeToday = getTotalTrackedTime();
  const sessionsCount = todayActivities.filter(a => !a.inProgress).length;

  const handleStartPause = () => {
    if (!isTracking) {
      // Start new tracking
      startTracking(selectedCategory);
    } else if (isPaused) {
      // Resume
      resumeTracking();
    } else {
      // Pause
      pauseTracking();
    }
  };

  const handleStop = () => {
    if (elapsedTime > 0) {
      const category = getCategoryById(currentCategory);

      // Save activity
      addActivity({
        id: `activity-${Date.now()}`,
        category: currentCategory,
        name: category.name,
        color: category.color,
        startTime: new Date(Date.now() - elapsedTime * 1000),
        endTime: new Date(),
        timestamp: Date.now(),
        inProgress: false,
        isPomodoroEnabled: false,
        durationInSeconds: elapsedTime,
        rating: 3,
      });

      // Celebration
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });

      stopTracking();
      setTimeout(() => resetTimer(), 500);
    }
  };

  const handleCategorySelect = (categoryId: string) => {
    if (!isTracking) {
      setSelectedCategory(categoryId);
      setCurrentCategory(categoryId);
    }
  };

  const activeCategory = getCategoryById(isTracking ? currentCategory : selectedCategory);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-3">
            Daily Time Tracker
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Track your time, boost your productivity ⚡
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4"
        >
          <Card className="p-6 text-center bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-2 hover:scale-105 transition-transform">
            <div className="text-3xl mb-2">📊</div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">
              {sessionsCount}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Sessions Today</div>
          </Card>

          <Card className="p-6 text-center bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-2 hover:scale-105 transition-transform">
            <div className="text-3xl mb-2">⏱️</div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">
              {Math.floor(totalTimeToday / 3600)}h {Math.floor((totalTimeToday % 3600) / 60)}m
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Total Time</div>
          </Card>

          <Card className="p-6 text-center bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-2 hover:scale-105 transition-transform">
            <div className="text-3xl mb-2">🔥</div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">
              {sessionsCount > 0 ? Math.min(sessionsCount * 10, 100) : 0}%
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Productivity</div>
          </Card>
        </motion.div>

        {/* Main Timer Card */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-10 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-2 shadow-2xl">
            <div className="text-center space-y-6">

              {/* Category Display */}
              <motion.div
                key={activeCategory.id}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center"
              >
                <div className="text-7xl mb-4 animate-bounce">{activeCategory.emoji}</div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white capitalize">
                  {activeCategory.name}
                </h2>
              </motion.div>

              {/* Timer Display */}
              <div className="relative">
                <div
                  className="text-8xl font-bold font-mono tabular-nums tracking-tight"
                  style={{ color: activeCategory.color }}
                >
                  {formatTime(elapsedTime)}
                </div>

                {isTracking && (
                  <motion.div
                    className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <div
                      className="w-3 h-3 rounded-full animate-pulse"
                      style={{ backgroundColor: activeCategory.color }}
                    />
                    {isPaused ? 'Paused' : 'Tracking...'}
                  </motion.div>
                )}
              </div>

              {/* Control Buttons */}
              <div className="flex justify-center gap-4 pt-6">
                <Button
                  onClick={handleStartPause}
                  size="lg"
                  className="px-8 py-6 text-lg bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white shadow-lg hover:shadow-xl transition-all"
                >
                  {!isTracking ? (
                    <>
                      <Play className="w-6 h-6 mr-2" />
                      Start
                    </>
                  ) : isPaused ? (
                    <>
                      <Play className="w-6 h-6 mr-2" />
                      Resume
                    </>
                  ) : (
                    <>
                      <Pause className="w-6 h-6 mr-2" />
                      Pause
                    </>
                  )}
                </Button>

                {(isTracking || elapsedTime > 0) && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                  >
                    <Button
                      onClick={handleStop}
                      size="lg"
                      variant="outline"
                      className="px-8 py-6 text-lg border-2 hover:bg-green-50 dark:hover:bg-green-950"
                    >
                      <Save className="w-6 h-6 mr-2" />
                      Save
                    </Button>
                  </motion.div>
                )}
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Category Selection */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
            <Clock className="w-6 h-6" />
            Select Category
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {CATEGORIES.map((cat, index) => (
              <motion.button
                key={cat.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.4 + index * 0.05 }}
                onClick={() => handleCategorySelect(cat.id)}
                disabled={isTracking}
                className={`p-6 rounded-2xl transition-all duration-200 ${
                  (isTracking ? currentCategory : selectedCategory) === cat.id
                    ? 'scale-105 shadow-xl ring-4 ring-offset-2'
                    : 'hover:scale-105 shadow-md hover:shadow-lg'
                } ${
                  isTracking && currentCategory !== cat.id
                    ? 'opacity-50 cursor-not-allowed'
                    : ''
                }`}
                style={{
                  backgroundColor: (isTracking ? currentCategory : selectedCategory) === cat.id ? cat.bgColor : 'white',
                  borderColor: cat.color,
                  borderWidth: '2px',
                  ringColor: cat.color,
                }}
              >
                <div className="text-4xl mb-2">{cat.emoji}</div>
                <div
                  className="text-sm font-semibold"
                  style={{ color: (isTracking ? currentCategory : selectedCategory) === cat.id ? cat.color : '#374151' }}
                >
                  {cat.name}
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Recent Activities */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-6 h-6" />
            Recent Activities
          </h3>

          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {todayActivities.slice(0, 5).reverse().map((activity, index) => {
                const cat = getCategoryById(activity.category);
                return (
                  <motion.div
                    key={activity.id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 20, opacity: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="p-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm hover:shadow-lg transition-shadow">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div
                            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                            style={{ backgroundColor: cat.bgColor }}
                          >
                            {cat.emoji}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900 dark:text-white">
                              {cat.name}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {new Date(activity.startTime).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-bold" style={{ color: cat.color }}>
                            {formatTime(activity.durationInSeconds)}
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {todayActivities.length === 0 && (
              <Card className="p-12 text-center bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
                <div className="text-6xl mb-4">🎯</div>
                <p className="text-gray-600 dark:text-gray-400 text-lg">
                  No activities yet today. Start tracking to see your progress!
                </p>
              </Card>
            )}
          </div>
        </motion.div>

      </div>
    </div>
  );
}
