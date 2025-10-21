'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTimerStore } from '@/lib/stores/timer-store';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { designSystem } from '@/lib/design-system';

interface CircularTimerProps {
  categoryColor?: string;
}

export function CircularTimer({ categoryColor = designSystem.colors.primary[500] }: CircularTimerProps) {
  const {
    isTracking,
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
  const getTargetDuration = () => {
    if (!isPomodoroEnabled) return null;

    if (pomodoroMode === 'work') {
      return pomodoroWorkDuration * 60; // Convert to seconds
    } else {
      // Determine if it's time for a long break
      const isLongBreak = pomodoroCountLocal > 0 && pomodoroCountLocal % pomodoroSessionsBeforeLongBreak === 0;
      return (isLongBreak ? pomodoroLongBreakDuration : pomodoroBreakDuration) * 60;
    }
  };

  // Play sound notification
  const playSound = () => {
    if (!enableSounds) return;

    try {
      // Create a simple beep sound using Web Audio API
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
    } catch (error) {
      console.warn('Failed to play sound:', error);
    }
  };

  // Update elapsed time every second
  useEffect(() => {
    if (!isTracking || !startTime) return;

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
  }, [isTracking, startTime, setElapsedTime, isPomodoroEnabled, pomodoroMode, pomodoroCountLocal]);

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
          className="text-muted/20"
        />

        {/* Animated progress circle */}
        {isTracking && (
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
        {isTracking && (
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
          isTracking
            ? {
                scale: [1, 1.02, 1],
              }
            : {}
        }
        transition={{
          duration: 3,
          repeat: isTracking ? Infinity : 0,
          ease: 'easeInOut',
        }}
      >
        {/* Main time */}
        <div className="text-7xl font-bold font-mono tabular-nums" style={{ color: categoryColor }}>
          {time.main}
        </div>

        {/* Sub time (seconds when in hour mode) */}
        {time.sub && (
          <div className="text-3xl font-mono text-muted-foreground mt-1">{time.sub}</div>
        )}

        {/* Unit label / Pomodoro mode indicator */}
        <div className="text-sm text-muted-foreground uppercase tracking-wider mt-2">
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
          <div className="text-xs text-muted-foreground mt-1">
            Session {pomodoroCountLocal + 1}
          </div>
        )}

        {/* Pulse indicator */}
        {isTracking && (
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
      </motion.div>

      {/* Idle state message - moved outside circle */}
      {!isTracking && (
        <motion.div
          className="absolute -bottom-16 left-1/2 -translate-x-1/2 text-center px-6 w-full"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <p className="text-sm text-muted-foreground">Select a category below to start tracking</p>
        </motion.div>
      )}
    </div>
  );
}
