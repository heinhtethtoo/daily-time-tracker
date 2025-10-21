/**
 * useWakeLock Hook
 *
 * Prevents screen from sleeping during Pomodoro sessions
 * Uses the Screen Wake Lock API
 */

import { useState, useEffect, useCallback } from 'react';

interface UseWakeLockReturn {
  isSupported: boolean;
  isActive: boolean;
  request: () => Promise<boolean>;
  release: () => Promise<void>;
}

export function useWakeLock(): UseWakeLockReturn {
  const [isSupported, setIsSupported] = useState(false);
  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null);
  const [isActive, setIsActive] = useState(false);

  // Check for Wake Lock API support
  useEffect(() => {
    if (typeof window !== 'undefined' && 'wakeLock' in navigator) {
      setIsSupported(true);
    }
  }, []);

  /**
   * Request wake lock
   */
  const request = useCallback(async (): Promise<boolean> => {
    if (!isSupported) {
      console.warn('Wake Lock API is not supported');
      return false;
    }

    try {
      const lock = await navigator.wakeLock.request('screen');
      setWakeLock(lock);
      setIsActive(true);

      // Listen for wake lock release
      lock.addEventListener('release', () => {
        console.log('Wake Lock released');
        setIsActive(false);
        setWakeLock(null);
      });

      console.log('Wake Lock acquired');
      return true;
    } catch (err) {
      console.error(`Wake Lock request failed: ${err}`);
      return false;
    }
  }, [isSupported]);

  /**
   * Release wake lock
   */
  const release = useCallback(async (): Promise<void> => {
    if (wakeLock) {
      try {
        await wakeLock.release();
        setWakeLock(null);
        setIsActive(false);
        console.log('Wake Lock manually released');
      } catch (err) {
        console.error(`Wake Lock release failed: ${err}`);
      }
    }
  }, [wakeLock]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (wakeLock) {
        wakeLock.release().catch(console.error);
      }
    };
  }, [wakeLock]);

  // Re-request wake lock when page becomes visible
  useEffect(() => {
    if (!isSupported) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isActive && !wakeLock) {
        console.log('Page visible again, re-requesting wake lock');
        request();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isSupported, isActive, wakeLock, request]);

  return {
    isSupported,
    isActive,
    request,
    release,
  };
}
