'use client';

import React from 'react';
import { X, Check, AlertCircle, Coffee, Star } from 'lucide-react';
import { Activity, CompletionDetails } from '@/types/tracker';
import { CATEGORIES } from '@/constants/categories';
import { formatTime } from '@/utils/time';

interface DialogsProps {
  showCompletionDialog: boolean;
  showBreakDialog: boolean;
  showIdleAlert: boolean;
  showResetConfirmation: boolean;
  showResetAllConfirmation: boolean;
  elapsedTime: number;
  currentCategory: string;
  activityName: string;
  completionDetails: CompletionDetails;
  idleTime: number;
  pomodoroCount: number;
  activities: Activity[];
  isTracking: boolean;
  onCloseCompletionDialog: () => void;
  onCompleteActivity: () => void;
  onBreakSelection: (minutes: number) => void;
  onIdleTime: (keepTracking: boolean) => void;
  onResetDay: (date: string | null) => void;
  onResetAllActivities: () => void;
  onCancelResetDay: () => void;
  onCancelResetAll: () => void;
  setActivityName: (name: string) => void;
  setCompletionDetails: (details: CompletionDetails) => void;
  getTotalTrackedTime: () => number;
}

export const Dialogs: React.FC<DialogsProps> = ({
  showCompletionDialog,
  showBreakDialog,
  showIdleAlert,
  showResetConfirmation,
  showResetAllConfirmation,
  elapsedTime,
  currentCategory,
  activityName,
  completionDetails,
  idleTime,
  pomodoroCount,
  activities,
  isTracking,
  onCloseCompletionDialog,
  onCompleteActivity,
  onBreakSelection,
  onIdleTime,
  onResetDay,
  onResetAllActivities,
  onCancelResetDay,
  onCancelResetAll,
  setActivityName,
  setCompletionDetails,
  getTotalTrackedTime
}) => {
  return (
    <>
      {/* Task Completion Dialog */}
      {showCompletionDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 relative">
            <button
              onClick={onCloseCompletionDialog}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X size={24} />
            </button>

            <h2 className="text-xl font-semibold mb-6">
              Completed {formatTime(elapsedTime)} of {CATEGORIES.find(cat => cat.id === currentCategory)?.name}
            </h2>

            <div className="space-y-4">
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
                  onClick={onCompleteActivity}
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
                You&apos;ve completed a 25-minute work session. Choose your break duration:
              </p>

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
                onClick={() => onBreakSelection(5)}
                className="flex flex-col items-center justify-center p-4 bg-green-50 hover:bg-green-100 rounded-lg border-2 border-green-200 transition-colors"
              >
                <span className="text-2xl font-bold text-green-600 mb-1">5</span>
                <span className="text-sm text-green-700">Short Break</span>
              </button>

              <button
                onClick={() => onBreakSelection(15)}
                className="flex flex-col items-center justify-center p-4 bg-blue-50 hover:bg-blue-100 rounded-lg border-2 border-blue-200 transition-colors"
              >
                <span className="text-2xl font-bold text-blue-600 mb-1">15</span>
                <span className="text-sm text-blue-700">Long Break</span>
              </button>
            </div>

            <div className="flex flex-col space-y-2">
              <button
                onClick={() => onBreakSelection(30)}
                className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-medium"
              >
                Take a 30-Minute Extended Break
              </button>
              <button
                onClick={() => onBreakSelection(0)}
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
                You&apos;ve been inactive for {idleTime} minutes while tracking &quot;{activityName}&quot;.
              </p>
            </div>

            <div className="flex flex-col space-y-2">
              <button
                onClick={() => onIdleTime(true)}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg"
              >
                Yes, keep tracking
              </button>
              <button
                onClick={() => onIdleTime(false)}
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
              <h2 className="text-xl font-semibold mb-2">Reset Today&apos;s Activities?</h2>
              <p className="text-gray-500 mb-4">
                This will remove all activities tracked today from the daily view.
                The data will be archived to the Weekly Activity tab.
              </p>
            </div>

            <div className="flex flex-col space-y-2">
              <button
                onClick={() => onResetDay(null)}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg"
              >
                Yes, reset today&apos;s activities
              </button>
              <button
                onClick={onCancelResetDay}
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

              <div className="text-xs text-left bg-gray-100 p-2 rounded mb-4">
                <p>Total activities to archive: <span className="font-bold">{activities.length}</span></p>
                <p className="mt-1">Active tracking: {isTracking ? "Yes (will be stopped)" : "No"}</p>
              </div>
            </div>

            <div className="flex flex-col space-y-2">
              <button
                onClick={onResetAllActivities}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-bold"
              >
                Yes, Reset ALL Activities
              </button>
              <button
                onClick={onCancelResetAll}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};