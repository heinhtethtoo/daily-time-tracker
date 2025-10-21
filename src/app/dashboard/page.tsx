'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  Play,
  Pause,
  Save
} from 'lucide-react';
import { useTimerStore } from '@/lib/stores/timer-store';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { designSystem } from '@/lib/design-system';
import confetti from 'canvas-confetti';

const categories = [
  { id: 'work', label: 'Work', icon: '💼', color: '#4F46E5' },
  { id: 'personal', label: 'Personal', icon: '🏠', color: '#10B981' },
  { id: 'learning', label: 'Learning', icon: '📚', color: '#F59E0B' },
  { id: 'spiritual', label: 'Spiritual', icon: '🧘', color: '#8B5CF6' },
  { id: 'business', label: 'Business', icon: '📈', color: '#EF4444' },
  { id: 'health', label: 'Health', icon: '🏃', color: '#EC4899' },
  { id: 'planning', label: 'Planning', icon: '📅', color: '#06B6D4' },
  { id: 'break', label: 'Break', icon: '☕', color: '#6B7280' },
];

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
    isRunning,
    elapsedTime,
    currentCategory,
    startTimer,
    pauseTimer,
    resetTimer,
    setCategory
  } = useTimerStore();

  const { activities, addActivity, streak } = useActivitiesStore();

  const selectedCategory = categories.find(c => c.id === currentCategory) || categories[0];

  // Calculate today's stats
  const today = new Date().toDateString();
  const todayActivities = activities.filter(a =>
    new Date(a.startTime).toDateString() === today
  );
  const totalTimeToday = todayActivities.reduce((acc, a) => acc + a.duration, 0);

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

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      resetTimer();
      alert('Activity saved! 🎉');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Daily Time Tracker
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track your time, boost your productivity
          </p>
        </motion.div>

        {/* Stats Row */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4"
        >
          <Card className="p-4 text-center bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm">
            <div className="text-2xl mb-1">🔥</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{streak}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Day Streak</div>
          </Card>

          <Card className="p-4 text-center bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm">
            <div className="text-2xl mb-1">⏱️</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {Math.floor(totalTimeToday / 60)}m
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Today</div>
          </Card>

          <Card className="p-4 text-center bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm">
            <div className="text-2xl mb-1">📊</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {todayActivities.length}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Sessions</div>
          </Card>
        </motion.div>

        {/* Timer Display */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-8 text-center bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm">
            <div className="text-6xl mb-4">{selectedCategory.icon}</div>
            <div className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-2">
              {formatTime(elapsedTime)}
            </div>
            <div className="text-lg text-gray-600 dark:text-gray-400 mb-6 capitalize">
              {selectedCategory.label}
            </div>

            {/* Timer Controls */}
            <div className="flex gap-3 justify-center">
              <Button
                onClick={handleStartPause}
                size="lg"
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-8"
              >
                {isRunning ? (
                  <>
                    <Pause className="w-5 h-5 mr-2" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 mr-2" />
                    Start
                  </>
                )}
              </Button>

              {elapsedTime > 0 && (
                <Button
                  onClick={handleSave}
                  size="lg"
                  variant="outline"
                  className="border-2"
                >
                  <Save className="w-5 h-5 mr-2" />
                  Save
                </Button>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Category Selection */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
            Select Category
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => !isRunning && setCategory(cat.id)}
                disabled={isRunning}
                className={`p-4 rounded-xl transition-all ${
                  currentCategory === cat.id
                    ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg scale-105'
                    : 'bg-white/70 dark:bg-gray-900/70 hover:bg-gray-50 dark:hover:bg-gray-800'
                } ${isRunning ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
              >
                <div className="text-3xl mb-2">{cat.icon}</div>
                <div className="text-sm font-medium">{cat.label}</div>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Recent Activities */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
            Recent Activities
          </h3>
          <div className="space-y-2">
            {todayActivities.slice(0, 5).map((activity) => {
              const cat = categories.find(c => c.id === activity.category);
              return (
                <Card
                  key={activity.id}
                  className="p-3 bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{cat?.icon}</div>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white capitalize">
                          {activity.category}
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(activity.startTime).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {Math.floor(activity.duration / 60)}m
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}

            {todayActivities.length === 0 && (
              <Card className="p-8 text-center bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm">
                <div className="text-4xl mb-2">📝</div>
                <p className="text-gray-600 dark:text-gray-400">
                  No activities today. Start tracking!
                </p>
              </Card>
            )}
          </div>
        </motion.div>

      </div>
    </div>
  );
}
