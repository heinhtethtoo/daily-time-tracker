'use client';

import React from 'react';
import { Calendar, Clock, FileText, Trash2, ChevronRight, ChevronLeft, Star } from 'lucide-react';
import { Activity, ArchivedActivities } from '@/types/tracker';
import { CATEGORIES } from '@/constants/categories';
import { formatTime, formatDate, getDayOfWeek } from '@/utils/time';
import { ActivityItem } from './ActivityItem';

interface WeeklyTabProps {
  archivedActivities: ArchivedActivities;
  selectedDay: string | null;
  onSelectDay: (day: string | null) => void;
  onDeleteDay: (day: string) => void;
}

export const WeeklyTab: React.FC<WeeklyTabProps> = ({
  archivedActivities,
  selectedDay,
  onSelectDay,
  onDeleteDay
}) => {
  const getArchivedDays = () => {
    return Object.keys(archivedActivities).sort((a, b) =>
      new Date(b).getTime() - new Date(a).getTime()
    );
  };

  const getTotalTrackedTimeForDay = (dayActivities: Activity[]) => {
    return dayActivities
      .filter(a => !a.inProgress)
      .reduce((total, activity) => total + (activity.durationInSeconds || 0), 0);
  };

  const getCategorySummaryForDay = (dayActivities: Activity[]) => {
    const completedActivities = dayActivities.filter(a => !a.inProgress);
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

  return (
    <div className="space-y-6">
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
            {!selectedDay ? (
              <div className="space-y-4">
                <p className="text-gray-600 mb-4">
                  Select a day to view archived activities:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getArchivedDays().map(day => {
                    const dayActivities = archivedActivities[day];
                    const totalTime = getTotalTrackedTimeForDay(dayActivities);
                    const activitiesCount = dayActivities.filter(a => !a.inProgress).length;

                    return (
                      <div
                        key={day}
                        className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 hover:border-blue-300 transition-colors cursor-pointer"
                        onClick={() => onSelectDay(day)}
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
                                  onDeleteDay(day);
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
                                onSelectDay(day);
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
                    onClick={() => onSelectDay(null)}
                    className="text-blue-500 hover:text-blue-700 flex items-center"
                  >
                    <ChevronLeft size={20} className="mr-1" />
                    Back to all days
                  </button>
                  <h3 className="text-xl font-semibold">
                    {formatDate(selectedDay)} ({getDayOfWeek(selectedDay)})
                  </h3>
                  <button
                    onClick={() => {
                      if (window.confirm(`Are you sure you want to permanently DELETE all data for ${formatDate(selectedDay)}?`)) {
                        onDeleteDay(selectedDay);
                      }
                    }}
                    className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded-lg flex items-center"
                    title="Permanently delete this day's data"
                  >
                    <Trash2 size={12} className="mr-1" />
                    Delete Day
                  </button>
                </div>

                {/* Day Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="text-sm text-gray-500 mb-1">Total Time Tracked</div>
                    <div className="text-2xl font-bold">
                      {formatTime(getTotalTrackedTimeForDay(archivedActivities[selectedDay]))}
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
                      {archivedActivities[selectedDay].filter(a => !a.inProgress && a.rating).length > 0
                        ? (archivedActivities[selectedDay].filter(a => !a.inProgress && a.rating).reduce((sum, act) => sum + (act.rating || 0), 0) /
                           archivedActivities[selectedDay].filter(a => !a.inProgress && a.rating).length).toFixed(1)
                        : "N/A"}
                      {archivedActivities[selectedDay].filter(a => !a.inProgress && a.rating).length > 0 && (
                        <Star size={20} className="ml-1 text-yellow-500" fill="currentColor" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Category Breakdown */}
                <h3 className="text-xl font-semibold mb-4">Category Breakdown</h3>

                <div className="mb-8">
                  {/* Progress Bar */}
                  <div className="h-6 rounded-full overflow-hidden bg-gray-200 mb-4 flex">
                    {getCategorySummaryForDay(archivedActivities[selectedDay]).map(category => (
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
                    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
                    .map(activity => (
                      <ActivityItem
                        key={activity.id}
                        activity={activity}
                        categoryName={CATEGORIES.find(cat => cat.id === activity.category)?.name || activity.category}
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
  );
};