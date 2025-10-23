'use client';

import React from 'react';
import { Star } from 'lucide-react';
import { Activity } from '@/types/tracker';
import { CATEGORIES } from '@/constants/categories';
import { formatTime, getCurrentDate } from '@/utils/time';

interface SummaryTabProps {
  activities: Activity[];
  getTotalTrackedTime: () => number;
}

export const SummaryTab: React.FC<SummaryTabProps> = ({ activities, getTotalTrackedTime }) => {
  const getCategorySummary = () => {
    const completedActivities = activities.filter(a => !a.inProgress);
    const summary: Record<string, { totalSeconds: number; count: number; color: string; name: string }> = {};

    completedActivities.forEach(activity => {
      if (!summary[activity.category]) {
        summary[activity.category] = {
          totalSeconds: 0,
          count: 0,
          color: activity.color,
          name: CATEGORIES.find(cat => cat.id === activity.category)?.name || activity.category
        };
      }

      summary[activity.category].totalSeconds += activity.durationInSeconds || 0;
      summary[activity.category].count += 1;
    });

    const totalTime = completedActivities.reduce((sum, activity) =>
      sum + (activity.durationInSeconds || 0), 0
    );

    return Object.entries(summary).map(([category, data]) => ({
      category,
      ...data,
      percentage: totalTime > 0 ? (data.totalSeconds / totalTime * 100).toFixed(1) : "0.0"
    }));
  };

  const completedActivities = activities.filter(a => !a.inProgress);
  const averageRating = completedActivities.filter(a => a.rating).length > 0
    ? (completedActivities.filter(a => a.rating).reduce((sum, act) => sum + (act.rating || 0), 0) /
       completedActivities.filter(a => a.rating).length).toFixed(1)
    : "N/A";

  return (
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
          <div className="text-2xl font-bold">{completedActivities.length}</div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="text-sm text-gray-500 mb-1">Average Rating</div>
          <div className="text-2xl font-bold flex items-center">
            {averageRating}
            {averageRating !== "N/A" && (
              <Star size={20} className="ml-1 text-yellow-500" fill="currentColor" />
            )}
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <h3 className="text-xl font-semibold mb-4">Category Breakdown</h3>

      {completedActivities.length === 0 ? (
        <div className="text-gray-500 mb-8">
          No activities tracked yet.
        </div>
      ) : (
        <div className="mb-8">
          {/* Progress Bar */}
          <div className="h-6 rounded-full overflow-hidden bg-gray-200 mb-4 flex">
            {getCategorySummary().map(category => (
              <div
                key={category.category}
                className="h-full"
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

      {completedActivities.length === 0 ? (
        <div className="text-gray-500">
          No activities tracked yet.
        </div>
      ) : (
        <div className="space-y-3">
          {[...completedActivities]
            .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
            .map((activity, index) => (
              <div key={activity.id} className="flex">
                {/* Time column */}
                <div className="w-24 text-sm text-gray-500 font-medium">
                  {new Date(activity.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>

                {/* Activity line */}
                <div className="relative pl-6">
                  {/* Vertical line */}
                  {index < completedActivities.length - 1 && (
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
                      {activity.name}
                      <span className="text-gray-500">
                        ({CATEGORIES.find(cat => cat.id === activity.category)?.name})
                      </span>
                      <span className="text-sm font-normal text-gray-500 ml-2">
                        ({formatTime(activity.durationInSeconds || 0)})
                      </span>
                      {activity.isPomodoroEnabled && activity.pomodorosCompleted && activity.pomodorosCompleted > 0 && (
                        <span className="ml-2 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                          {activity.pomodorosCompleted} 🍅
                        </span>
                      )}
                    </div>

                    {activity.description && (
                      <div className="text-sm mt-1">{activity.description}</div>
                    )}

                    {activity.accomplishments && (
                      <div className="text-sm text-gray-600 mt-1">
                        ✓ {activity.accomplishments}
                      </div>
                    )}

                    {activity.rating && (
                      <div className="flex items-center mt-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={14}
                            className={`${
                              star <= activity.rating!
                                ? 'text-yellow-500'
                                : 'text-gray-300'
                            }`}
                            fill={star <= activity.rating! ? 'currentColor' : 'none'}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          }
        </div>
      )}
    </div>
  );
};