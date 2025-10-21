'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { getCategoryColor } from '@/lib/design-system';
import { startOfWeek } from 'date-fns';

type CategoryData = {
  id: string;
  name: string;
  emoji: string;
  hours: number;
  percentage: number;
  color: string;
};

export function CategoryBreakdown() {
  const activities = useActivitiesStore((state) => state.activities);
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]);

  useEffect(() => {
    // Get this week's activities
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const thisWeekActivities = activities.filter(
      (a) => new Date(a.startTime) >= weekStart
    );

    if (thisWeekActivities.length === 0) {
      setCategoryData([]);
      return;
    }

    // Group by category
    const categoryMap = new Map<string, number>();
    thisWeekActivities.forEach((activity) => {
      const current = categoryMap.get(activity.categoryId) || 0;
      categoryMap.set(activity.categoryId, current + activity.duration);
    });

    // Calculate total
    const totalMinutes = Array.from(categoryMap.values()).reduce((sum, m) => sum + m, 0);

    // Convert to array
    const data: CategoryData[] = Array.from(categoryMap.entries())
      .map(([id, minutes]) => {
        const category = getCategoryColor(id);
        return {
          id,
          name: id.charAt(0).toUpperCase() + id.slice(1),
          emoji: category.emoji,
          hours: parseFloat((minutes / 60).toFixed(1)),
          percentage: parseFloat(((minutes / totalMinutes) * 100).toFixed(1)),
          color: category.main,
        };
      })
      .sort((a, b) => b.hours - a.hours);

    setCategoryData(data);
  }, [activities]);

  if (categoryData.length === 0) {
    return (
      <Card className="overflow-hidden border-2">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Category Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <div className="text-4xl mb-2">📊</div>
            <p className="text-sm">Start tracking to see category breakdown</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border-2">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Category Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        {/* Simple Donut Chart using CSS */}
        <div className="flex justify-center mb-6">
          <div className="relative w-48 h-48">
            <svg viewBox="0 0 100 100" className="transform -rotate-90">
              {categoryData.reduce((acc, category, index) => {
                const prevPercentage = categoryData
                  .slice(0, index)
                  .reduce((sum, c) => sum + c.percentage, 0);

                const circumference = 2 * Math.PI * 30; // radius = 30
                const offset = (prevPercentage / 100) * circumference;
                const dashArray = `${(category.percentage / 100) * circumference} ${circumference}`;

                acc.push(
                  <motion.circle
                    key={category.id}
                    cx="50"
                    cy="50"
                    r="30"
                    fill="transparent"
                    stroke={category.color}
                    strokeWidth="20"
                    strokeDasharray={dashArray}
                    strokeDashoffset={-offset}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: -offset }}
                    transition={{ delay: index * 0.2, duration: 0.8, ease: 'easeOut' }}
                  />
                );
                return acc;
              }, [] as JSX.Element[])}
            </svg>

            {/* Center Text */}
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <div className="text-2xl font-bold">
                {categoryData.reduce((sum, c) => sum + c.hours, 0).toFixed(1)}h
              </div>
              <div className="text-xs text-muted-foreground">Total</div>
            </div>
          </div>
        </div>

        {/* Category List */}
        <div className="space-y-3">
          {categoryData.map((category, index) => (
            <motion.div
              key={category.id}
              className="flex items-center gap-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
            >
              {/* Color Indicator */}
              <div
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: category.color }}
              />

              {/* Category Name */}
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <span className="text-lg">{category.emoji}</span>
                <span className="text-sm font-medium truncate">{category.name}</span>
              </div>

              {/* Hours & Percentage */}
              <div className="text-right shrink-0">
                <div className="text-sm font-semibold">{category.hours}h</div>
                <div className="text-xs text-muted-foreground">{category.percentage}%</div>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
