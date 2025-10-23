'use client';

import React, { useState } from 'react';
import { Clock, Star, Repeat, Trash2, Play } from 'lucide-react';
import { Activity } from '@/types/tracker';
import { formatTime } from '@/utils/time';
import { designSystem } from '@/lib/design-system';

interface ActivityCardPlayfulProps {
  activity: Activity;
  categoryName: string;
  onQuickRestart?: (activity: Activity) => void;
  onDelete?: (activityId: number) => void;
}

export const ActivityCardPlayful: React.FC<ActivityCardPlayfulProps> = ({
  activity,
  categoryName,
  onQuickRestart,
  onDelete,
}) => {
  const [isHovering, setIsHovering] = useState(false);
  const [showActions, setShowActions] = useState(false);

  const categoryConfig = designSystem.colors.categories[activity.category as keyof typeof designSystem.colors.categories];
  const emoji = categoryConfig?.emoji || '⭐';

  // Get rating stars
  const renderStars = () => {
    if (!activity.rating) return null;
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={14}
            className={`transition-all duration-200 ${
              star <= activity.rating!
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div
      className="group relative"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => {
        setIsHovering(false);
        setShowActions(false);
      }}
    >
      <div
        className={`
          relative overflow-hidden rounded-2xl p-4
          transition-all duration-300 transform
          ${isHovering ? 'scale-102 shadow-2xl' : 'shadow-md'}
          ${activity.inProgress ? 'animate-pulse' : ''}
        `}
        style={{
          background: activity.inProgress
            ? categoryConfig?.gradient
            : `linear-gradient(135deg, ${categoryConfig?.light} 0%, white 100%)`,
          border: `2px solid ${categoryConfig?.main || '#6366F1'}`,
        }}
      >
        {/* Animated background shine on hover */}
        {isHovering && !activity.inProgress && (
          <div
            className="absolute inset-0 opacity-30"
            style={{
              background: categoryConfig?.gradient,
              animation: 'fadeIn 0.3s ease-out',
            }}
          ></div>
        )}

        {/* Content */}
        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3 flex-1">
              {/* Category Emoji Badge */}
              <div
                className={`
                  w-12 h-12 rounded-xl flex items-center justify-center text-2xl
                  transform transition-all duration-300
                  ${isHovering ? 'scale-110 rotate-6' : 'scale-100'}
                `}
                style={{
                  background: categoryConfig?.gradient,
                  boxShadow: isHovering ? `0 8px 20px ${categoryConfig?.glow}` : '0 2px 8px rgba(0,0,0,0.1)',
                }}
              >
                {emoji}
              </div>

              {/* Activity Info */}
              <div className="flex-1 min-w-0">
                <h3
                  className={`
                    font-bold text-lg truncate transition-colors duration-200
                    ${activity.inProgress ? 'text-white' : 'text-gray-800'}
                  `}
                >
                  {activity.name}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className={`
                      text-xs font-semibold px-2 py-0.5 rounded-full
                      ${activity.inProgress
                        ? 'bg-white/30 text-white'
                        : 'text-gray-600'
                      }
                    `}
                    style={{
                      backgroundColor: !activity.inProgress ? categoryConfig?.lighter : undefined,
                      color: !activity.inProgress ? categoryConfig?.accent : undefined,
                    }}
                  >
                    {categoryName}
                  </span>
                  {activity.inProgress && (
                    <span className="flex items-center gap-1 text-xs text-white/90 font-medium animate-pulse">
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                      Live
                    </span>
                  )}
                </div>
              </div>

              {/* Quick Actions Button */}
              {!activity.inProgress && isHovering && (
                <button
                  onClick={() => setShowActions(!showActions)}
                  className="p-2 rounded-lg bg-white/80 hover:bg-white transition-all duration-200 shadow-lg animate-scale-in"
                >
                  <svg
                    className="w-5 h-5 text-gray-700"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Stats Row */}
          <div className="flex items-center gap-4 mb-3">
            {/* Duration */}
            <div className="flex items-center gap-1.5">
              <Clock
                size={16}
                className={activity.inProgress ? 'text-white/90' : 'text-gray-600'}
              />
              <span
                className={`
                  font-mono font-bold text-sm
                  ${activity.inProgress ? 'text-white' : 'text-gray-800'}
                `}
              >
                {formatTime(activity.durationInSeconds || 0)}
              </span>
            </div>

            {/* Pomodoros */}
            {activity.pomodorosCompleted && activity.pomodorosCompleted > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-lg">🍅</span>
                <span
                  className={`
                    text-sm font-bold
                    ${activity.inProgress ? 'text-white' : 'text-gray-700'}
                  `}
                >
                  ×{activity.pomodorosCompleted}
                </span>
              </div>
            )}

            {/* Rating */}
            {!activity.inProgress && activity.rating && (
              <div className="ml-auto">
                {renderStars()}
              </div>
            )}
          </div>

          {/* Description */}
          {activity.description && !activity.inProgress && (
            <p className="text-sm text-gray-600 line-clamp-2 mb-2">
              {activity.description}
            </p>
          )}

          {/* Accomplishments */}
          {activity.accomplishments && !activity.inProgress && (
            <div
              className="mt-2 p-2 rounded-lg text-xs italic"
              style={{
                backgroundColor: categoryConfig?.lighter,
                color: categoryConfig?.accent,
              }}
            >
              ✨ {activity.accomplishments}
            </div>
          )}

          {/* Time */}
          <div
            className={`
              mt-3 text-xs font-medium
              ${activity.inProgress ? 'text-white/70' : 'text-gray-500'}
            `}
          >
            {new Date(activity.startTime).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
            {activity.endTime && (
              <> - {new Date(activity.endTime).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}</>
            )}
          </div>
        </div>

        {/* Quick Actions Menu */}
        {showActions && onQuickRestart && (
          <div className="absolute top-16 right-4 bg-white rounded-xl shadow-2xl p-2 z-20 animate-scale-in border-2 border-gray-100">
            <button
              onClick={() => {
                onQuickRestart(activity);
                setShowActions(false);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-indigo-50 text-indigo-600 font-medium text-sm transition-colors w-full"
            >
              <Play size={16} />
              Quick Restart
            </button>
            <button
              onClick={() => {
                onQuickRestart(activity);
                setShowActions(false);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-green-50 text-green-600 font-medium text-sm transition-colors w-full"
            >
              <Repeat size={16} />
              Use as Template
            </button>
            {onDelete && (
              <button
                onClick={() => {
                  if (confirm('Delete this activity?')) {
                    onDelete(activity.id);
                  }
                  setShowActions(false);
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-red-50 text-red-600 font-medium text-sm transition-colors w-full"
              >
                <Trash2 size={16} />
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
