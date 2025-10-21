/**
 * usePomodoro Hook
 *
 * Manages Pomodoro timer logic, mode switching, and notifications
 */

import { useEffect, useCallback } from 'react';
import { useTimerStore } from '@/lib/stores/timer-store';
import { playWorkCompleteSound, playBreakCompleteSound } from '@/lib/utils/audio';
import { getTimeRemaining, calculateProgress } from '@/lib/utils/time';

interface UsePomodoroReturn {
  enabled: boolean;
  mode: 'work' | 'break';
  count: number;
  progress: number;
  timeRemaining: string;
  sessionDisplay: string;
  togglePomodoro: () => void;
  selectBreak: (minutes: number) => void;
}

export function usePomodoro(): UsePomodoroReturn {
  const {
    isPomodoroEnabled,
    pomodoroMode,
    pomodoroCount,
    breakDuration,
    elapsedTime,
    isTracking,
    setShowBreakDialog,
    setPomodoroMode,
    setBreakDuration,
    incrementPomodoroCount,
    addBreakTime,
    setIsBreakTracked,
    isBreakTracked,
    startTime,
    togglePomodoroMode,
  } = useTimerStore();

  const workDuration = 25; // 25 minutes work session

  /**
   * Get total duration in seconds based on current mode
   */
  const getTotalDuration = useCallback((): number => {
    return pomodoroMode === 'work'
      ? workDuration * 60
      : breakDuration * 60;
  }, [pomodoroMode, breakDuration]);

  /**
   * Calculate progress percentage
   */
  const progress = calculateProgress(elapsedTime, getTotalDuration());

  /**
   * Get time remaining in MM:SS format
   */
  const timeRemaining = getTimeRemaining(getTotalDuration(), elapsedTime);

  /**
   * Get session display text
   */
  const sessionDisplay =
    pomodoroMode === 'work'
      ? `${workDuration}min Work Session`
      : `${breakDuration}min Break`;

  /**
   * Handle work session completion
   */
  const handleWorkComplete = useCallback(() => {
    console.log('🍅 Work session completed!');

    // Play completion sound
    playWorkCompleteSound();

    // Switch to break mode
    setPomodoroMode('break');
    setShowBreakDialog(true);
    setIsBreakTracked(false);

    // Show browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Pomodoro Complete! 🍅', {
        body: 'Great job! Time for a break.',
        icon: '/icon-192.svg',
      });
    }
  }, [setPomodoroMode, setShowBreakDialog, setIsBreakTracked]);

  /**
   * Handle break completion
   */
  const handleBreakComplete = useCallback(() => {
    console.log('☕ Break completed!');

    // Add break time to total if not already tracked
    if (!isBreakTracked) {
      addBreakTime(breakDuration * 60);
      setIsBreakTracked(true);
    }

    // Play completion sound
    playBreakCompleteSound();

    // Switch to work mode
    setPomodoroMode('work');
    incrementPomodoroCount();

    // Show browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Break Complete! ⏰', {
        body: 'Break time is over. Let\'s get back to work!',
        icon: '/icon-192.svg',
      });
    }
  }, [
    isBreakTracked,
    addBreakTime,
    breakDuration,
    setIsBreakTracked,
    setPomodoroMode,
    incrementPomodoroCount,
  ]);

  /**
   * Check for session completion
   */
  useEffect(() => {
    if (!isPomodoroEnabled || !isTracking) return;

    const totalDuration = getTotalDuration();

    if (elapsedTime >= totalDuration) {
      if (pomodoroMode === 'work') {
        handleWorkComplete();
      } else {
        handleBreakComplete();
      }
    }
  }, [
    isPomodoroEnabled,
    isTracking,
    elapsedTime,
    pomodoroMode,
    getTotalDuration,
    handleWorkComplete,
    handleBreakComplete,
  ]);

  /**
   * Handle break selection
   */
  const selectBreak = useCallback(
    (minutes: number) => {
      setShowBreakDialog(false);

      if (minutes === 0) {
        // Skip break and continue working
        setPomodoroMode('work');
        incrementPomodoroCount();
      } else {
        // Set chosen break duration and start break
        setBreakDuration(minutes);
      }
    },
    [setShowBreakDialog, setPomodoroMode, incrementPomodoroCount, setBreakDuration]
  );

  /**
   * Request notification permission on mount
   */
  useEffect(() => {
    if (
      'Notification' in window &&
      Notification.permission === 'default'
    ) {
      Notification.requestPermission();
    }
  }, []);

  return {
    enabled: isPomodoroEnabled,
    mode: pomodoroMode,
    count: pomodoroCount,
    progress,
    timeRemaining,
    sessionDisplay,
    togglePomodoro: togglePomodoroMode,
    selectBreak,
  };
}
