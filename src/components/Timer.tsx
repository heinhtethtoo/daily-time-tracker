'use client';

import React from 'react';
import { Play, Pause, Timer as TimerIcon } from 'lucide-react';
import { formatTime } from '@/utils/time';
import { Category } from '@/types/tracker';

interface TimerProps {
  isTracking: boolean;
  elapsedTime: number;
  currentCategory: string;
  categories: Category[];
  isPomodoroEnabled: boolean;
  pomodoroMode: 'work' | 'break';
  pomodoroCount: number;
  totalBreakTime: number;
  onToggleTracking: () => void;
  onCategorySelect: (categoryId: string) => void;
  onTogglePomodoro: () => void;
  getPomodoroTimeRemaining: () => string | null;
  getPomodoroProgress: () => number;
  getCurrentSessionDisplay: () => string;
}

export const Timer: React.FC<TimerProps> = ({
  isTracking,
  elapsedTime,
  currentCategory,
  categories,
  isPomodoroEnabled,
  pomodoroMode,
  pomodoroCount,
  onToggleTracking,
  onCategorySelect,
  onTogglePomodoro,
  getPomodoroTimeRemaining,
  getPomodoroProgress,
  getCurrentSessionDisplay,
}) => {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold flex items-center">
          <TimerIcon className="mr-2" size={20} />
          Activity Timer
        </h2>
        <div className="flex items-center">
          <div className="flex items-center mr-4">
            <span className="text-sm text-gray-500 mr-2">Pomodoro Mode</span>
            <button
              onClick={onTogglePomodoro}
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
              <TimerIcon size={16} className="mr-1" />
              <span className={`${pomodoroMode === 'break' ? 'text-green-600 font-medium' : ''}`}>
                {getCurrentSessionDisplay()}
                {pomodoroCount > 0 && ` • ${pomodoroCount} completed`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Timer Controls */}
      <div className="mb-8">
        <div className="flex justify-center">
          <button
            onClick={onToggleTracking}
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

      {/* Category Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-3">Choose Category:</label>
        <div className="grid grid-cols-4 gap-3">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => !isTracking && onCategorySelect(category.id)}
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
                <div
                  className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full border-2"
                  style={{ borderColor: category.color }}
                ></div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Timer Display */}
      <div className="text-center p-6 bg-gray-50 rounded-lg relative">
        {isPomodoroEnabled && isTracking && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-gray-200 rounded-t overflow-hidden">
            <div
              className={`h-full ${pomodoroMode === 'work' ? 'bg-blue-500' : 'bg-green-500'}`}
              style={{ width: `${getPomodoroProgress()}%` }}
            ></div>
          </div>
        )}

        <div
          className={`text-5xl font-bold mb-1 ${
            isTracking
              ? isPomodoroEnabled
                ? pomodoroMode === 'work'
                  ? 'text-blue-600'
                  : 'text-green-500'
                : 'text-blue-600'
              : 'text-gray-700'
          }`}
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
          ) : (
            'Ready to start'
          )}
        </div>
      </div>
    </div>
  );
};