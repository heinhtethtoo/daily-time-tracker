'use client';

import { useState, useEffect, useRef } from 'react';
import { Clock } from 'lucide-react';
import { Activity, ArchivedActivities, CompletionDetails, TabType, PomodoroMode } from '@/types/tracker';
import { CATEGORIES } from '@/constants/categories';
import { formatTime, getCurrentDay, getCurrentDate } from '@/utils/time';
import { AudioManager } from '@/utils/audio';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Timer } from '@/components/Timer';
import { TimerHero } from '@/components/TimerHero';
import { ActivitiesTab } from '@/components/ActivitiesTab';
import { SummaryTab } from '@/components/SummaryTab';
import { WeeklyTab } from '@/components/WeeklyTab';
import { Dialogs } from '@/components/Dialogs';
import { getGreeting, getMotivationalMessage } from '@/lib/design-system';

export default function DailyTimeTracker() {
  // State for tracking the current activity
  const [isTracking, setIsTracking] = useState(false);
  const [currentCategory, setCurrentCategory] = useState('');
  const [activityName, setActivityName] = useState('');
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [timerInterval, setTimerInterval] = useState<NodeJS.Timeout | null>(null);

  // Pomodoro related states
  const [isPomodoroEnabled, setIsPomodoroEnabled] = useLocalStorage('pomodoroEnabled', false);
  const [pomodoroMode, setPomodoroMode] = useState<PomodoroMode>('work');
  const [pomodoroCount, setPomodoroCount] = useState(0);
  const [breakDuration, setBreakDuration] = useState(5);
  const [totalBreakTime, setTotalBreakTime] = useState(0);
  const [workSessionTime, setWorkSessionTime] = useState(0);
  const [isBreakTracked, setIsBreakTracked] = useState(false);

  // Audio manager
  const audioManager = useRef<AudioManager | null>(null);

  // State for completed activities
  const [activities, setActivities] = useLocalStorage<Activity[]>('timeTrackerActivities', []);

  // State for archived activities
  const [archivedActivities, setArchivedActivities] = useLocalStorage<ArchivedActivities>('timeTrackerArchivedActivities', {});

  // State for UI
  const [activeTab, setActiveTab] = useState<TabType>('activities');
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showCompletionDialog, setShowCompletionDialog] = useState(false);
  const [completionDetails, setCompletionDetails] = useState<CompletionDetails>({
    description: '',
    accomplishments: '',
    rating: 3
  });
  const [lastActivity, setLastActivity] = useState(Date.now());
  const [showIdleAlert, setShowIdleAlert] = useState(false);
  const [idleTime, setIdleTime] = useState(0);
  const [showResetConfirmation, setShowResetConfirmation] = useState(false);
  const [showResetAllConfirmation, setShowResetAllConfirmation] = useState(false);
  const [showBreakDialog, setShowBreakDialog] = useState(false);

  // Wake Lock
  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null);
  const [isWakeLockSupported, setIsWakeLockSupported] = useState(false);

  // Reference to the active activity
  const activeActivityRef = useRef<Activity | null>(null);

  // Initialize audio manager
  useEffect(() => {
    audioManager.current = new AudioManager();
  }, []);

  // Check for Wake Lock support
  useEffect(() => {
    if ('wakeLock' in navigator) {
      setIsWakeLockSupported(true);
    }
  }, []);

  // Update current time every second
  useEffect(() => {
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timeInterval);
  }, []);

  // Handle timer updates
  useEffect(() => {
    if (isTracking && startTime) {
      const updateTimerBasedOnSystemTime = () => {
        const now = new Date();
        const elapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000);
        setElapsedTime(elapsed);

        // Pomodoro logic
        if (isPomodoroEnabled) {
          if (pomodoroMode === 'work') {
            setWorkSessionTime(elapsed);

            if (elapsed >= 25 * 60) {
              audioManager.current?.playSpiritualTone(528, 1.5, 0.4);
              setPomodoroMode('break');
              setShowBreakDialog(true);
              setIsBreakTracked(false);
              setStartTime(new Date());
            }
          } else if (pomodoroMode === 'break') {
            if (elapsed >= breakDuration * 60) {
              if (!isBreakTracked) {
                setTotalBreakTime(prev => prev + (breakDuration * 60));
                setIsBreakTracked(true);
              }

              audioManager.current?.playSpiritualTone(432, 1.5, 0.3);
              setPomodoroMode('work');
              setPomodoroCount(prevCount => prevCount + 1);
              setStartTime(new Date());
              setWorkSessionTime(0);

              if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('Break Completed', {
                  body: 'Your break is over. Time to get back to work!',
                  icon: '🍅'
                });
              }
            }
          }
        }
      };

      updateTimerBasedOnSystemTime();
      const interval = setInterval(updateTimerBasedOnSystemTime, 1000);
      setTimerInterval(interval);

      return () => clearInterval(interval);
    }
  }, [isTracking, startTime, isPomodoroEnabled, pomodoroMode, breakDuration, isBreakTracked]);

  // Wake Lock management
  const requestWakeLock = async () => {
    if (!isWakeLockSupported) return;

    try {
      const lock = await navigator.wakeLock.request('screen');
      setWakeLock(lock);

      lock.addEventListener('release', () => {
        setWakeLock(null);
      });

      return lock;
    } catch (err) {
      console.error(`Wake Lock request failed:`, err);
      return null;
    }
  };

  const releaseWakeLock = async () => {
    if (wakeLock) {
      try {
        await wakeLock.release();
        setWakeLock(null);
      } catch (err) {
        console.error(`Wake Lock release failed:`, err);
      }
    }
  };

  // Request/release wake lock based on tracking state
  useEffect(() => {
    if (isTracking && isPomodoroEnabled) {
      requestWakeLock();
    } else if (!isTracking) {
      releaseWakeLock();
    }

    return () => {
      releaseWakeLock();
    };
  }, [isTracking, isPomodoroEnabled]);

  // Handle user activity for idle detection
  useEffect(() => {
    const handleActivity = () => {
      setLastActivity(Date.now());
      if (showIdleAlert) {
        setShowIdleAlert(false);
      }
    };

    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('click', handleActivity);

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('click', handleActivity);
    };
  }, [showIdleAlert]);

  // Check for idle time
  useEffect(() => {
    if (isTracking) {
      const idleCheck = setInterval(() => {
        const currentTime = Date.now();
        const timeSinceLastActivity = currentTime - lastActivity;

        if (timeSinceLastActivity > 300000) { // 5 minutes
          setShowIdleAlert(true);
          setIdleTime(Math.floor(timeSinceLastActivity / 60000));
        }
      }, 60000);

      return () => clearInterval(idleCheck);
    }
  }, [isTracking, lastActivity]);

  // Toggle Pomodoro mode
  const togglePomodoroMode = () => {
    setIsPomodoroEnabled(!isPomodoroEnabled);
    if (isTracking) {
      const now = new Date();
      setStartTime(now);
      setElapsedTime(0);
      setPomodoroMode('work');
    }
  };

  // Handle break selection
  const handleBreakSelection = (minutes: number) => {
    setShowBreakDialog(false);

    if (minutes === 0) {
      setPomodoroMode('work');
      setPomodoroCount(prevCount => prevCount + 1);
      const now = new Date();
      setStartTime(now);
      setWorkSessionTime(0);
    } else {
      setBreakDuration(minutes);
      const now = new Date();
      setStartTime(now);
      setElapsedTime(0);
    }
  };

  // Start/stop tracking
  const toggleTracking = () => {
    if (!isTracking) {
      if (!currentCategory) return;

      const now = new Date();
      setStartTime(now);
      setIsTracking(true);
      setPomodoroMode('work');

      const newActivity: Activity = {
        id: Date.now(),
        category: currentCategory,
        name: `${CATEGORIES.find(cat => cat.id === currentCategory)?.name || 'Activity'} Session`,
        color: CATEGORIES.find(cat => cat.id === currentCategory)?.color || '#000000',
        startTime: now,
        timestamp: now.getTime(),
        inProgress: true,
        isPomodoroEnabled
      };

      activeActivityRef.current = newActivity;
      setActivities(prev => [...prev, newActivity]);

      if (isPomodoroEnabled) {
        requestWakeLock();
      }
    } else {
      if (timerInterval) {
        clearInterval(timerInterval);
        setTimerInterval(null);
      }

      releaseWakeLock();
      setShowCompletionDialog(true);
    }
  };

  // Complete activity
  const handleCompleteActivity = () => {
    const inProgressActivityIndex = activities.findIndex(a => a.inProgress);
    if (inProgressActivityIndex === -1) return;

    const inProgressActivity = activities[inProgressActivityIndex];
    const endTime = new Date();
    const durationInSeconds = Math.floor((endTime.getTime() - new Date(inProgressActivity.startTime).getTime()) / 1000);
    const activityNameToUse = activityName.trim() ? activityName : inProgressActivity.name;

    const completedActivity: Activity = {
      ...inProgressActivity,
      name: activityNameToUse,
      endTime,
      durationInSeconds,
      description: completionDetails.description,
      accomplishments: completionDetails.accomplishments,
      rating: completionDetails.rating,
      inProgress: false,
      pomodorosCompleted: pomodoroCount,
      totalBreakTime: totalBreakTime
    };

    const updatedActivities = [...activities];
    updatedActivities[inProgressActivityIndex] = completedActivity;
    setActivities(updatedActivities);

    // Reset states
    setElapsedTime(0);
    setStartTime(null);
    setIsTracking(false);
    activeActivityRef.current = null;
    setShowCompletionDialog(false);
    setPomodoroCount(0);
    setPomodoroMode('work');
    setWorkSessionTime(0);
    setTotalBreakTime(0);
    setActivityName('');
    releaseWakeLock();

    setCompletionDetails({
      description: '',
      accomplishments: '',
      rating: 3
    });
  };

  // Handle idle time
  const handleIdleTime = (keepTracking: boolean) => {
    setShowIdleAlert(false);

    if (!keepTracking) {
      if (timerInterval) {
        clearInterval(timerInterval);
        setTimerInterval(null);
      }

      releaseWakeLock();
      setShowCompletionDialog(true);
    }

    setIdleTime(0);
    setLastActivity(Date.now());
  };

  // Reset day function
  const resetDay = (dateToReset: string | null = null) => {
    try {
      const targetDate = dateToReset ? new Date(dateToReset) : new Date();
      const targetDateStr = targetDate.toISOString().split('T')[0];

      const targetActivities = activities.filter(activity => {
        const activityDate = new Date(activity.startTime);
        const activityDateStr = activityDate.toISOString().split('T')[0];
        return activityDateStr === targetDateStr;
      });

      const remainingActivities = activities.filter(activity => {
        const activityDate = new Date(activity.startTime);
        const activityDateStr = activityDate.toISOString().split('T')[0];
        return activityDateStr !== targetDateStr;
      });

      const today = new Date().toISOString().split('T')[0];
      if (targetDateStr === today && isTracking) {
        if (timerInterval) {
          clearInterval(timerInterval);
          setTimerInterval(null);
        }
        setIsTracking(false);
        setElapsedTime(0);
        setStartTime(null);
        setActivityName('');
        setCurrentCategory('');
        activeActivityRef.current = null;
        releaseWakeLock();
      }

      if (targetActivities.length > 0) {
        const updatedArchive = { ...archivedActivities };
        updatedArchive[targetDateStr] = targetActivities;
        setArchivedActivities(updatedArchive);
      }

      setActivities(remainingActivities);
      setShowResetConfirmation(false);

      alert(`Reset complete for ${new Date(targetDateStr).toLocaleDateString()}! ${targetActivities.length} activities removed.`);

      if (activeTab === 'weekly') {
        setSelectedDay(null);
      }
    } catch (error) {
      console.error("Error during reset:", error);
      alert("An error occurred during reset. Please check console for details.");
    }
  };

  // Delete day function
  const deleteDay = (dateStr: string) => {
    try {
      const updatedActivities = activities.filter(activity => {
        const activityDate = new Date(activity.startTime);
        const activityDateStr = activityDate.toISOString().split('T')[0];
        return activityDateStr !== dateStr;
      });

      setActivities(updatedActivities);

      if (archivedActivities[dateStr]) {
        const updatedArchive = { ...archivedActivities };
        delete updatedArchive[dateStr];
        setArchivedActivities(updatedArchive);
      }

      alert(`Activities for ${new Date(dateStr).toLocaleDateString()} have been permanently deleted.`);
      setSelectedDay(null);
    } catch (error) {
      console.error("Error during deletion:", error);
      alert("An error occurred during deletion. Please check console for details.");
    }
  };

  // Reset all activities
  const resetAllActivities = () => {
    try {
      const allActivities = [...activities];
      const groupedActivities: ArchivedActivities = {};

      allActivities.forEach(activity => {
        const activityDate = new Date(activity.startTime);
        const dateStr = activityDate.toISOString().split('T')[0];

        if (!groupedActivities[dateStr]) {
          groupedActivities[dateStr] = [];
        }

        groupedActivities[dateStr].push(activity);
      });

      if (isTracking) {
        if (timerInterval) {
          clearInterval(timerInterval);
          setTimerInterval(null);
        }
        setIsTracking(false);
        setElapsedTime(0);
        setStartTime(null);
        setActivityName('');
        setCurrentCategory('');
        activeActivityRef.current = null;
        releaseWakeLock();
      }

      const updatedArchive = { ...archivedActivities };
      Object.keys(groupedActivities).forEach(dateStr => {
        updatedArchive[dateStr] = groupedActivities[dateStr];
      });

      setArchivedActivities(updatedArchive);
      setActivities([]);
      setShowResetAllConfirmation(false);

      alert(`All activities reset! ${allActivities.length} activities have been archived to Weekly View.`);
      setActiveTab('weekly');
    } catch (error) {
      console.error("Error during reset all:", error);
      alert("An error occurred during reset. Please check console for details.");
    }
  };

  // Calculate total tracked time
  const getTotalTrackedTime = () => {
    const completed = activities
      .filter(a => !a.inProgress)
      .reduce((total, activity) => total + (activity.durationInSeconds || 0), 0);

    if (isTracking && startTime) {
      const currentDuration = Math.floor((new Date().getTime() - startTime.getTime()) / 1000);
      return completed + currentDuration;
    }

    return completed;
  };

  // Calculate untracked time
  const getUntrackedTime = () => {
    const breakSeconds = totalBreakTime;

    if (activities.length < 2 && totalBreakTime === 0) return 0;

    const completedActivities = activities.filter(a => !a.inProgress);
    if (completedActivities.length < 2 && totalBreakTime === 0) return breakSeconds;

    let untrackedSeconds = breakSeconds;
    const sortedActivities = [...completedActivities].sort((a, b) =>
      new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );

    for (let i = 1; i < sortedActivities.length; i++) {
      const prevEndTime = sortedActivities[i - 1].endTime;
      const previousEndTime = prevEndTime ? new Date(prevEndTime).getTime() : null;
      const currentStartTime = new Date(sortedActivities[i].startTime).getTime();

      if (previousEndTime && currentStartTime > previousEndTime) {
        untrackedSeconds += Math.floor((currentStartTime - previousEndTime) / 1000);
      }
    }

    return untrackedSeconds;
  };

  // Get Pomodoro time remaining
  const getPomodoroTimeRemaining = () => {
    if (!isPomodoroEnabled || !isTracking) return null;

    const totalTime = pomodoroMode === 'work' ? 25 * 60 : breakDuration * 60;
    const remaining = totalTime - elapsedTime;

    if (remaining <= 0) return '00:00';

    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;

    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Get Pomodoro progress percentage
  const getPomodoroProgress = () => {
    if (!isPomodoroEnabled || !isTracking) return 0;

    const totalTime = pomodoroMode === 'work' ? 25 * 60 : breakDuration * 60;
    const progress = (elapsedTime / totalTime) * 100;

    return Math.min(progress, 100);
  };

  // Get current session display
  const getCurrentSessionDisplay = () => {
    if (!isPomodoroEnabled || !isTracking) return '';

    if (pomodoroMode === 'work') {
      return '25min Work Session';
    } else {
      return `${breakDuration}min Break`;
    }
  };

  const greeting = getGreeting();
  const motivationalMsg = getMotivationalMessage();

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-300">
      {/* Playful Greeting Banner */}
      <div
        className="relative overflow-hidden py-3 px-4 animate-fade-in bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700"
      >
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{greeting.emoji}</span>
            <div>
              <h2 className="text-lg md:text-xl font-bold text-gray-800 dark:text-gray-100">
                {greeting.text}!
              </h2>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {motivationalMsg}
              </p>
            </div>
          </div>
          <div className="hidden md:block text-right">
            <div className="text-sm font-semibold text-gray-600 dark:text-gray-400">
              {getCurrentDay()}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-500">
              {getCurrentDate()}
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Header */}
      <header className="sticky top-0 z-40 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="w-full max-w-5xl mx-auto px-4">
          <div className="flex justify-between items-center py-2 gap-4">
            {/* Logo and Title */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-blue-600 dark:bg-blue-500">
                  <Clock className="text-white" size={20} />
                </div>
                {isTracking && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
                )}
              </div>
              <div>
                <h1 className="text-base md:text-lg font-bold text-gray-900 dark:text-gray-100">
                  Time Tracker
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  ⚡ Powered by Focus
                </p>
              </div>
            </div>

            {/* Live Clock */}
            <div className="px-3 py-1.5 rounded-lg font-mono font-semibold text-base bg-blue-600 dark:bg-blue-500 text-white">
              {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-2 pb-2 overflow-x-auto">
            {[
              { id: 'activities', label: 'Activities', emoji: '📝' },
              { id: 'summary', label: 'Summary', emoji: '📊' },
              { id: 'weekly', label: 'Weekly', emoji: '📅' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as TabType);
                  if (tab.id === 'weekly') setSelectedDay(null);
                }}
                className={`
                  px-4 py-2 rounded-lg font-semibold text-sm whitespace-nowrap transition-all
                  ${activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }
                `}
              >
                <span className="flex items-center gap-2">
                  <span>{tab.emoji}</span>
                  {tab.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full mx-auto p-3 md:p-4 max-w-5xl">
        {activeTab === 'activities' ? (
          <ActivitiesTab
            activities={activities}
            isTracking={isTracking}
            elapsedTime={elapsedTime}
            currentCategory={currentCategory}
            activityName={activityName}
            isPomodoroEnabled={isPomodoroEnabled}
            pomodoroMode={pomodoroMode}
            pomodoroCount={pomodoroCount}
            totalBreakTime={totalBreakTime}
            onToggleTracking={toggleTracking}
            onCategorySelect={setCurrentCategory}
            onTogglePomodoro={togglePomodoroMode}
            onResetDay={() => setShowResetConfirmation(true)}
            onResetAll={() => setShowResetAllConfirmation(true)}
            getPomodoroTimeRemaining={getPomodoroTimeRemaining}
            getPomodoroProgress={getPomodoroProgress}
            getCurrentSessionDisplay={getCurrentSessionDisplay}
            getTotalTrackedTime={getTotalTrackedTime}
            getUntrackedTime={getUntrackedTime}
          />
        ) : activeTab === 'summary' ? (
          <SummaryTab
            activities={activities}
            getTotalTrackedTime={getTotalTrackedTime}
          />
        ) : (
          <WeeklyTab
            archivedActivities={archivedActivities}
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
            onDeleteDay={deleteDay}
          />
        )}
      </main>

      {/* Dialogs */}
      <Dialogs
        showCompletionDialog={showCompletionDialog}
        showBreakDialog={showBreakDialog}
        showIdleAlert={showIdleAlert}
        showResetConfirmation={showResetConfirmation}
        showResetAllConfirmation={showResetAllConfirmation}
        elapsedTime={elapsedTime}
        currentCategory={currentCategory}
        activityName={activityName}
        completionDetails={completionDetails}
        idleTime={idleTime}
        pomodoroCount={pomodoroCount}
        activities={activities}
        isTracking={isTracking}
        onCloseCompletionDialog={() => setShowCompletionDialog(false)}
        onCompleteActivity={handleCompleteActivity}
        onBreakSelection={handleBreakSelection}
        onIdleTime={handleIdleTime}
        onResetDay={resetDay}
        onResetAllActivities={resetAllActivities}
        onCancelResetDay={() => setShowResetConfirmation(false)}
        onCancelResetAll={() => setShowResetAllConfirmation(false)}
        setActivityName={setActivityName}
        setCompletionDetails={setCompletionDetails}
        getTotalTrackedTime={getTotalTrackedTime}
      />
    </div>
  );
}