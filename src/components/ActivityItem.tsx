'use client';

import React, { useState } from 'react';
import { Star, ChevronDown, ChevronUp } from 'lucide-react';
import { Activity } from '@/types/tracker';
import { formatTime, formatTimeRange } from '@/utils/time';
import { CATEGORIES } from '@/constants/categories';

interface ActivityItemProps {
  activity: Activity;
  categoryName: string;
}

export const ActivityItem: React.FC<ActivityItemProps> = ({ activity, categoryName }) => {
  const [expanded, setExpanded] = useState(false);

  const getCategory = () => {
    return CATEGORIES.find(cat => cat.id === activity.category) || {
      color: activity.color,
      bgColor: '#F9FAFB',
      iconColor: activity.color
    };
  };

  const category = getCategory();

  return (
    <div
      className="border-l-4 rounded-md shadow-sm bg-white overflow-hidden transition-all hover:shadow-md"
      style={{ borderLeftColor: category.color }}
    >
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
              {activity.isPomodoroEnabled && activity.pomodorosCompleted && activity.pomodorosCompleted > 0 && (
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
              {activity.durationInSeconds ? formatTime(activity.durationInSeconds) : '00:00:00'}
            </div>
          )}

          {!activity.inProgress && activity.rating && (
            <div className="flex items-center mr-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={12}
                  className={`${star <= activity.rating! ? 'text-yellow-500' : 'text-gray-200'}`}
                  fill={star <= activity.rating! ? 'currentColor' : 'none'}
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
        <div
          className="px-4 py-3 border-t border-gray-100"
          style={{ backgroundColor: category.bgColor + '50' }}
        >
          <div className="flex items-center text-xs mb-2">
            <div
              className="w-2 h-2 rounded-full mr-1.5"
              style={{ backgroundColor: category.color }}
            ></div>
            <span style={{ color: category.iconColor }}>{categoryName}</span>
          </div>

          {activity.description && (
            <div className="mb-3">
              <div className="text-xs font-medium text-gray-500 mb-1">Worked on:</div>
              <div className="text-gray-700">{activity.description}</div>
            </div>
          )}

          {activity.accomplishments && (
            <div>
              <div className="text-xs font-medium text-gray-500 mb-1">Accomplished:</div>
              <div className="text-gray-700">{activity.accomplishments}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};