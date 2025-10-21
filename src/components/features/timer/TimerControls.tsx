'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useTimerStore } from '@/lib/stores/timer-store';
import { Play, Square, RotateCcw, Timer } from 'lucide-react';

export function TimerControls() {
  const {
    isTracking,
    currentCategory,
    isPomodoroEnabled,
    togglePomodoroMode,
    pomodoroMode,
    stopTracking,
    resetTimer,
    setShowCompletionDialog,
  } = useTimerStore();

  const handleStop = () => {
    stopTracking();
    setShowCompletionDialog(true);
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset? Current progress will be lost.')) {
      resetTimer();
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Pomodoro Toggle */}
      {!isTracking && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
        >
          <Timer className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm font-medium">Pomodoro Mode</span>
          <button
            onClick={togglePomodoroMode}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              isPomodoroEnabled ? 'bg-primary' : 'bg-muted'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                isPomodoroEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </motion.div>
      )}

      {/* Control Buttons */}
      <div className="flex items-center justify-center gap-4">
        {/* Stop Button (when tracking) */}
        {isTracking && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
        >
          <Button
            size="lg"
            variant="destructive"
            className="h-16 px-8 text-lg font-semibold gap-3 shadow-lg"
            onClick={handleStop}
          >
            <Square className="w-6 h-6" />
            Stop & Save
          </Button>
        </motion.div>
      )}

      {/* Start Prompt (when not tracking) */}
      {!isTracking && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="text-center"
        >
          <div className="flex items-center gap-2 text-muted-foreground">
            <Play className="w-5 h-5" />
            <p className="text-sm">Select a category above to start</p>
          </div>
        </motion.div>
      )}

      {/* Reset Button (when tracking) */}
      {isTracking && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
        >
          <Button size="lg" variant="outline" className="h-16 px-6 gap-2" onClick={handleReset}>
            <RotateCcw className="w-5 h-5" />
            Reset
          </Button>
        </motion.div>
      )}
      </div>
    </div>
  );
}
