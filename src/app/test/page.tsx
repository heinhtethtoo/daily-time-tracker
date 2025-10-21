'use client';

/**
 * Test Page - Test All New Features
 *
 * This page tests:
 * - Audio utilities (spiritual tones)
 * - Time formatting
 * - Wake Lock hook
 * - Idle Detection hook
 * - Pomodoro hook
 * - All dialog components
 */

import { useState } from 'react';
import { Play, Pause, Volume2, Lock, Eye, Clock, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import {
  playSpiritualTone,
  playWorkCompleteSound,
  playBreakCompleteSound,
  playAchievementSound,
  SpiritualFrequencies,
} from '@/lib/utils/audio';
import {
  formatTime,
  formatTimeCompact,
  formatTimeHumanReadable,
  getRelativeTime,
  getCurrentDay,
  getCurrentDate,
} from '@/lib/utils/time';
import { useWakeLock, useIdleDetection } from '@/lib/hooks';
import {
  BreakSelectionDialog,
  IdleDetectionDialog,
  CompletionDialog,
} from '@/components/dialogs';

export default function TestPage() {
  // Test states
  const [testSeconds, setTestSeconds] = useState(3665); // 1h 1m 5s
  const [showBreakDialog, setShowBreakDialog] = useState(false);
  const [showIdleDialog, setShowIdleDialog] = useState(false);
  const [showCompletionDialog, setShowCompletionDialog] = useState(false);

  // Wake Lock hook
  const { isSupported: wakeLockSupported, isActive: wakeLockActive, request: requestWakeLock, release: releaseWakeLock } = useWakeLock();

  // Idle Detection hook
  const { isIdle, idleTime, resetIdleTimer } = useIdleDetection({
    enabled: true,
    threshold: 1, // 1 minute for testing
    onIdle: (minutes) => {
      console.log(`User idle for ${minutes} minutes`);
      setShowIdleDialog(true);
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            🧪 Feature Test Lab
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Test all newly implemented features
          </p>
          <div className="mt-4 text-sm text-gray-500">
            Server: <span className="font-mono text-green-600">http://localhost:3002/test</span>
          </div>
        </div>

        {/* Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Audio Tests */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Volume2 className="h-5 w-5" />
                Audio Utilities
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm text-gray-600 mb-4">
                Test spiritual tones and sound effects
              </div>

              <Button
                onClick={() => playSpiritualTone(SpiritualFrequencies.HEALING)}
                className="w-full"
              >
                Play 432Hz (Healing)
              </Button>

              <Button
                onClick={() => playSpiritualTone(SpiritualFrequencies.TRANSFORMATION)}
                className="w-full"
                variant="outline"
              >
                Play 528Hz (Transformation)
              </Button>

              <Button
                onClick={playWorkCompleteSound}
                className="w-full bg-blue-500 hover:bg-blue-600"
              >
                Work Complete Sound 🍅
              </Button>

              <Button
                onClick={playBreakCompleteSound}
                className="w-full bg-green-500 hover:bg-green-600"
              >
                Break Complete Sound ☕
              </Button>

              <Button
                onClick={playAchievementSound}
                className="w-full bg-purple-500 hover:bg-purple-600"
              >
                Achievement Sound 🎉
              </Button>
            </CardContent>
          </Card>

          {/* Time Formatting Tests */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Time Formatting
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm text-gray-600 mb-2">
                Test time: {testSeconds} seconds
              </div>

              <div className="space-y-2 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                <div>
                  <span className="text-xs text-gray-500">formatTime:</span>
                  <div className="font-mono text-lg">{formatTime(testSeconds)}</div>
                </div>

                <div>
                  <span className="text-xs text-gray-500">formatTimeCompact:</span>
                  <div className="font-mono text-lg">{formatTimeCompact(testSeconds)}</div>
                </div>

                <div>
                  <span className="text-xs text-gray-500">formatTimeHumanReadable:</span>
                  <div className="text-sm">{formatTimeHumanReadable(testSeconds)}</div>
                </div>

                <div>
                  <span className="text-xs text-gray-500">getCurrentDay:</span>
                  <div className="text-sm">{getCurrentDay()}</div>
                </div>

                <div>
                  <span className="text-xs text-gray-500">getCurrentDate:</span>
                  <div className="text-sm">{getCurrentDate()}</div>
                </div>

                <div>
                  <span className="text-xs text-gray-500">getRelativeTime:</span>
                  <div className="text-sm">{getRelativeTime(new Date(Date.now() - 7200000))}</div>
                </div>
              </div>

              <Button
                onClick={() => setTestSeconds(testSeconds + 60)}
                className="w-full"
                variant="outline"
              >
                Add 1 Minute
              </Button>
            </CardContent>
          </Card>

          {/* Wake Lock Tests */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Wake Lock API
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Supported:</span>
                  <span className={wakeLockSupported ? 'text-green-600' : 'text-red-600'}>
                    {wakeLockSupported ? '✅ Yes' : '❌ No'}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Status:</span>
                  <span className={wakeLockActive ? 'text-green-600' : 'text-gray-400'}>
                    {wakeLockActive ? '🔒 Active' : '🔓 Inactive'}
                  </span>
                </div>
              </div>

              {wakeLockSupported && (
                <>
                  <Button
                    onClick={requestWakeLock}
                    disabled={wakeLockActive}
                    className="w-full"
                  >
                    Request Wake Lock
                  </Button>

                  <Button
                    onClick={releaseWakeLock}
                    disabled={!wakeLockActive}
                    className="w-full"
                    variant="outline"
                  >
                    Release Wake Lock
                  </Button>
                </>
              )}

              <div className="text-xs text-gray-500 mt-4">
                Wake Lock prevents screen from sleeping during Pomodoro sessions
              </div>
            </CardContent>
          </Card>

          {/* Idle Detection Tests */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Idle Detection
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Status:</span>
                  <span className={isIdle ? 'text-yellow-600' : 'text-green-600'}>
                    {isIdle ? '💤 Idle' : '👀 Active'}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Idle Time:</span>
                  <span className="font-mono">{idleTime} min</span>
                </div>
              </div>

              <Button
                onClick={resetIdleTimer}
                className="w-full"
              >
                Reset Idle Timer
              </Button>

              <Button
                onClick={() => setShowIdleDialog(true)}
                className="w-full"
                variant="outline"
              >
                Show Idle Dialog
              </Button>

              <div className="text-xs text-gray-500 mt-4">
                Threshold: 1 minute (for testing). Move mouse to reset.
              </div>
            </CardContent>
          </Card>

          {/* Dialog Tests */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Dialog Components
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  onClick={() => setShowBreakDialog(true)}
                  className="bg-green-500 hover:bg-green-600"
                >
                  Break Selection Dialog
                </Button>

                <Button
                  onClick={() => setShowIdleDialog(true)}
                  className="bg-yellow-500 hover:bg-yellow-600"
                >
                  Idle Detection Dialog
                </Button>

                <Button
                  onClick={() => setShowCompletionDialog(true)}
                  className="bg-blue-500 hover:bg-blue-600"
                >
                  Completion Dialog
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card className="border-blue-200 bg-blue-50 dark:bg-blue-900/20">
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              📝 Testing Instructions
            </h3>
            <ul className="text-sm space-y-1 text-gray-700 dark:text-gray-300">
              <li>• <strong>Audio</strong>: Click buttons to hear different spiritual tones (432Hz healing frequency)</li>
              <li>• <strong>Time</strong>: See how different time formats display the same duration</li>
              <li>• <strong>Wake Lock</strong>: Request to keep screen awake (useful for Pomodoro)</li>
              <li>• <strong>Idle Detection</strong>: Stop moving mouse for 1 minute to trigger idle alert</li>
              <li>• <strong>Dialogs</strong>: Test all interactive dialogs for Pomodoro workflow</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Dialogs */}
      <BreakSelectionDialog
        open={showBreakDialog}
        onSelect={(minutes) => {
          console.log(`Selected ${minutes} minute break`);
          setShowBreakDialog(false);
        }}
      />

      <IdleDetectionDialog
        open={showIdleDialog}
        idleMinutes={idleTime}
        activityName="Test Activity"
        onKeepTracking={() => {
          console.log('Keep tracking');
          setShowIdleDialog(false);
          resetIdleTimer();
        }}
        onStopTracking={() => {
          console.log('Stop tracking');
          setShowIdleDialog(false);
        }}
      />

      <CompletionDialog
        open={showCompletionDialog}
        elapsedTime={testSeconds}
        categoryName="Test Category"
        onComplete={(details) => {
          console.log('Activity completed:', details);
          setShowCompletionDialog(false);
        }}
        onCancel={() => setShowCompletionDialog(false)}
      />
    </div>
  );
}
