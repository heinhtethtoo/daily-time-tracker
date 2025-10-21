'use client';

import React, { useState } from 'react';
import { Star, ChevronDown, ChevronUp, Clock, Calendar } from 'lucide-react';
import { Activity } from '@/types/tracker';
import { formatTime, formatTimeRange } from '@/utils/time';
import { CATEGORIES } from '@/constants/categories';
import { getCategoryColor } from '@/lib/design-system';

interface ActivityItemProps {
  activity: Activity;
  categoryName: string;
}

export const ActivityItemEnhanced: React.FC<ActivityItemProps> = ({ activity, categoryName }) => {
  const [expanded, setExpanded] = useState(false);
  const categoryColors = getCategoryColor(activity.category);

  return (
    <div
      className={`
        group relative overflow-hidden rounded-xl transition-all duration-300
        ${expanded ? 'shadow-xl' : 'shadow-md hover:shadow-lg'}
        bg-white dark:bg-gray-800 border-l-4 hover:translate-y-[-2px]
        animate-slide-up
      `}
      style={{
        borderLeftColor: categoryColors.main,
      }}
    >
      {/* Gradient Background Overlay - Behind content */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none -z-10"
        style={{
          background: `linear-gradient(135deg, ${categoryColors.light}30, ${categoryColors.lighter}15)`,
        }}
      />

      {/* Main Content */}
      <div
        className="relative px-5 py-4 cursor-pointer flex justify-between items-center"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-4 flex-1">
          {/* Category Color Indicator */}
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-110"
            style={{
              backgroundColor: categoryColors.main,
              boxShadow: `0 4px 12px ${categoryColors.glow}`,
            }}
          >
            <div className="w-4 h-4 rounded-full bg-white/90"></div>
          </div>

          {/* Activity Info */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <div className="text-xs font-medium text-gray-500 dark:text-gray-400 flex items-center gap-1">
                <Clock size={12} />
                {formatTimeRange(activity.startTime, activity.endTime)}
              </div>
              {activity.isPomodoroEnabled && activity.pomodorosCompleted && activity.pomodorosCompleted > 0 && (
                <span className="text-xs font-semibold bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-2 py-0.5 rounded-full flex items-center gap-1">
                  🍅 {activity.pomodorosCompleted}
                </span>
              )}
            </div>

            <div className="font-semibold text-gray-900 dark:text-white text-base">
              {activity.name || categoryName}
            </div>

            <div
              className="text-xs font-medium mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: categoryColors.light,
                color: categoryColors.accent,
              }}
            >
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: categoryColors.main }}></div>
              {categoryName}
            </div>
          </div>
        </div>

        {/* Right Side Info */}
        <div className="flex items-center gap-4">
          {activity.inProgress ? (
            <div className="flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1.5 rounded-full">
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
              <span>Live</span>
            </div>
          ) : (
            <>
              <div className="text-right">
                <div className="text-lg font-bold text-gray-900 dark:text-white font-mono">
                  {activity.durationInSeconds ? formatTime(activity.durationInSeconds) : '00:00:00'}
                </div>
                {activity.rating && (
                  <div className="flex items-center gap-0.5 mt-1 justify-end">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={14}
                        className={`${star <= activity.rating! ? 'text-yellow-500' : 'text-gray-300 dark:text-gray-600'}`}
                        fill={star <= activity.rating! ? 'currentColor' : 'none'}
                      />
                    ))}
                  </div>
                )}
              </div>

              <button className="text-gray-400 dark:text-gray-500 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && !activity.inProgress && (
        <div
          className="px-5 py-4 border-t border-gray-100 dark:border-gray-700 animate-fade-in"
          style={{
            backgroundColor: `${categoryColors.light}15`,
          }}
        >
          <div className="grid gap-4">
            {/* Time Details */}
            <div className="flex items-start gap-3 p-3 bg-white/50 dark:bg-gray-900/30 rounded-lg">
              <Calendar size={16} className="text-gray-500 dark:text-gray-400 mt-0.5" />
              <div className="flex-1">
                <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Session Details</div>
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  <div className="flex justify-between items-center">
                    <span>Started:</span>
                    <span className="font-semibold">{new Date(activity.startTime).toLocaleTimeString()}</span>
                  </div>
                  {activity.endTime && (
                    <div className="flex justify-between items-center mt-1">
                      <span>Ended:</span>
                      <span className="font-semibold">{new Date(activity.endTime).toLocaleTimeString()}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            {activity.description && (
              <div className="p-3 bg-white/50 dark:bg-gray-900/30 rounded-lg">
                <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">What you worked on:</div>
                <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{activity.description}</div>
              </div>
            )}

            {/* Accomplishments */}
            {activity.accomplishments && (
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-900/30">
                <div className="text-xs font-semibold text-green-700 dark:text-green-400 mb-2 flex items-center gap-1">
                  <span>✓</span> Accomplished:
                </div>
                <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{activity.accomplishments}</div>
              </div>
            )}

            {/* Productivity Rating */}
            {activity.rating && (
              <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-100 dark:border-yellow-900/30">
                <div className="text-xs font-semibold text-yellow-700 dark:text-yellow-400">Productivity Rating:</div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={18}
                      className={`${
                        star <= activity.rating!
                          ? 'text-yellow-500'
                          : 'text-gray-300 dark:text-gray-600'
                      }`}
                      fill={star <= activity.rating! ? 'currentColor' : 'none'}
                    />
                  ))}
                  <span className="ml-2 text-sm font-bold text-yellow-700 dark:text-yellow-400">
                    {activity.rating}/5
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
