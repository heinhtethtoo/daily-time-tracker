'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useTimerStore } from '@/lib/stores/timer-store';
import { useSettingsStore } from '@/lib/stores/settings-store';

interface CircularTimerProps {
  categoryColor?: string;
}

export function CircularTimer({ categoryColor = '#6366F1' }: CircularTimerProps) {
  const {
    isTracking,
    isPaused,
    startTime,
    elapsedTime,
    setElapsedTime,
    isPomodoroEnabled,
    pomodoroMode,
    setPomodoroMode,
    incrementPomodoroCount,
    setShowBreakDialog,
  } = useTimerStore();

  const {
    pomodoroWorkDuration,
    pomodoroBreakDuration,
    pomodoroLongBreakDuration,
    pomodoroSessionsBeforeLongBreak,
    enableSounds,
  } = useSettingsStore();

  const [displayTime, setDisplayTime] = useState(0);
  const [pomodoroCountLocal, setPomodoroCountLocal] = useState(0);

  // Calculate target duration based on Pomodoro mode
  const getTargetDuration = useCallback(() => {
    if (!isPomodoroEnabled) return null;

    if (pomodoroMode === 'work') {
      return pomodoroWorkDuration * 60; // Convert to seconds
    } else {
      // Determine if it's time for a long break
      const isLongBreak = pomodoroCountLocal > 0 && pomodoroCountLocal % pomodoroSessionsBeforeLongBreak === 0;
      return (isLongBreak ? pomodoroLongBreakDuration : pomodoroBreakDuration) * 60;
    }
  }, [
    isPomodoroEnabled,
    pomodoroMode,
    pomodoroWorkDuration,
    pomodoroBreakDuration,
    pomodoroLongBreakDuration,
    pomodoroSessionsBeforeLongBreak,
    pomodoroCountLocal,
  ]);

  // Play sound notification with error handling
  const playSound = useCallback(() => {
    if (!enableSounds) return;

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) {
        console.warn('Web Audio API not supported');
        return;
      }

      const audioContext = new AudioContextClass();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);

      // Cleanup
      setTimeout(() => {
        try {
          audioContext.close();
        } catch (e) {
          // Ignore cleanup errors
        }
      }, 600);
    } catch (error) {
      if (error instanceof DOMException) {
        console.warn('Audio playback blocked by browser:', error.message);
      } else {
        console.warn('Failed to play sound:', error);
      }
    }
  }, [enableSounds]);

  // Update elapsed time every second
  useEffect(() => {
    if (!isTracking || isPaused || !startTime) return;

    const interval = setInterval(() => {
      const now = new Date();
      const elapsed = Math.floor((now.getTime() - new Date(startTime).getTime()) / 1000);
      setElapsedTime(elapsed);
      setDisplayTime(elapsed);

      // Pomodoro countdown logic
      if (isPomodoroEnabled) {
        const targetDuration = getTargetDuration();
        if (targetDuration && elapsed >= targetDuration) {
          // Timer completed!
          playSound();

          if (pomodoroMode === 'work') {
            // Work session completed -> switch to break
            incrementPomodoroCount();
            setPomodoroCountLocal(prev => prev + 1);
            setPomodoroMode('break');
            setShowBreakDialog(true);
          } else {
            // Break completed -> switch to work
            setPomodoroMode('work');
          }
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [
    isTracking,
    isPaused,
    startTime,
    setElapsedTime,
    isPomodoroEnabled,
    pomodoroMode,
    getTargetDuration,
    playSound,
    incrementPomodoroCount,
    setPomodoroMode,
    setShowBreakDialog,
  ]);

  // Format time display
  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return {
        main: `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`,
        sub: secs.toString().padStart(2, '0'),
        unit: 'hours',
      };
    }
    return {
      main: `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`,
      sub: '',
      unit: mins > 0 ? 'minutes' : 'seconds',
    };
  };

  // Calculate display time (countdown for Pomodoro, count up otherwise)
  const targetDuration = getTargetDuration();
  const timeToDisplay = isPomodoroEnabled && targetDuration
    ? Math.max(0, targetDuration - displayTime) // Countdown
    : displayTime; // Count up

  const time = formatTime(timeToDisplay);
  const circumference = 2 * Math.PI * 140; // radius = 140

  // Calculate progress for visual feedback
  let progressPercent = 0;
  if (isPomodoroEnabled && targetDuration) {
    // For Pomodoro: show progress towards target
    progressPercent = (displayTime / targetDuration) * 100;
  } else {
    // Normal mode: resets every hour
    const progressSeconds = displayTime % 3600;
    progressPercent = (progressSeconds / 3600) * 100;
  }

  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      {/* SVG Circle */}
      <svg className="w-80 h-80 -rotate-90" viewBox="0 0 320 320">
        {/* Background circle */}
        <circle
          cx="160"
          cy="160"
          r="140"
          stroke="currentColor"
          strokeWidth="12"
          fill="none"
          className="text-gray-200 dark:text-gray-700"
        />

        {/* Animated progress circle */}
        {isTracking && !isPaused && (
          <motion.circle
            cx="160"
            cy="160"
            r="140"
            stroke={categoryColor}
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{
              filter: `drop-shadow(0 0 8px ${categoryColor}40)`,
            }}
            initial={{ strokeDashoffset: circumference }}
            animate={{
              strokeDashoffset: strokeDashoffset,
            }}
            transition={{ duration: 1, ease: 'linear' }}
          />
        )}

        {/* Breathing animation when tracking */}
        {isTracking && !isPaused && (
          <motion.circle
            cx="160"
            cy="160"
            r="130"
            stroke={categoryColor}
            strokeWidth="2"
            fill="none"
            opacity="0.3"
            animate={{
              r: [130, 145, 130],
              opacity: [0.3, 0.1, 0.3],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        )}
      </svg>

      {/* Time Display */}
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center"
        animate={
          isTracking && !isPaused
            ? {
                scale: [1, 1.02, 1],
              }
            : {}
        }
        transition={{
          duration: 3,
          repeat: (isTracking && !isPaused) ? Infinity : 0,
          ease: 'easeInOut',
        }}
      >
        {/* Main time */}
        <div className="text-7xl font-bold font-mono tabular-nums" style={{ color: categoryColor }}>
          {time.main}
        </div>

        {/* Sub time (seconds when in hour mode) */}
        {time.sub && (
          <div className="text-3xl font-mono text-gray-600 dark:text-gray-400 mt-1">{time.sub}</div>
        )}

        {/* Unit label / Pomodoro mode indicator */}
        <div className="text-sm text-gray-600 dark:text-gray-400 uppercase tracking-wider mt-2">
          {isTracking
            ? isPomodoroEnabled
              ? pomodoroMode === 'work'
                ? '🍅 Work Session'
                : '☕ Break Time'
              : time.unit
            : 'Ready'}
        </div>

        {/* Pomodoro session count */}
        {isPomodoroEnabled && isTracking && pomodoroMode === 'work' && pomodoroCountLocal > 0 && (
          <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
            Session {pomodoroCountLocal + 1}
          </div>
        )}

        {/* Pulse indicator */}
        {isTracking && !isPaused && (
          <motion.div
            className="w-3 h-3 rounded-full mt-4"
            style={{ backgroundColor: categoryColor }}
            animate={{
              scale: [1, 1.5, 1],
              opacity: [1, 0.5, 1],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        )}

        {/* Paused indicator */}
        {isTracking && isPaused && (
          <div className="mt-4 text-sm text-orange-600 dark:text-orange-400 font-semibold">
            ⏸️ Paused
          </div>
        )}
      </motion.div>

      {/* Idle state message */}
      {!isTracking && (
        <motion.div
          className="absolute -bottom-16 left-1/2 -translate-x-1/2 text-center px-6 w-full"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <p className="text-sm text-gray-600 dark:text-gray-400">Select a category to start tracking</p>
        </motion.div>
      )}
    </div>
  );
}
