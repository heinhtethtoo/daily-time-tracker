'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  Filter,
  Search,
  ChevronDown,
  ChevronUp,
  Trash2,
  Edit,
  Star
} from 'lucide-react';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { formatDuration, formatDate } from '@/utils/format';
import { designSystem } from '@/lib/design-system';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef } from 'react';

const categories = Object.keys(designSystem.colors.categories);

export function ActivitiesTab() {
  const { activities, deleteActivity, updateActivity } = useActivitiesStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'duration'>('date');

  const parentRef = useRef<HTMLDivElement>(null);

  // Filter and sort activities
  const filteredActivities = useMemo(() => {
    let filtered = [...activities];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(a =>
        a.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter(a => a.category === selectedCategory);
    }

    // Date filter
    if (selectedDate) {
      const dateStr = new Date(selectedDate).toDateString();
      filtered = filtered.filter(a =>
        new Date(a.startTime).toDateString() === dateStr
      );
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.startTime).getTime() - new Date(a.startTime).getTime();
      } else {
        return b.duration - a.duration;
      }
    });

    return filtered;
  }, [activities, searchTerm, selectedCategory, selectedDate, sortBy]);

  // Group activities by date
  const groupedActivities = useMemo(() => {
    const groups: Record<string, typeof activities> = {};

    filteredActivities.forEach(activity => {
      const date = new Date(activity.startTime).toDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(activity);
    });

    return Object.entries(groups).map(([date, activities]) => ({
      date,
      activities,
      totalDuration: activities.reduce((sum, a) => sum + a.duration, 0)
    }));
  }, [filteredActivities]);

  const virtualizer = useVirtualizer({
    count: groupedActivities.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 200,
    overscan: 5
  });

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this activity?')) {
      deleteActivity(id);
    }
  };

  const handleRatingChange = (id: string, rating: number) => {
    const activity = activities.find(a => a.id === id);
    if (activity) {
      updateActivity(id, { ...activity, rating });
    }
  };

  return (
    <div className="flex flex-col h-full max-w-7xl mx-auto p-4 md:p-6">
      {/* Header with Filters */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-6"
      >
        <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
          Activity History
        </h2>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search activities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 backdrop-blur-sm bg-white/70 dark:bg-gray-900/70"
            />
          </div>

          <div className="flex gap-2">
            <select
              className="px-4 py-2 rounded-lg border bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm text-sm"
              value={selectedCategory || ''}
              onChange={(e) => setSelectedCategory(e.target.value || null)}
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat} className="capitalize">
                  {cat}
                </option>
              ))}
            </select>

            <input
              type="date"
              className="px-4 py-2 rounded-lg border bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm text-sm"
              value={selectedDate || ''}
              onChange={(e) => setSelectedDate(e.target.value || null)}
            />

            <select
              className="px-4 py-2 rounded-lg border bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm text-sm"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'date' | 'duration')}
            >
              <option value="date">Sort by Date</option>
              <option value="duration">Sort by Duration</option>
            </select>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="flex gap-4 mt-4 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <span className="text-gray-600 dark:text-gray-400">
              {filteredActivities.length} activities
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <span className="text-gray-600 dark:text-gray-400">
              {formatDuration(filteredActivities.reduce((sum, a) => sum + a.duration, 0))} total
            </span>
          </div>
        </div>
      </motion.div>

      {/* Activities List with Virtual Scrolling */}
      <div
        ref={parentRef}
        className="flex-1 overflow-auto scrollbar-hide"
        style={{ contain: 'strict' }}
      >
        <div
          style={{
            height: virtualizer.getTotalSize(),
            width: '100%',
            position: 'relative'
          }}
        >
          <AnimatePresence>
            {virtualizer.getVirtualItems().map(virtualItem => {
              const group = groupedActivities[virtualItem.index];

              return (
                <div
                  key={virtualItem.index}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${virtualItem.start}px)`
                  }}
                >
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="mb-6"
                  >
                    {/* Date Header */}
                    <div className="flex items-center justify-between mb-3 sticky top-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm p-2 rounded-lg">
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {formatDate(new Date(group.date))}
                      </h3>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {formatDuration(group.totalDuration)}
                      </span>
                    </div>

                    {/* Activities for this date */}
                    <div className="space-y-2">
                      {group.activities.map(activity => (
                        <Card
                          key={activity.id}
                          className="p-4 hover:shadow-lg transition-all duration-300 backdrop-blur-sm bg-white/70 dark:bg-gray-900/70"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div
                                className="w-1 h-12 rounded-full"
                                style={{
                                  backgroundColor: designSystem.colors.categories[
                                    activity.category as keyof typeof designSystem.colors.categories
                                  ]?.main || '#6B7280'
                                }}
                              />
                              <div>
                                <p className="font-medium text-gray-900 dark:text-white capitalize">
                                  {activity.category}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                  {new Date(activity.startTime).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })} - {new Date(activity.endTime).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center space-x-3">
                              <span className="font-semibold text-gray-900 dark:text-white">
                                {formatDuration(activity.duration)}
                              </span>

                              <button
                                onClick={() => setExpandedId(
                                  expandedId === activity.id ? null : activity.id
                                )}
                                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
                              >
                                {expandedId === activity.id ? (
                                  <ChevronUp className="w-4 h-4" />
                                ) : (
                                  <ChevronDown className="w-4 h-4" />
                                )}
                              </button>

                              <button
                                onClick={() => handleDelete(activity.id)}
                                className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded text-red-600"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Expanded Details */}
                          <AnimatePresence>
                            {expandedId === activity.id && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700"
                              >
                                {/* Rating */}
                                <div className="flex items-center space-x-2 mb-3">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">
                                    Rating:
                                  </span>
                                  <div className="flex space-x-1">
                                    {[1, 2, 3, 4, 5].map(star => (
                                      <button
                                        key={star}
                                        onClick={() => handleRatingChange(activity.id, star)}
                                        className="text-lg hover:scale-110 transition-transform"
                                      >
                                        <Star
                                          className={cn(
                                            "w-5 h-5",
                                            star <= (activity.rating || 0)
                                              ? "fill-yellow-500 text-yellow-500"
                                              : "text-gray-300 dark:text-gray-600"
                                          )}
                                        />
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                {/* Notes */}
                                {activity.notes && (
                                  <div className="mb-3">
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                                      Notes:
                                    </p>
                                    <p className="text-sm text-gray-900 dark:text-white">
                                      {activity.notes}
                                    </p>
                                  </div>
                                )}

                                {/* Metadata */}
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  ID: {activity.id.slice(0, 8)}...
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </Card>
                      ))}
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Empty State */}
      {filteredActivities.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex-1 flex items-center justify-center"
        >
          <div className="text-center">
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No activities found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {searchTerm || selectedCategory || selectedDate
                ? 'Try adjusting your filters'
                : 'Start tracking your first activity!'}
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}