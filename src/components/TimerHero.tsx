'use client';

import React, { useState } from 'react';
import { Play, Pause, Sparkles, Zap } from 'lucide-react';
import { formatTime } from '@/utils/time';
import { Category } from '@/types/tracker';
import { designSystem } from '@/lib/design-system';

interface TimerHeroProps {
  isTracking: boolean;
  elapsedTime: number;
  currentCategory: string;
  categories: Category[];
  isPomodoroEnabled: boolean;
  pomodoroMode: 'work' | 'break';
  pomodoroCount: number;
  onToggleTracking: () => void;
  onCategorySelect: (categoryId: string) => void;
  onTogglePomodoro: () => void;
  getPomodoroTimeRemaining: () => string | null;
  getPomodoroProgress: () => number;
  getCurrentSessionDisplay: () => string;
}

export const TimerHero: React.FC<TimerHeroProps> = ({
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
  const [isHovering, setIsHovering] = useState(false);

  const selectedCategory = categories.find(cat => cat.id === currentCategory);
  const categoryConfig = selectedCategory
    ? designSystem.colors.categories[currentCategory as keyof typeof designSystem.colors.categories]
    : null;

  return (
    <div className="relative">
      {/* Timer Section */}
      <div className="bg-blue-600 dark:bg-blue-500 rounded-lg p-4 transition-all duration-300">
        {/* Content */}
        <div className="relative">
          {/* Pomodoro Toggle & Info */}
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="text-white" size={16} />
              <span className="text-white font-semibold text-sm">Focus Timer</span>
            </div>

            <div className="flex items-center gap-2">
              {isPomodoroEnabled && pomodoroCount > 0 && (
                <div className="bg-white/20 px-2 py-1 rounded flex items-center gap-1">
                  <span className="text-lg">🍅</span>
                  <span className="text-white font-bold text-sm">{pomodoroCount}</span>
                </div>
              )}

              <button
                onClick={onTogglePomodoro}
                className={`
                  flex items-center gap-1 px-3 py-1.5 rounded font-medium text-xs transition-all
                  ${isPomodoroEnabled
                    ? 'bg-white/30 text-white'
                    : 'bg-white/10 text-white/70 hover:bg-white/20'
                  }
                `}
                title={isPomodoroEnabled ? "Disable Pomodoro" : "Enable Pomodoro"}
              >
                <Zap size={14} />
                <span>{isPomodoroEnabled ? 'Pomodoro ON' : 'Pomodoro OFF'}</span>
              </button>
            </div>
          </div>

          {/* Timer Display */}
          <div className="text-center py-4">
            {/* Session Type Badge */}
            {isPomodoroEnabled && isTracking && (
              <div className="mb-2">
                <span className={`
                  inline-block px-3 py-1 rounded text-xs font-semibold
                  ${pomodoroMode === 'work'
                    ? 'bg-yellow-400/30 text-yellow-100'
                    : 'bg-green-400/30 text-green-100'
                  }
                `}>
                  {getCurrentSessionDisplay()}
                </span>
              </div>
            )}

            {/* Timer */}
            <div className="text-4xl md:text-5xl font-bold text-white font-mono">
              {formatTime(elapsedTime)}
            </div>

            {/* Pomodoro Progress Bar */}
            {isPomodoroEnabled && isTracking && (
              <div className="mt-3 max-w-xs mx-auto">
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-1000 rounded-full ${
                      pomodoroMode === 'work' ? 'bg-yellow-400' : 'bg-green-400'
                    }`}
                    style={{ width: `${getPomodoroProgress()}%` }}
                  ></div>
                </div>
                <div className="mt-1 text-white/80 text-xs font-medium">
                  {getPomodoroTimeRemaining()} remaining
                </div>
              </div>
            )}

            {/* Status Text */}
            <div className="mt-2 text-white text-sm">
              {isTracking ? (
                <span className="flex items-center justify-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
                  Recording {selectedCategory?.name || 'activity'}...
                </span>
              ) : (
                'Ready to start your session'
              )}
            </div>
          </div>

          {/* Start/Stop Button */}
          <div className="flex justify-center mt-3">
            <button
              onClick={onToggleTracking}
              disabled={!currentCategory && !isTracking}
              className={`
                px-6 py-2.5 rounded-lg font-semibold text-sm transition-all
                ${isTracking
                  ? 'bg-white text-red-600 hover:bg-red-50'
                  : currentCategory
                    ? 'bg-white text-blue-600 hover:bg-blue-50'
                    : 'bg-white/20 text-white/40 cursor-not-allowed'
                }
              `}
            >
              <span className="flex items-center gap-2">
                {isTracking ? (
                  <>
                    <Pause size={18} />
                    Stop Session
                  </>
                ) : (
                  <>
                    <Play size={18} />
                    {selectedCategory ? `Start ${selectedCategory.name}` : 'Select Category First'}
                  </>
                )}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Category Selection */}
      <div className="mt-3">
        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
          <Sparkles size={14} />
          Choose Your Quest
        </label>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {categories.map(category => {
            const config = designSystem.colors.categories[category.id as keyof typeof designSystem.colors.categories];
            const isSelected = currentCategory === category.id;

            return (
              <button
                key={category.id}
                onClick={() => !isTracking && onCategorySelect(category.id)}
                disabled={isTracking}
                className={`
                  relative rounded-lg p-3 text-center transition-all
                  ${isTracking ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-md'}
                `}
                style={{
                  background: isSelected ? config.main : 'white',
                  border: `2px solid ${config.main}`,
                  color: isSelected ? 'white' : config.main
                }}
              >
                <div className="text-2xl mb-1">
                  {config.emoji}
                </div>
                <div className="font-semibold text-xs">
                  {category.name}
                </div>

                {/* Selection Indicator */}
                {isSelected && (
                  <div className="absolute top-1 right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
