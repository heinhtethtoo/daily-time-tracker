'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ActivityHeatmap } from '@/components/features/history/ActivityHeatmap';
import { ActivityList } from '@/components/features/history/ActivityList';
import { ActivityFilters } from '@/components/features/history/ActivityFilters';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { History } from 'lucide-react';

export default function HistoryPage() {
  const activities = useActivitiesStore((state) => state.activities);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  // Filter activities
  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      // Search filter (notes or category)
      const matchesSearch =
        searchQuery === '' ||
        activity.notes?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.categoryId.toLowerCase().includes(searchQuery.toLowerCase());

      // Category filter
      const matchesCategory =
        selectedCategories.length === 0 || selectedCategories.includes(activity.categoryId);

      return matchesSearch && matchesCategory;
    });
  }, [activities, searchQuery, selectedCategories]);

  const handleCategoryToggle = (categoryId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId) ? prev.filter((id) => id !== categoryId) : [...prev, categoryId]
    );
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategories([]);
  };

  return (
    <div className="min-h-screen p-6 space-y-6">
      {/* Header */}
      <motion.div
        className="space-y-2"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary/10 rounded-xl">
            <History className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">History</h1>
            <p className="text-muted-foreground">
              View and manage your activity tracking history
            </p>
          </div>
        </div>
      </motion.div>

      {/* Heatmap */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <ActivityHeatmap />
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <ActivityFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategories={selectedCategories}
          onCategoryToggle={handleCategoryToggle}
          onClearFilters={handleClearFilters}
        />
      </motion.div>

      {/* Activity List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <ActivityList activities={filteredActivities} />
      </motion.div>

      {/* Results Count */}
      {(searchQuery || selectedCategories.length > 0) && (
        <motion.div
          className="text-sm text-muted-foreground text-center pb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          Showing {filteredActivities.length} of {activities.length} activities
        </motion.div>
      )}
    </div>
  );
}
