/**
 * useIdleDetection Hook
 *
 * Detects user inactivity during time tracking
 * Alerts user after specified threshold
 */

import { useState, useEffect, useCallback, useRef } from 'react';

interface UseIdleDetectionOptions {
  enabled: boolean;
  threshold: number; // in minutes
  onIdle?: (idleMinutes: number) => void;
}

interface UseIdleDetectionReturn {
  isIdle: boolean;
  idleTime: number; // in minutes
  resetIdleTimer: () => void;
  lastActivity: Date;
}

export function useIdleDetection({
  enabled,
  threshold,
  onIdle,
}: UseIdleDetectionOptions): UseIdleDetectionReturn {
  const [isIdle, setIsIdle] = useState(false);
  const [idleTime, setIdleTime] = useState(0);
  const [lastActivity, setLastActivity] = useState(new Date());

  const idleCheckInterval = useRef<NodeJS.Timeout | null>(null);
  const thresholdMs = threshold * 60 * 1000; // Convert minutes to milliseconds

  /**
   * Reset idle timer
   */
  const resetIdleTimer = useCallback(() => {
    setLastActivity(new Date());
    setIsIdle(false);
    setIdleTime(0);
  }, []);

  /**
   * Handle user activity
   */
  const handleActivity = useCallback(() => {
    resetIdleTimer();
  }, [resetIdleTimer]);

  // Set up activity listeners
  useEffect(() => {
    if (!enabled) return;

    const events = ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'];

    events.forEach((event) => {
      window.addEventListener(event, handleActivity);
    });

    return () => {
      events.forEach((event) => {
        window.removeEventListener(event, handleActivity);
      });
    };
  }, [enabled, handleActivity]);

  // Check for idle time periodically
  useEffect(() => {
    if (!enabled) {
      setIsIdle(false);
      setIdleTime(0);
      return;
    }

    // Check every minute
    idleCheckInterval.current = setInterval(() => {
      const now = new Date();
      const timeSinceLastActivity = now.getTime() - lastActivity.getTime();
      const minutesIdle = Math.floor(timeSinceLastActivity / 60000);

      setIdleTime(minutesIdle);

      // Trigger idle state if threshold exceeded
      if (timeSinceLastActivity > thresholdMs && !isIdle) {
        setIsIdle(true);
        onIdle?.(minutesIdle);
      }
    }, 60000); // Check every minute

    return () => {
      if (idleCheckInterval.current) {
        clearInterval(idleCheckInterval.current);
      }
    };
  }, [enabled, lastActivity, thresholdMs, isIdle, onIdle]);

  return {
    isIdle,
    idleTime,
    resetIdleTimer,
    lastActivity,
  };
}
