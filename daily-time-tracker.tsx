import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Check, Clock, BarChart, Calendar, FileText, List, Plus, X, AlertCircle, Edit, Trash2, ChevronDown, ChevronUp, Coffee, Star, Activity, Tag, User, ChevronRight, RefreshCw, ChevronLeft, Timer } from 'lucide-react';

const DailyTimeTracker = () => {
  // State for tracking the current activity
  const [isTracking, setIsTracking] = useState(false);
  const [currentCategory, setCurrentCategory] = useState('');
  const [activityName, setActivityName] = useState('');
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [timerInterval, setTimerInterval] = useState<NodeJS.Timeout | null>(null);
  
  // Pomodoro related states
  const [isPomodoroEnabled, setIsPomodoroEnabled] = useState(false);
  const [pomodoroMode, setPomodoroMode] = useState('work'); // 'work' or 'break'
  const [pomodoroCount, setPomodoroCount] = useState(0);
  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null);
  const [isWakeLockSupported, setIsWakeLockSupported] = useState(false);
  const [breakDuration, setBreakDuration] = useState(5); // 5 min as default break time
  const [totalBreakTime, setTotalBreakTime] = useState(0); // Track total break time
  const [workSessionTime, setWorkSessionTime] = useState(0); // Track current work session time
  const [isBreakTracked, setIsBreakTracked] = useState(false); // Flag to track if break is already added to stats
  
  // Audio context for sound
  const audioContextRef = useRef<AudioContext | null>(null);
  
  // State for completed activities
  const [activities, setActivities] = useState<{ id: number; category: string; name: string; color: string; startTime: Date; timestamp: number; inProgress: boolean; isPomodoroEnabled?: boolean; [key: string]: unknown }[]>([]);

  // State for archived activities (reset days)
  const [archivedActivities, setArchivedActivities] = useState<Record<string, unknown>>({});
  
  // State for active tab (activities, summary, or weekly)
  const [activeTab, setActiveTab] = useState('activities');
  
  // State for selected archived day in weekly view
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  
  // State for current time display
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // State for task completion dialog
  const [showCompletionDialog, setShowCompletionDialog] = useState(false);
  const [completionDetails, setCompletionDetails] = useState({
    description: '',
    accomplishments: '',
    rating: 3
  });
  
  // State for detecting idle time
  const [lastActivity, setLastActivity] = useState(Date.now());
  const [showIdleAlert, setShowIdleAlert] = useState(false);
  const [idleTime, setIdleTime] = useState(0);
  
  // State for reset day confirmation
  const [showResetConfirmation, setShowResetConfirmation] = useState(false);
  
  // State for reset all confirmation
  const [showResetAllConfirmation, setShowResetAllConfirmation] = useState(false);
  
  // State for break dialog
  const [showBreakDialog, setShowBreakDialog] = useState(false);
  
  // Reference to the active activity
  const activeActivityRef = useRef<{ id: number; category: string; name: string; color: string; startTime: Date; timestamp: number; inProgress: boolean; isPomodoroEnabled: boolean; [key: string]: unknown } | null>(null);
  
  // Predefined categories with enhanced colors
  const categories = [
    { id: 'work', name: 'Work', color: '#4F46E5', bgColor: '#EEF2FF', iconColor: '#4338CA' },
    { id: 'personal', name: 'Personal', color: '#10B981', bgColor: '#ECFDF5', iconColor: '#047857' },
    { id: 'learning', name: 'Learning', color: '#F59E0B', bgColor: '#FFFBEB', iconColor: '#B45309' },
    { id: 'spiritual', name: 'Spiritual', color: '#8B5CF6', bgColor: '#F5F3FF', iconColor: '#6D28D9' },
    { id: 'business', name: 'Business', color: '#EF4444', bgColor: '#FEF2F2', iconColor: '#B91C1C' },
    { id: 'health', name: 'Health', color: '#EC4899', bgColor: '#FDF2F8', iconColor: '#BE185D' },
    { id: 'planning', name: 'Planning', color: '#06B6D4', bgColor: '#ECFEFF', iconColor: '#0E7490' },
    { id: 'break', name: 'Break', color: '#6B7280', bgColor: '#F3F4F6', iconColor: '#4B5563' }
  ];
  
  // Check for Wake Lock support and initialize audio
  useEffect(() => {
    // Check if Wake Lock is supported
    if ('wakeLock' in navigator) {
      setIsWakeLockSupported(true);
    }
    
    // Initialize audio context (must be done in response to user gesture)
    const initAudio = () => {
      if (!audioContextRef.current) {
        try {
          audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        } catch (error) {
          console.error("Web Audio API is not supported in this browser:", error);
        }
      }
    };
    
    // Try to initialize on first user interaction
    const handleUserInteraction = () => {
      initAudio();
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('keydown', handleUserInteraction);
    };
    
    document.addEventListener('click', handleUserInteraction);
    document.addEventListener('keydown', handleUserInteraction);
    
    return () => {
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('keydown', handleUserInteraction);
    };
  }, []);
  
  // Function to play spiritual tone
  const playSpiritualTone = (frequency = 432, duration = 1.5, volume = 0.3) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      }
      
      const audioContext = audioContextRef.current;
      
      // Resume context if it was suspended (browser policy)
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }
      
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      // Connect nodes
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Set tone properties
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      
      // Volume envelope for smoother sound
      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(volume, audioContext.currentTime + 0.1);
      gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + duration);
      
      // Start and stop the tone
      oscillator.start();
      oscillator.stop(audioContext.currentTime + duration);
      
      // Vibrate if supported
      if ('vibrate' in navigator) {
        navigator.vibrate([200, 100, 200]);
      }
    } catch (error) {
      console.error("Error playing spiritual tone:", error);
    }
  };
  
  // Function to request wake lock
  const requestWakeLock = async () => {
    if (!isWakeLockSupported) return;
    
    try {
      const lock = await navigator.wakeLock.request('screen');
      setWakeLock(lock);
      
      // Add release event listener
      lock.addEventListener('release', () => {
        setWakeLock(null);
      });
      
      return lock;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      console.error(`Wake Lock request failed: ${error.name}, ${error.message}`);
      return null;
    }
  };
  
  // Function to release wake lock
  const releaseWakeLock = async () => {
    if (wakeLock) {
      try {
        await wakeLock.release();
        setWakeLock(null);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        console.error(`Wake Lock release failed: ${error.name}, ${error.message}`);
      }
    }
  };
  
  // Update current time every second
  useEffect(() => {
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    
    return () => clearInterval(timeInterval);
  }, []);
  
  // Update the timer based on the system time and start timestamp
  useEffect(() => {
    if (isTracking && startTime) {
      // Calculate elapsed time based on current time and start time
      const updateTimerBasedOnSystemTime = () => {
        const now = new Date();
        const elapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000);
        setElapsedTime(elapsed);
        
        // Check for Pomodoro intervals if enabled
        if (isPomodoroEnabled) {
          if (pomodoroMode === 'work') {
            // Update work session time
            setWorkSessionTime(elapsed);
            
            // Check if work session completed (25 minutes)
            if (elapsed >= 25 * 60) {
              // Work session completed
              playSpiritualTone(528, 1.5, 0.4); // Higher pitch for work completion
              setPomodoroMode('break');
              setShowBreakDialog(true);
              setIsBreakTracked(false); // Reset break tracking flag
              
              // Reset timer for break session but don't reset the overall timer
              const now = new Date();
              setStartTime(now);
            }
          } else if (pomodoroMode === 'break') {
            // For break mode, check if break time is completed
            if (elapsed >= breakDuration * 60) {
              // Add the break time to the total breaks if not already added
              if (!isBreakTracked) {
                setTotalBreakTime(prev => prev + (breakDuration * 60));
                setIsBreakTracked(true);
              }
              
              // Break completed - play sound and notify
              playSpiritualTone(432, 1.5, 0.3);
              setPomodoroMode('work');
              setPomodoroCount(prevCount => prevCount + 1);
              
              // Reset timer for new work session
              const now = new Date();
              setStartTime(now);
              setWorkSessionTime(0);
              
              // Show notification that break is over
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
      
      // Update timer immediately
      updateTimerBasedOnSystemTime();
      
      // Set interval to update timer every second
      const interval = setInterval(updateTimerBasedOnSystemTime, 1000);
      setTimerInterval(interval);
      
      return () => clearInterval(interval);
    }
  }, [isTracking, startTime, isPomodoroEnabled, pomodoroMode, breakDuration, isBreakTracked]);
  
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
  
  // Handle user activity to detect idle time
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
  
  // Check for idle time every minute
  useEffect(() => {
    if (isTracking) {
      const idleCheck = setInterval(() => {
        const currentTime = Date.now();
        const timeSinceLastActivity = currentTime - lastActivity;
        
        // If more than 5 minutes of inactivity (300000ms)
        if (timeSinceLastActivity > 300000) {
          setShowIdleAlert(true);
          setIdleTime(Math.floor(timeSinceLastActivity / 60000));
        }
      }, 60000);
      
      return () => clearInterval(idleCheck);
    }
  }, [isTracking, lastActivity]);
  
  // Load activities and archived data from local storage on component mount
  useEffect(() => {
    try {
      // Load regular activities
      const storedActivities = JSON.parse(localStorage.getItem('timeTrackerActivities') || '[]');
      
      // Convert date strings back to Date objects
      const processedActivities = storedActivities.map((activity: { startTime: string; endTime?: string | null; [key: string]: unknown }) => ({
        ...activity,
        startTime: new Date(activity.startTime),
        endTime: activity.endTime ? new Date(activity.endTime) : null
      }));
      
      // Check if there's an in-progress activity
      const inProgressActivity = processedActivities.find((a: { inProgress?: boolean; [key: string]: unknown }) => a.inProgress);
      
      if (inProgressActivity) {
        // Resume tracking
        setCurrentCategory(inProgressActivity.category);
        setActivityName(inProgressActivity.name || '');
        setStartTime(new Date(inProgressActivity.startTime));
        setIsTracking(true);
        activeActivityRef.current = inProgressActivity;
      }
      
      setActivities(processedActivities);
      
      // Load archived activities
      const storedArchivedActivities = JSON.parse(localStorage.getItem('timeTrackerArchivedActivities') || '{}');
      
      // Process all archived days
      const processedArchivedActivities: Record<string, unknown[]> = {};

      Object.keys(storedArchivedActivities).forEach((day: string) => {
        processedArchivedActivities[day] = (storedArchivedActivities as Record<string, { startTime: string; endTime?: string | null; [key: string]: unknown }[]>)[day].map((activity: { startTime: string; endTime?: string | null; [key: string]: unknown }) => ({
          ...activity,
          startTime: new Date(activity.startTime),
          endTime: activity.endTime ? new Date(activity.endTime) : null
        }));
      });
      
      setArchivedActivities(processedArchivedActivities);
      
      // Load Pomodoro state
      const storedPomodoroEnabled = localStorage.getItem('pomodoroEnabled');
      if (storedPomodoroEnabled) {
        setIsPomodoroEnabled(storedPomodoroEnabled === 'true');
      }
    } catch (error) {
      console.error("Error loading data from localStorage:", error);
      // Initialize with empty data if there's an error
      setActivities([]);
      setArchivedActivities({});
    }
  }, []);
  
  // Save activities and archived activities to local storage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('timeTrackerActivities', JSON.stringify(activities));
    } catch (error) {
      console.error("Error saving activities to localStorage:", error);
    }
  }, [activities]);
  
  useEffect(() => {
    try {
      localStorage.setItem('timeTrackerArchivedActivities', JSON.stringify(archivedActivities));
    } catch (error) {
      console.error("Error saving archived activities to localStorage:", error);
    }
  }, [archivedActivities]);
  
  // Save Pomodoro state
  useEffect(() => {
    localStorage.setItem('pomodoroEnabled', isPomodoroEnabled.toString());
  }, [isPomodoroEnabled]);
  
  // Toggle Pomodoro mode
  const togglePomodoroMode = () => {
    setIsPomodoroEnabled(!isPomodoroEnabled);
    if (isTracking) {
      // Reset timer when switching modes while tracking
      const now = new Date();
      setStartTime(now);
      setElapsedTime(0);
      setPomodoroMode('work');
    }
  };
  
  // Function to handle break completion and selection
  const handleBreakSelection = (minutes: number) => {
    setShowBreakDialog(false);
    
    if (minutes === 0) {
      // Skip break and continue working
      setPomodoroMode('work');
      setPomodoroCount(prevCount => prevCount + 1);
      const now = new Date();
      setStartTime(now);
      setWorkSessionTime(0);
    } else {
      // Set chosen break duration and start break
      setBreakDuration(minutes);
      const now = new Date();
      setStartTime(now);
      setElapsedTime(0);
    }
  };
  
  // Start/stop the timer
  const toggleTracking = () => {
    if (!isTracking) {
      // Only require category selection to start tracking
      if (!currentCategory) return;
      
      // Start tracking
      const now = new Date();
      setStartTime(now);
      setIsTracking(true);
      setPomodoroMode('work'); // Reset to work mode when starting
      
      // Create a new activity for the log with temporary name
      const newActivity = {
        id: Date.now(),
        category: currentCategory,
        name: `${categories.find(cat => cat.id === currentCategory)?.name || 'Activity'} Session`, // Temporary name
        color: categories.find(cat => cat.id === currentCategory)?.color || '#000000',
        startTime: now,
        timestamp: now.getTime(),
        inProgress: true,
        isPomodoroEnabled
      };
      
      // Update ref to the active activity
      activeActivityRef.current = newActivity;
      
      // Add to activities list
      setActivities(prev => [...prev, newActivity]);
      
      // Request wake lock if Pomodoro is enabled
      if (isPomodoroEnabled) {
        requestWakeLock();
      }
    } else {
      // Stop tracking
      if (timerInterval) {
        clearInterval(timerInterval);
        setTimerInterval(null);
      }
      
      // Release wake lock
      releaseWakeLock();
      
      // Show the completion dialog
      setShowCompletionDialog(true);
    }
  };
  
  // Format time as HH:MM:SS
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // Handle completion of an activity
  const handleCompleteActivity = () => {
    // Find the in-progress activity
    const inProgressActivityIndex = activities.findIndex(a => a.inProgress);
    if (inProgressActivityIndex === -1) return;
    
    // Get the in-progress activity
    const inProgressActivity = activities[inProgressActivityIndex];
    
    // Create a new activity record
    const endTime = new Date();
    
    // Calculate duration based on the current system time and start time
    const durationInSeconds = Math.floor((endTime.getTime() - new Date(inProgressActivity.startTime).getTime()) / 1000);
    
    // Use the activity name from completion details if provided, otherwise keep the temporary name
    const activityNameToUse = activityName.trim() ? activityName : inProgressActivity.name;
    
    const completedActivity = {
      ...inProgressActivity,
      name: activityNameToUse, // Use the updated name
      endTime,
      durationInSeconds,
      description: completionDetails.description,
      accomplishments: completionDetails.accomplishments,
      rating: completionDetails.rating,
      inProgress: false,
      pomodorosCompleted: pomodoroCount,
      totalBreakTime: totalBreakTime // Store total break time with the activity
    };
    
    // Update activities list
    const updatedActivities = [...activities];
    updatedActivities[inProgressActivityIndex] = completedActivity;
    setActivities(updatedActivities);
    
    // Reset current tracking
    setElapsedTime(0);
    setStartTime(null);
    setIsTracking(false);
    activeActivityRef.current = null;
    setShowCompletionDialog(false);
    setPomodoroCount(0);
    setPomodoroMode('work');
    setWorkSessionTime(0);
    setTotalBreakTime(0);
    setActivityName(''); // Clear activity name input
    
    // Release wake lock
    releaseWakeLock();
    
    // Reset completion form
    setCompletionDetails({
      description: '',
      accomplishments: '',
      rating: 3
    });
  };
  
  // Handle idle time confirmation
  const handleIdleTime = (keepTracking: boolean) => {
    setShowIdleAlert(false);
    
    if (!keepTracking) {
      // Stop the timer
      if (timerInterval) {
        clearInterval(timerInterval);
        setTimerInterval(null);
      }
      
      // Release wake lock
      releaseWakeLock();
      
      // Show completion dialog
      setShowCompletionDialog(true);
    }
    
    setIdleTime(0);
    setLastActivity(Date.now());
  };
  
  // Reset day function with date parameter
  const resetDay = (dateToReset = null) => {
    try {
      // Get date string to reset (today by default or selected date)
      const targetDate = dateToReset ? new Date(dateToReset) : new Date();
      const targetDateStr = targetDate.toISOString().split('T')[0];
      
      console.log("Resetting date:", targetDateStr);
      
      // Find activities for the target date
      const targetActivities = [...activities].filter(activity => {
        const activityDate = new Date(activity.startTime);
        const activityDateStr = activityDate.toISOString().split('T')[0];
        return activityDateStr === targetDateStr;
      });
      
      // Find activities from other days
      const remainingActivities = [...activities].filter(activity => {
        const activityDate = new Date(activity.startTime);
        const activityDateStr = activityDate.toISOString().split('T')[0];
        return activityDateStr !== targetDateStr;
      });
      
      console.log("Target date activities:", targetActivities.length);
      console.log("Remaining activities:", remainingActivities.length);
      
      // If resetting today and currently tracking, stop tracking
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
      
      // Archive the target day's activities if there are any
      if (targetActivities.length > 0) {
        const updatedArchive = {...archivedActivities};
        updatedArchive[targetDateStr] = targetActivities;
        setArchivedActivities(updatedArchive);
        console.log("Archived target date activities:", targetActivities);
      }
      
      // Force update activities state with remaining activities only
      setActivities([...remainingActivities]);
      
      // Close the confirmation dialog
      setShowResetConfirmation(false);
      
      // Show confirmation alert
      alert(`Reset complete for ${new Date(targetDateStr).toLocaleDateString()}! ${targetActivities.length} activities removed.`);
      
      // Force refresh UI after reset
      setTimeout(() => {
        // Go back to the Weekly view if we were resetting from there
        if (activeTab === 'weekly') {
          setSelectedDay(null);
        }
      }, 100);
      
    } catch (error) {
      console.error("Error during reset:", error);
      alert("An error occurred during reset. Please check console for details.");
    }
  };
  
  // Delete specific day function (without archiving)
  const deleteDay = (dateStr: string) => {
    try {
      // Filter out the activities from the specific date
      const updatedActivities = [...activities].filter(activity => {
        const activityDate = new Date(activity.startTime);
        const activityDateStr = activityDate.toISOString().split('T')[0];
        return activityDateStr !== dateStr;
      });
      
      // Update activities
      setActivities(updatedActivities);
      
      // If the date is already in archived activities, remove it
      if (archivedActivities[dateStr]) {
        const updatedArchive = {...archivedActivities};
        delete updatedArchive[dateStr];
        setArchivedActivities(updatedArchive);
      }
      
      alert(`Activities for ${new Date(dateStr).toLocaleDateString()} have been permanently deleted.`);
      
      // Go back to the weekly view
      setSelectedDay(null);
      
    } catch (error) {
      console.error("Error during deletion:", error);
      alert("An error occurred during deletion. Please check console for details.");
    }
  };
  
  // Reset ALL activities function (clear everything and move to weekly)
  const resetAllActivities = () => {
    try {
      // Create a copy of current activities for archiving
      const allActivities = [...activities];
      
      // Group activities by date
      const groupedActivities: Record<string, unknown[]> = {};
      
      allActivities.forEach(activity => {
        const activityDate = new Date(activity.startTime);
        const dateStr = activityDate.toISOString().split('T')[0];
        
        if (!groupedActivities[dateStr]) {
          groupedActivities[dateStr] = [];
        }
        
        groupedActivities[dateStr].push(activity);
      });
      
      // Stop tracking if currently tracking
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
      
      // Merge with existing archived activities
      const updatedArchive = {...archivedActivities};
      
      // Add all grouped activities to the archive
      Object.keys(groupedActivities).forEach(dateStr => {
        updatedArchive[dateStr] = groupedActivities[dateStr];
      });
      
      // Update archived activities
      setArchivedActivities(updatedArchive);
      
      // Clear all current activities
      setActivities([]);
      
      // Close the confirmation dialog
      setShowResetAllConfirmation(false);
      
      // Show confirmation alert
      alert(`All activities reset! ${allActivities.length} activities have been archived to Weekly View.`);
      
      // Go to weekly view to show the archived data
      setActiveTab('weekly');
      
    } catch (error) {
      console.error("Error during reset all:", error);
      alert("An error occurred during reset. Please check console for details.");
    }
  };
  
  // Calculate total tracked time for the day
  const getTotalTrackedTime = () => {
    const completed = activities
      .filter(a => !a.inProgress)
      .reduce((total, activity) => total + (typeof activity.durationInSeconds === 'number' ? activity.durationInSeconds : 0), 0);
    
    // Add current activity time if tracking
    if (isTracking && startTime) {
      const currentDuration = Math.floor((new Date().getTime() - startTime.getTime()) / 1000);
      return completed + currentDuration;
    }
    
    return completed;
  };
  
  // Calculate time gaps
  const getUntrackedTime = () => {
    // Include pomodoro break time if available
    let breakSeconds = totalBreakTime;
    
    if (activities.length < 2 && totalBreakTime === 0) return 0;
    
    // Only consider completed activities
    const completedActivities = activities.filter(a => !a.inProgress);
    if (completedActivities.length < 2 && totalBreakTime === 0) return breakSeconds;
    
    let untrackedSeconds = breakSeconds;
    
    // Sort activities by start time
    const sortedActivities = [...completedActivities].sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
    
    // Find gaps between activities
    for (let i = 1; i < sortedActivities.length; i++) {
      const prevActivity = sortedActivities[i-1];
      const prevEndTime = prevActivity.endTime && prevActivity.endTime instanceof Date ? prevActivity.endTime.getTime() : 0;
      const currentStartTime = sortedActivities[i].startTime.getTime();

      if (prevEndTime && currentStartTime > prevEndTime) {
        untrackedSeconds += Math.floor((currentStartTime - prevEndTime) / 1000);
      }
    }
    
    return untrackedSeconds;
  };
  
  // Group activities by category for summary
  const getCategorySummary = () => {
    // Only consider completed activities
    const completedActivities = activities.filter(a => !a.inProgress);
    
    const summary: Record<string, { totalSeconds: number; count: number; color: string; name: string }> = {};
    
    completedActivities.forEach(activity => {
      const category = activity.category || 'unknown';
      const color = typeof activity.color === 'string' ? activity.color : '#000000';
      const name = typeof activity.name === 'string' ? activity.name : category;

      if (!summary[category]) {
        summary[category] = {
          totalSeconds: 0,
          count: 0,
          color: color,
          name: categories.find(cat => cat.id === category)?.name || name
        };
      }

      summary[category].totalSeconds += typeof activity.durationInSeconds === 'number' ? activity.durationInSeconds : 0;
      summary[category].count += 1;
    });
    
    // Calculate total time for percentage
    const totalTime = completedActivities.reduce((sum, activity) => sum + (typeof activity.durationInSeconds === 'number' ? activity.durationInSeconds : 0), 0);
    
    return Object.entries(summary).map(([category, data]) => ({
      category,
      ...data,
      percentage: totalTime > 0 ? (data.totalSeconds / totalTime * 100).toFixed(1) : "0.0"
    }));
  };
  
  // Get the current day
  const getCurrentDay = () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const now = new Date();
    return days[now.getDay()];
  };
  
  // Get the current date in a readable format
  const getCurrentDate = () => {
    const now = new Date();
    return now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };
  
  // Format a date to readable format
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };
  
  // Get day of week from date string
  const getDayOfWeek = (dateString: string) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const date = new Date(dateString);
    return days[date.getDay()];
  };
  
  // Get today's activities count
  const getTodayActivitiesCount = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return activities.filter(activity => {
      const activityDate = new Date(activity.startTime);
      activityDate.setHours(0, 0, 0, 0);
      return activityDate.getTime() >= today.getTime();
    }).length;
  };
  
  // Get activities for a specific day
  const getActivitiesForDay = (dayKey: string) => {
    return archivedActivities[dayKey] || [];
  };
  
  // Get all days that have archived activities sorted by date (newest first)
  const getArchivedDays = () => {
    return Object.keys(archivedActivities).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  };
  
  // Calculate total tracked time for a specific day's activities
  const getTotalTrackedTimeForDay = (activities: { inProgress?: boolean; durationInSeconds?: unknown; [key: string]: unknown }[]) => {
    return activities
      .filter(a => !a.inProgress)
      .reduce((total, activity) => total + (typeof activity.durationInSeconds === 'number' ? activity.durationInSeconds : 0), 0);
  };
  
  // Group activities by category for a specific day
  const getCategorySummaryForDay = (activities: { inProgress?: boolean; category?: string; color?: string; name?: string; durationInSeconds?: unknown; [key: string]: unknown }[]) => {
    // Only consider completed activities
    const completedActivities = activities.filter(a => !a.inProgress);
    
    const summary: Record<string, { totalSeconds: number; count: number; color: string; name: string }> = {};
    
    completedActivities.forEach(activity => {
      const category = activity.category || 'unknown';
      const color = typeof activity.color === 'string' ? activity.color : '#000000';
      const name = typeof activity.name === 'string' ? activity.name : category;

      if (!summary[category]) {
        summary[category] = {
          totalSeconds: 0,
          count: 0,
          color: color,
          name: categories.find(cat => cat.id === category)?.name || name
        };
      }

      summary[category].totalSeconds += typeof activity.durationInSeconds === 'number' ? activity.durationInSeconds : 0;
      summary[category].count += 1;
    });
    
    // Calculate total time for percentage
    const totalTime = completedActivities.reduce((sum, activity) => sum + (typeof activity.durationInSeconds === 'number' ? activity.durationInSeconds : 0), 0);
    
    return Object.entries(summary).map(([category, data]) => ({
      category,
      ...data,
      percentage: totalTime > 0 ? (data.totalSeconds / totalTime * 100).toFixed(1) : "0.0"
    }));
  };
  
  // Calculate Pomodoro time remaining for display
  const getPomodoroTimeRemaining = () => {
    if (!isPomodoroEnabled || !isTracking) return null;
    
    const totalTime = pomodoroMode === 'work' ? 25 * 60 : breakDuration * 60; // 25 min for work or selected break minutes
    const remaining = totalTime - elapsedTime;
    
    if (remaining <= 0) return '00:00';
    
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };
  
  // Calculate Pomodoro progress percentage
  const getPomodoroProgress = () => {
    if (!isPomodoroEnabled || !isTracking) return 0;
    
    const totalTime = pomodoroMode === 'work' ? 25 * 60 : breakDuration * 60; // 25 min for work or selected break minutes
    const progress = (elapsedTime / totalTime) * 100;
    
    return Math.min(progress, 100);
  };
  
  // Get current session display text
  const getCurrentSessionDisplay = () => {
    if (!isPomodoroEnabled || !isTracking) return '';
    
    if (pomodoroMode === 'work') {
      return '25min Work Session';
    } else {
      return `${breakDuration}min Break`;
    }
  };
  
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="bg-white shadow-sm p-4">
        <div className="container mx-auto">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl font-bold flex items-center">
              <Clock className="mr-2" size={24} />
              Daily Time Tracker
            </h1>
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium">
                {getCurrentDay()}, {getCurrentDate()}
              </span>
              <span className="text-sm font-medium bg-gray-100 p-2 rounded-md">
                {currentTime.toLocaleTimeString()}
              </span>
            </div>
          </div>
          
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('activities')}
              className={`py-2 px-4 ${
                activeTab === 'activities' 
                  ? 'border-b-2 border-blue-500 text-blue-600 font-medium' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Activities
            </button>
            <button
              onClick={() => setActiveTab('summary')}
              className={`py-2 px-4 ${
                activeTab === 'summary' 
                  ? 'border-b-2 border-blue-500 text-blue-600 font-medium' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Daily Summary
            </button>
            <button
              onClick={() => {
                setActiveTab('weekly');
                setSelectedDay(null); // Reset selected day when switching to weekly view
              }}
              className={`py-2 px-4 ${
                activeTab === 'weekly' 
                  ? 'border-b-2 border-blue-500 text-blue-600 font-medium' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Weekly Activity
            </button>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="flex-1 container mx-auto p-4 md:p-6">
        {/* Activities Tab */}
        {activeTab === 'activities' ? (
          <div className="space-y-6">
            {/* Today's Activities - First */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold flex items-center">
                  <List className="mr-2" size={20} />
                  Today's Activities
                </h2>
                <div className="flex items-center space-x-2">
                  {isTracking && (
                    <div className="flex items-center">
                      <div 
                        className="w-2 h-2 rounded-full bg-blue-500 mr-2 animate-pulse"
                      ></div>
                      <span className="text-blue-500 text-sm font-medium">Recording: {activityName}</span>
                    </div>
                  )}
                  <button
                    onClick={() => setShowResetConfirmation(true)}
                    className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-xs rounded-lg flex items-center"
                    title="Reset today's activities"
                  >
                    <RefreshCw size={12} className="mr-1" />
                    Reset Day
                  </button>
                  <button
                    onClick={() => setShowResetAllConfirmation(true)}
                    className="px-3 py-1 bg-purple-500 hover:bg-purple-600 text-white text-xs rounded-lg flex items-center"
                    title="Reset ALL activities"
                  >
                    <RefreshCw size={12} className="mr-1" />
                    Reset ALL
                  </button>
                </div>
              </div>
              
              {activities.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center text-gray-500">
                  <FileText size={48} className="mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No activities tracked yet</h3>
                  <p className="text-sm max-w-md">
                    Start tracking your first activity using the timer below.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                  {[...activities]
                    .sort((a, b) => b.startTime.getTime() - a.startTime.getTime())
                    .map(activity => (
                      <ActivityItem 
                        key={activity.id}
                        activity={activity}
                        categoryName={categories.find(cat => cat.id === activity.category)?.name || activity.category}
                        formatTime={formatTime}
                      />
                    ))
                  }
                </div>
              )}
            </div>
            
            {/* Timer - Second */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold flex items-center">
                  <Clock className="mr-2" size={20} />
                  Activity Timer
                </h2>
                <div className="flex items-center">
                  <div className="flex items-center mr-4">
                    <span className="text-sm text-gray-500 mr-2">Pomodoro Mode</span>
                    <button
                      onClick={togglePomodoroMode}
                      className={`relative inline-flex items-center h-6 rounded-full w-11 ${
                        isPomodoroEnabled ? 'bg-blue-600' : 'bg-gray-200'
                      }`}
                      title={isPomodoroEnabled ? "Disable Pomodoro" : "Enable Pomodoro"}
                    >
                      <span 
                        className={`inline-block w-4 h-4 transform rounded-full bg-white transition ${
                          isPomodoroEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`} 
                      />
                    </button>
                  </div>
                  {isPomodoroEnabled && (
                    <div className="text-sm text-gray-600 flex items-center">
                      <Timer size={16} className="mr-1" />
                      <span className={`${pomodoroMode === 'break' ? 'text-green-600 font-medium' : ''}`}>
                        {getCurrentSessionDisplay()}
                        {pomodoroCount > 0 && ` • ${pomodoroCount} completed`}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Timer Controls - Just Start/Stop Button */}
              <div className="mb-8">
                <div className="flex justify-center">
                  <button
                    onClick={toggleTracking}
                    disabled={!currentCategory && !isTracking}
                    className={`px-8 py-4 rounded-lg text-white font-medium text-lg flex items-center justify-center transition-colors ${
                      isTracking
                        ? 'bg-red-500 hover:bg-red-600'
                        : currentCategory
                          ? 'bg-blue-500 hover:bg-blue-600'
                          : 'bg-gray-300 cursor-not-allowed'
                    }`}
                  >
                    {isTracking ? (
                      <>
                        <Pause size={22} className="mr-2" />
                        Stop Timer
                      </>
                    ) : (
                      <>
                        <Play size={22} className="mr-2" />
                        Start {categories.find(cat => cat.id === currentCategory)?.name || ''} Timer
                      </>
                    )}
                  </button>
                </div>
              </div>
              
              {/* Enhanced Category Selection with Visual Emphasis */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-3">Choose Category:</label>
                <div className="grid grid-cols-4 gap-3 mb-2">
                  {categories.slice(0, 4).map(category => (
                    <button
                      key={category.id}
                      onClick={() => !isTracking && setCurrentCategory(category.id)}
                      className={`relative px-3 py-3 rounded-xl text-sm font-medium transition-all flex flex-col items-center justify-center ${
                        currentCategory === category.id
                          ? 'transform scale-105 shadow-lg'
                          : 'bg-white hover:bg-gray-50 shadow-sm hover:shadow'
                      } ${isTracking ? 'opacity-50 cursor-not-allowed' : ''}`}
                      style={{ 
                        backgroundColor: currentCategory === category.id ? category.bgColor : 'white',
                        borderColor: category.color,
                        borderWidth: '2px',
                        boxShadow: currentCategory === category.id ? `0 4px 12px ${category.color}50` : '',
                      }}
                      disabled={isTracking}
                    >
                      <div 
                        className={`w-6 h-6 rounded-full mb-1.5 flex items-center justify-center ${
                          currentCategory === category.id ? 'text-white' : ''
                        }`}
                        style={{ 
                          backgroundColor: category.color,
                        }}
                      >
                        {currentCategory === category.id && (
                          <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                        )}
                      </div>
                      <span style={{ color: currentCategory === category.id ? category.color : category.color }}>
                        {category.name}
                      </span>
                      {currentCategory === category.id && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full border-2"
                             style={{ borderColor: category.color }}></div>
                      )}
                    </button>
                  ))}
                </div>
                
                <div className="grid grid-cols-4 gap-3">
                  {categories.slice(4).map(category => (
                    <button
                      key={category.id}
                      onClick={() => !isTracking && setCurrentCategory(category.id)}
                      className={`relative px-3 py-3 rounded-xl text-sm font-medium transition-all flex flex-col items-center justify-center ${
                        currentCategory === category.id
                          ? 'transform scale-105 shadow-lg'
                          : 'bg-white hover:bg-gray-50 shadow-sm hover:shadow'
                      } ${isTracking ? 'opacity-50 cursor-not-allowed' : ''}`}
                      style={{ 
                        backgroundColor: currentCategory === category.id ? category.bgColor : 'white',
                        borderColor: category.color,
                        borderWidth: '2px',
                        boxShadow: currentCategory === category.id ? `0 4px 12px ${category.color}50` : '',
                      }}
                      disabled={isTracking}
                    >
                      <div 
                        className={`w-6 h-6 rounded-full mb-1.5 flex items-center justify-center ${
                          currentCategory === category.id ? 'text-white' : ''
                        }`}
                        style={{ 
                          backgroundColor: category.color,
                        }}
                      >
                        {currentCategory === category.id && (
                          <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                        )}
                      </div>
                      <span style={{ color: currentCategory === category.id ? category.color : category.color }}>
                        {category.name}
                      </span>
                      {currentCategory === category.id && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full border-2"
                             style={{ borderColor: category.color }}></div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="flex mb-6">
                <div className="flex-1">
                  {/* Timer Display */}
                  <div className="text-center p-6 bg-gray-50 rounded-lg relative">
                    {/* Pomodoro Progress Bar (shows only when Pomodoro is enabled and tracking) */}
                    {isPomodoroEnabled && isTracking && (
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gray-200 rounded-t overflow-hidden">
                        <div 
                          className={`h-full ${pomodoroMode === 'work' ? 'bg-blue-500' : 'bg-green-500'}`}
                          style={{ width: `${getPomodoroProgress()}%` }}
                        ></div>
                      </div>
                    )}
                    
                    <div 
                      className={`text-5xl font-bold mb-1 ${isTracking ? 
                        isPomodoroEnabled ? 
                          pomodoroMode === 'work' ? 'text-blue-600' : 'text-green-500' 
                          : 'text-blue-600' 
                        : 'text-gray-700'}`}
                    >
                      {formatTime(elapsedTime)}
                    </div>
                    <div className="text-sm text-gray-500 flex justify-center items-center">
                      {isTracking ? (
                        <>
                          <span className="mr-1">Recording in progress...</span>
                          {isPomodoroEnabled && (
                            <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100">
                              {pomodoroMode === 'work' ? (
                                <span className="text-blue-500">{getPomodoroTimeRemaining()} left in work session</span>
                              ) : (
                                <span className="text-green-500">{getPomodoroTimeRemaining()} left in break</span>
                              )}
                            </span>
                          )}
                        </>
                      ) : 'Ready to start'}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  {/* Category chips */}
                  <div className="flex flex-wrap gap-1">
                    {currentCategory && (
                      <div
                        className="text-xs px-2 py-1 rounded-full font-medium flex items-center"
                        style={{ 
                          backgroundColor: `${categories.find(cat => cat.id === currentCategory)?.bgColor}`, 
                          color: categories.find(cat => cat.id === currentCategory)?.color 
                        }}
                      >
                        <div 
                          className="w-2 h-2 rounded-full mr-1" 
                          style={{ backgroundColor: categories.find(cat => cat.id === currentCategory)?.color }}
                        ></div>
                        {categories.find(cat => cat.id === currentCategory)?.name}
                      </div>
                    )}
                  </div>
                </div>
                
                {/* This is now a duplicate button that we can hide or remove for clarity */}
                {isTracking && (
                  <button
                    onClick={toggleTracking}
                    className="px-6 py-2 rounded-lg text-white font-medium flex items-center justify-center transition-colors bg-red-500 hover:bg-red-600"
                  >
                    <Pause size={18} className="mr-2" />
                    Stop Timer
                  </button>
                )}
              </div>
              
              {/* Quick Stats */}
              <div className="bg-white rounded-lg p-6 mt-6 border border-gray-100">
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <div className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Tracked</div>
                    <div className="text-xl font-bold text-blue-600">
                      {formatTime(getTotalTrackedTime())}
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <div className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Tasks</div>
                    <div className="text-xl font-bold text-green-600">
                      {activities.filter(a => !a.inProgress).length}
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <div className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Breaks</div>
                    <div className="text-xl font-bold text-orange-500">
                      {formatTime(getUntrackedTime())}
                      {isPomodoroEnabled && totalBreakTime > 0 && (
                        <div className="text-xs mt-1 font-normal text-gray-500">
                          (Includes {Math.floor(totalBreakTime/60)}min Pomodoro breaks)
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : activeTab === 'summary' ? (
          /* Daily Summary Tab Content */
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold">
                Daily Summary - {getCurrentDate()}
              </h2>
            </div>
            
            {/* Overview Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-500 mb-1">Total Time Tracked</div>
                <div className="text-2xl font-bold">{formatTime(getTotalTrackedTime())}</div>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-500 mb-1">Activities Completed</div>
                <div className="text-2xl font-bold">{activities.filter(a => !a.inProgress).length}</div>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-500 mb-1">Average Rating</div>
                <div className="text-2xl font-bold flex items-center">
                  {activities.filter(a => !a.inProgress).length > 0 
                    ? (activities.filter(a => !a.inProgress).reduce((sum, act) => sum + (typeof act.rating === 'number' ? act.rating : 0), 0) / activities.filter(a => !a.inProgress).length).toFixed(1)
                    : "N/A"}
                  {activities.filter(a => !a.inProgress).length > 0 && (
                    <Star size={20} className="ml-1 text-yellow-500" fill="currentColor" />
                  )}
                </div>
              </div>
            </div>
            
            {/* Category Breakdown */}
            <h3 className="text-xl font-semibold mb-4">Category Breakdown</h3>
            
            {activities.filter(a => !a.inProgress).length === 0 ? (
              <div className="text-gray-500 mb-8">
                No activities tracked yet.
              </div>
            ) : (
              <div className="mb-8">
                {/* Progress Bar */}
                <div className="h-6 rounded-full overflow-hidden bg-gray-200 mb-4">
                  {getCategorySummary().map(category => (
                    <div
                      key={category.category}
                      className="h-full inline-block"
                      style={{ 
                        width: `${category.percentage}%`, 
                        backgroundColor: category.color
                      }}
                      title={`${category.name}: ${category.percentage}%`}
                    ></div>
                  ))}
                </div>
                
                {/* Category List */}
                <div className="space-y-3">
                  {getCategorySummary().map(category => (
                    <div key={category.category} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div 
                          className="w-3 h-3 rounded-full mr-2" 
                          style={{ backgroundColor: category.color }}
                        ></div>
                        <span>{category.name}</span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-500">
                          {formatTime(category.totalSeconds)}
                        </span>
                        <span className="text-sm font-medium">
                          {category.percentage}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Timeline */}
            <h3 className="text-xl font-semibold mb-4">Activity Timeline</h3>
            
            {activities.filter(a => !a.inProgress).length === 0 ? (
              <div className="text-gray-500">
                No activities tracked yet.
              </div>
            ) : (
              <div className="space-y-3">
                {[...activities]
                  .filter(a => !a.inProgress)
                  .sort((a, b) => a.startTime.getTime() - b.startTime.getTime())
                  .map((activity, index) => (
                    <div key={activity.id} className="flex">
                      {/* Time column */}
                      <div className="w-24 text-sm text-gray-500 font-medium">
                        {activity.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      
                      {/* Activity line */}
                      <div className="relative pl-6">
                        {/* Vertical line */}
                        {index < activities.filter(a => !a.inProgress).length - 1 && (
                          <div 
                            className="absolute left-2.5 top-4 bottom-0 w-0.5 bg-gray-200"
                            style={{ bottom: '-12px' }}
                          ></div>
                        )}
                        
                        {/* Circle */}
                        <div 
                          className="absolute left-0 top-1 w-5 h-5 rounded-full border-2 border-white"
                          style={{ backgroundColor: activity.color }}
                        ></div>
                        
                        {/* Content */}
                        <div className="pb-6">
                          <div className="font-medium">
                            {activity.name} <span className="text-gray-500">({categories.find(cat => cat.id === activity.category)?.name})</span>
                            <span className="text-sm font-normal text-gray-500 ml-2">
                              ({formatTime(typeof activity.durationInSeconds === 'number' ? activity.durationInSeconds : 0)})
                            </span>
                            {activity.isPomodoroEnabled && typeof activity.pomodorosCompleted === 'number' && activity.pomodorosCompleted > 0 && (
                              <span className="ml-2 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                                {activity.pomodorosCompleted} 🍅
                              </span>
                            )}
                          </div>
                          
                          {typeof activity.description === 'string' && activity.description && (
                            <div className="text-sm mt-1">{activity.description}</div>
                          )}
                          
                          {typeof activity.accomplishments === 'string' && activity.accomplishments && (
                            <div className="text-sm text-gray-600 mt-1">
                              ✓ {activity.accomplishments}
                            </div>
                          )}
                          
                          <div className="flex items-center mt-1">
                            {[1, 2, 3, 4, 5].map((star) => {
                              const rating = typeof activity.rating === 'number' ? activity.rating : 0;
                              return (
                                <Star
                                  key={star}
                                  size={14}
                                  className={`${
                                    star <= rating
                                      ? 'text-yellow-500'
                                      : 'text-gray-300'
                                  }`}
                                  fill={star <= rating ? 'currentColor' : 'none'}
                                />
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                }
              </div>
            )}
          </div>
        ) : (
          /* Weekly Activity Tab Content */
          <div className="space-y-6">
            {/* Weekly Overview */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-semibold mb-6">Weekly Activity</h2>
              
              {Object.keys(archivedActivities).length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center text-gray-500">
                  <Calendar size={48} className="mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No archived activities yet</h3>
                  <p className="text-sm max-w-md">
                    When you reset days, your activities will be archived here for future reference.
                  </p>
                </div>
              ) : (
                <div>
                  {/* Archived Days List */}
                  {!selectedDay ? (
                    <div className="space-y-4">
                      <p className="text-gray-600 mb-4">
                        Select a day to view archived activities:
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {getArchivedDays().map(day => {
                          const dayActivities = (archivedActivities[day] || []) as { inProgress?: boolean; [key: string]: unknown }[];
                          const totalTime = getTotalTrackedTimeForDay(dayActivities);
                          const activitiesCount = dayActivities.filter(a => !a.inProgress).length;
                          
                          return (
                            <div 
                              key={day}
                              className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 hover:border-blue-300 transition-colors cursor-pointer"
                              onClick={() => setSelectedDay(day)}
                            >
                              <div className="flex justify-between items-center mb-2">
                                <div>
                                  <h3 className="font-medium text-lg">{formatDate(day)}</h3>
                                  <p className="text-gray-500 text-sm">{getDayOfWeek(day)}</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (window.confirm(`Are you sure you want to permanently DELETE all data for ${formatDate(day)}?`)) {
                                        deleteDay(day);
                                      }
                                    }}
                                    className="p-1 text-red-500 hover:text-red-700 rounded-full hover:bg-red-100"
                                    title="Delete this day's data"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedDay(day);
                                    }}
                                    className="text-gray-400 hover:text-gray-600"
                                  >
                                    <ChevronRight size={20} />
                                  </button>
                                </div>
                              </div>
                              <div className="flex justify-between mt-2 text-sm">
                                <div className="flex items-center">
                                  <Clock size={16} className="mr-1 text-blue-500" />
                                  <span>{formatTime(totalTime)}</span>
                                </div>
                                <div className="flex items-center">
                                  <FileText size={16} className="mr-1 text-green-500" />
                                  <span>{activitiesCount} {activitiesCount === 1 ? 'activity' : 'activities'}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    /* Selected Day Detail View */
                    <div>
                      <div className="flex justify-between items-center mb-6">
                        <button
                          onClick={() => setSelectedDay(null)}
                          className="text-blue-500 hover:text-blue-700 flex items-center"
                        >
                          <ChevronLeft size={20} className="mr-1" />
                          Back to all days
                        </button>
                        <h3 className="text-xl font-semibold">
                          {formatDate(selectedDay)} ({getDayOfWeek(selectedDay)})
                        </h3>
                        <div className="flex space-x-2">
                          {/* Show reset options for this day */}
                          <button
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to permanently DELETE all data for ${formatDate(selectedDay)}?`)) {
                                deleteDay(selectedDay);
                              }
                            }}
                            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded-lg flex items-center"
                            title="Permanently delete this day's data"
                          >
                            <Trash2 size={12} className="mr-1" />
                            Delete Day
                          </button>
                        </div>
                      </div>
                      
                      {/* Day Summary */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="text-sm text-gray-500 mb-1">Total Time Tracked</div>
                          <div className="text-2xl font-bold">
                            {formatTime(getTotalTrackedTimeForDay((archivedActivities[selectedDay] || []) as { inProgress?: boolean; durationInSeconds?: unknown; [key: string]: unknown }[]))}
                          </div>
                        </div>
                        
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="text-sm text-gray-500 mb-1">Activities Completed</div>
                          <div className="text-2xl font-bold">
                            {archivedActivities[selectedDay].filter(a => !a.inProgress).length}
                          </div>
                        </div>
                        
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="text-sm text-gray-500 mb-1">Average Rating</div>
                          <div className="text-2xl font-bold flex items-center">
                            {archivedActivities[selectedDay].filter(a => !a.inProgress).length > 0 
                              ? (archivedActivities[selectedDay].filter(a => !a.inProgress).reduce((sum, act) => sum + (typeof act.rating === 'number' ? act.rating : 0), 0) / archivedActivities[selectedDay].filter(a => !a.inProgress).length).toFixed(1)
                              : "N/A"}
                            {archivedActivities[selectedDay].filter(a => !a.inProgress).length > 0 && (
                              <Star size={20} className="ml-1 text-yellow-500" fill="currentColor" />
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {/* Category Breakdown */}
                      <h3 className="text-xl font-semibold mb-4">Category Breakdown</h3>
                      
                      <div className="mb-8">
                        {/* Progress Bar */}
                        <div className="h-6 rounded-full overflow-hidden bg-gray-200 mb-4">
                          {getCategorySummaryForDay(archivedActivities[selectedDay]).map(category => (
                            <div
                              key={category.category}
                              className="h-full inline-block"
                              style={{ 
                                width: `${category.percentage}%`, 
                                backgroundColor: category.color
                              }}
                              title={`${category.name}: ${category.percentage}%`}
                            ></div>
                          ))}
                        </div>
                        
                        {/* Category List */}
                        <div className="space-y-3">
                          {getCategorySummaryForDay(archivedActivities[selectedDay]).map(category => (
                            <div key={category.category} className="flex items-center justify-between">
                              <div className="flex items-center">
                                <div 
                                  className="w-3 h-3 rounded-full mr-2" 
                                  style={{ backgroundColor: category.color }}
                                ></div>
                                <span>{category.name}</span>
                              </div>
                              <div className="flex items-center space-x-4">
                                <span className="text-sm text-gray-500">
                                  {formatTime(category.totalSeconds)}
                                </span>
                                <span className="text-sm font-medium">
                                  {category.percentage}%
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Activities List */}
                      <h3 className="text-xl font-semibold mb-4">Activities</h3>
                      
                      <div className="space-y-3">
                        {[...archivedActivities[selectedDay]]
                          .sort((a, b) => a.startTime.getTime() - b.startTime.getTime())
                          .map(activity => (
                            <ActivityItem 
                              key={activity.id}
                              activity={activity}
                              categoryName={categories.find(cat => cat.id === activity.category)?.name || activity.category}
                              formatTime={formatTime}
                            />
                          ))
                        }
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
      
      {/* Task Completion Dialog */}
      {showCompletionDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 relative">
            <button 
              onClick={() => setShowCompletionDialog(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X size={24} />
            </button>
            
            <h2 className="text-xl font-semibold mb-6">
              Completed {formatTime(elapsedTime)} of {categories.find(cat => cat.id === currentCategory)?.name}
            </h2>
            
            <div className="space-y-4">
              {/* Activity Name Input - Added to completion dialog */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Activity Name
                </label>
                <input
                  type="text"
                  value={activityName}
                  onChange={(e) => setActivityName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Give this activity a name..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">
                  What did you work on?
                </label>
                <textarea
                  value={completionDetails.description}
                  onChange={(e) => setCompletionDetails({...completionDetails, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Describe what you worked on..."
                  rows={2}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">
                  What did you accomplish?
                </label>
                <textarea
                  value={completionDetails.accomplishments}
                  onChange={(e) => setCompletionDetails({...completionDetails, accomplishments: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  placeholder="What did you complete or achieve?"
                  rows={2}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">
                  How would you rate your productivity? (1-5)
                </label>
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => setCompletionDetails({...completionDetails, rating})}
                      className={`p-2 ${
                        completionDetails.rating >= rating
                          ? 'text-yellow-500'
                          : 'text-gray-300'
                      }`}
                    >
                      <Star size={24} fill={completionDetails.rating >= rating ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="flex justify-end pt-4">
                <button
                  onClick={handleCompleteActivity}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg flex items-center"
                >
                  <Check size={18} className="mr-2" />
                  Complete Activity
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Pomodoro Break Dialog */}
      {showBreakDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                <Coffee size={32} className="text-green-600" />
              </div>
              <h2 className="text-xl font-semibold mb-2">Good Job! 👏 Time for a Break!</h2>
              <p className="text-gray-600">
                You've completed a 25-minute work session. Choose your break duration:
              </p>
              
              {/* Current stats */}
              <div className="mt-4 mb-4 p-3 bg-gray-50 rounded-lg text-sm">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-gray-500">Total time tracked:</span>
                  <span className="font-medium">{formatTime(getTotalTrackedTime())}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Pomodoros completed:</span>
                  <span className="font-medium">{pomodoroCount}</span>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mb-3">
              <button
                onClick={() => handleBreakSelection(5)}
                className="flex flex-col items-center justify-center p-4 bg-green-50 hover:bg-green-100 rounded-lg border-2 border-green-200 transition-colors"
              >
                <span className="text-2xl font-bold text-green-600 mb-1">5</span>
                <span className="text-sm text-green-700">Short Break</span>
              </button>
              
              <button
                onClick={() => handleBreakSelection(15)}
                className="flex flex-col items-center justify-center p-4 bg-blue-50 hover:bg-blue-100 rounded-lg border-2 border-blue-200 transition-colors"
              >
                <span className="text-2xl font-bold text-blue-600 mb-1">15</span>
                <span className="text-sm text-blue-700">Long Break</span>
              </button>
            </div>
            
            <div className="flex flex-col space-y-2">
              <button
                onClick={() => handleBreakSelection(30)}
                className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-medium"
              >
                Take a 30-Minute Extended Break
              </button>
              <button
                onClick={() => handleBreakSelection(0)}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg"
              >
                Skip Break & Continue Working
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Idle Detection Alert */}
      {showIdleAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="text-center mb-6">
              <AlertCircle size={48} className="mx-auto mb-4 text-yellow-500" />
              <h2 className="text-xl font-semibold mb-2">Are you still there?</h2>
              <p className="text-gray-500">
                You've been inactive for {idleTime} minutes while tracking "{activityName}".
              </p>
            </div>
            
            <div className="flex flex-col space-y-2">
              <button
                onClick={() => handleIdleTime(true)}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg"
              >
                Yes, keep tracking
              </button>
              <button
                onClick={() => handleIdleTime(false)}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg"
              >
                Stop and complete this activity
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Reset Day Confirmation Dialog */}
      {showResetConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="text-center mb-6">
              <AlertCircle size={48} className="mx-auto mb-4 text-red-500" />
              <h2 className="text-xl font-semibold mb-2">Reset Today's Activities?</h2>
              <p className="text-gray-500 mb-4">
                This will remove all activities tracked today from the daily view. 
                The data will be archived to the Weekly Activity tab.
              </p>
              
              {/* Debug info */}
              <div className="text-xs text-left bg-gray-100 p-2 rounded mb-4">
                <p>Today's activities: {activities.filter(a => {
                  const today = new Date();
                  const todayStr = today.toISOString().split('T')[0];
                  const activityDate = new Date(a.startTime);
                  const activityDateStr = activityDate.toISOString().split('T')[0];
                  return activityDateStr === todayStr;
                }).length}</p>
                
                <p className="mt-1">Total activities: {activities.length}</p>
                
                <p className="mt-1">Past activities: {activities.filter(a => {
                  const today = new Date();
                  const todayStr = today.toISOString().split('T')[0];
                  const activityDate = new Date(a.startTime);
                  const activityDateStr = activityDate.toISOString().split('T')[0];
                  return activityDateStr !== todayStr;
                }).length}</p>
                
                <div className="mt-2 text-xs">
                  <p className="font-bold">To delete past activities:</p>
                  <p>1. Go to "Weekly Activity" tab</p>
                  <p>2. Find the day you want to delete</p>
                  <p>3. Click the trash icon to delete that day</p>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col space-y-2">
              <button
                onClick={() => resetDay()}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg"
              >
                Yes, reset today's activities
              </button>
              <button
                onClick={() => setShowResetConfirmation(false)}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Reset ALL Activities Dialog */}
      {showResetAllConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="text-center mb-6">
              <AlertCircle size={48} className="mx-auto mb-4 text-red-500" />
              <h2 className="text-xl font-semibold mb-2">Reset ALL Activities?</h2>
              <p className="text-gray-500 mb-4">
                This will clear ALL activities from the daily view and move them to the Weekly Activity tab.
                Your data will not be lost, but will be organized by date in the Weekly view.
              </p>
              
              {/* Stats info */}
              <div className="text-xs text-left bg-gray-100 p-2 rounded mb-4">
                <p>Total activities to archive: <span className="font-bold">{activities.length}</span></p>
                <p className="mt-1">Active tracking: {isTracking ? "Yes (will be stopped)" : "No"}</p>
              </div>
            </div>
            
            <div className="flex flex-col space-y-2">
              <button
                onClick={resetAllActivities}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-bold"
              >
                Yes, Reset ALL Activities
              </button>
              <button
                onClick={() => setShowResetAllConfirmation(false)}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Activity Item Component
const ActivityItem = ({ activity, categoryName, formatTime }) => {
  const [expanded, setExpanded] = useState(false);
  
  // Format date to readable time
  const formatTimeRange = (start, end) => {
    const options = { hour: '2-digit', minute: '2-digit' };
    if (activity.inProgress) {
      return `${start.toLocaleTimeString([], options)}`;
    }
    return `${start.toLocaleTimeString([], options)}`;
  };
  
  // Find category by id to access enhanced styles
  const getCategory = () => {
    const categories = [
      { id: 'work', name: 'Work', color: '#4F46E5', bgColor: '#EEF2FF', iconColor: '#4338CA' },
      { id: 'personal', name: 'Personal', color: '#10B981', bgColor: '#ECFDF5', iconColor: '#047857' },
      { id: 'learning', name: 'Learning', color: '#F59E0B', bgColor: '#FFFBEB', iconColor: '#B45309' },
      { id: 'spiritual', name: 'Spiritual', color: '#8B5CF6', bgColor: '#F5F3FF', iconColor: '#6D28D9' },
      { id: 'business', name: 'Business', color: '#EF4444', bgColor: '#FEF2F2', iconColor: '#B91C1C' },
      { id: 'health', name: 'Health', color: '#EC4899', bgColor: '#FDF2F8', iconColor: '#BE185D' },
      { id: 'planning', name: 'Planning', color: '#06B6D4', bgColor: '#ECFEFF', iconColor: '#0E7490' },
      { id: 'break', name: 'Break', color: '#6B7280', bgColor: '#F3F4F6', iconColor: '#4B5563' }
    ];
    return categories.find(cat => cat.id === activity.category) || { 
      color: activity.color, 
      bgColor: '#F9FAFB', 
      iconColor: activity.color 
    };
  };
  
  const category = getCategory();
  
  return (
    <div className="border-l-4 rounded-md shadow-sm bg-white overflow-hidden transition-all hover:shadow-md"
         style={{ borderLeftColor: category.color }}>
      <div 
        className="px-4 py-3 cursor-pointer flex justify-between items-center"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center">
          <div className="mr-3">
            <div className="text-xs text-gray-500">
              {formatTimeRange(activity.startTime, activity.endTime)}
            </div>
            <div className="font-medium text-gray-800 flex items-center">
              {activity.name || categoryName}
              {activity.isPomodoroEnabled && typeof activity.pomodorosCompleted === 'number' && activity.pomodorosCompleted > 0 && (
                <span className="ml-2 text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full">
                  {activity.pomodorosCompleted} 🍅
                </span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center">
          {activity.inProgress ? (
            <span className="flex items-center text-xs text-blue-600 mr-2">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-1 animate-pulse"></div>
              Live
            </span>
          ) : (
            <div className="text-sm font-medium text-gray-700 mr-3">
              {formatTime(typeof activity.durationInSeconds === 'number' ? activity.durationInSeconds : 0)}
            </div>
          )}
          
          {!activity.inProgress && (
            <div className="flex items-center mr-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star} 
                  size={12} 
                  className={`${
                    star <= activity.rating 
                      ? 'text-yellow-500' 
                      : 'text-gray-200'
                  }`}
                  fill={star <= activity.rating ? 'currentColor' : 'none'}
                />
              ))}
            </div>
          )}
          
          <button className="text-gray-400 p-1">
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>
      
      {expanded && !activity.inProgress && (
        <div className="px-4 py-3 border-t border-gray-100" style={{ backgroundColor: category.bgColor + '50' }}>
          <div className="flex items-center text-xs mb-2">
            <div 
              className="w-2 h-2 rounded-full mr-1.5" 
              style={{ backgroundColor: category.color }}
            ></div>
            <span style={{ color: category.iconColor }}>{categoryName}</span>
          </div>
          
          {activity.description && (
            <div className="mb-3">
              <div className="text-xs font-medium text-gray-500 mb-1">
                Worked on:
              </div>
              <div className="text-gray-700">
                {activity.description}
              </div>
            </div>
          )}
          
          {activity.accomplishments && (
            <div>
              <div className="text-xs font-medium text-gray-500 mb-1">
                Accomplished:
              </div>
              <div className="text-gray-700">
                {activity.accomplishments}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DailyTimeTracker;
