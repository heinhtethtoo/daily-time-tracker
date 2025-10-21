'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { startOfMonth, endOfMonth, eachDayOfInterval, format, isSameDay, subMonths } from 'date-fns';
import { designSystem } from '@/lib/design-system';

type DayData = {
  date: Date;
  hours: number;
  count: number;
};

export function ActivityHeatmap() {
  const activities = useActivitiesStore((state) => state.activities);
  const [heatmapData, setHeatmapData] = useState<DayData[]>([]);
  const [hoveredDay, setHoveredDay] = useState<DayData | null>(null);

  useEffect(() => {
    // Last 3 months
    const today = new Date();
    const startDate = startOfMonth(subMonths(today, 2));
    const endDate = endOfMonth(today);

    const allDays = eachDayOfInterval({ start: startDate, end: endDate });

    const data = allDays.map((date) => {
      const dayActivities = activities.filter((a) => isSameDay(new Date(a.startTime), date));
      const totalMinutes = dayActivities.reduce((sum, a) => sum + a.duration, 0);
      const hours = totalMinutes / 60;

      return {
        date,
        hours: parseFloat(hours.toFixed(1)),
        count: dayActivities.length,
      };
    });

    setHeatmapData(data);
  }, [activities]);

  const getColor = (hours: number) => {
    if (hours === 0) return designSystem.colors.gray[100];
    if (hours < 1) return designSystem.colors.primary[100];
    if (hours < 3) return designSystem.colors.primary[300];
    if (hours < 5) return designSystem.colors.primary[500];
    return designSystem.colors.primary[700];
  };

  const maxHours = Math.max(...heatmapData.map((d) => d.hours), 1);

  // Group by weeks (7 days per row)
  const weeks: DayData[][] = [];
  for (let i = 0; i < heatmapData.length; i += 7) {
    weeks.push(heatmapData.slice(i, i + 7));
  }

  return (
    <Card className="overflow-hidden border-2">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Activity Heatmap</CardTitle>
        <p className="text-xs text-muted-foreground">Last 3 months of tracking</p>
      </CardHeader>
      <CardContent>
        {/* Heatmap Grid */}
        <div className="space-y-1">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="flex gap-1">
              {week.map((day, dayIndex) => {
                const isToday = isSameDay(day.date, new Date());

                return (
                  <motion.div
                    key={dayIndex}
                    className="relative w-4 h-4 rounded-sm cursor-pointer transition-transform"
                    style={{
                      backgroundColor: getColor(day.hours),
                      border: isToday ? `2px solid ${designSystem.colors.primary[600]}` : 'none',
                    }}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: (weekIndex * 7 + dayIndex) * 0.005 }}
                    whileHover={{ scale: 1.3, zIndex: 10 }}
                    onMouseEnter={() => setHoveredDay(day)}
                    onMouseLeave={() => setHoveredDay(null)}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* Tooltip */}
        {hoveredDay && (
          <motion.div
            className="mt-4 p-3 bg-muted rounded-lg text-sm"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="font-semibold">{format(hoveredDay.date, 'MMM dd, yyyy')}</div>
            <div className="text-muted-foreground">
              {hoveredDay.hours > 0
                ? `${hoveredDay.hours}h tracked (${hoveredDay.count} ${
                    hoveredDay.count === 1 ? 'activity' : 'activities'
                  })`
                : 'No activity'}
            </div>
          </motion.div>
        )}

        {/* Legend */}
        <div className="mt-6 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Less</span>
          <div className="flex gap-1">
            {[0, 0.5, 2, 4, 6].map((hours) => (
              <div
                key={hours}
                className="w-4 h-4 rounded-sm"
                style={{ backgroundColor: getColor(hours) }}
              />
            ))}
          </div>
          <span className="text-muted-foreground">More</span>
        </div>

        {/* Summary */}
        <div className="mt-4 pt-4 border-t grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-bold">
              {heatmapData.reduce((sum, d) => sum + d.hours, 0).toFixed(1)}h
            </div>
            <div className="text-xs text-muted-foreground">Total</div>
          </div>
          <div>
            <div className="text-lg font-bold">
              {heatmapData.filter((d) => d.hours > 0).length}
            </div>
            <div className="text-xs text-muted-foreground">Active Days</div>
          </div>
          <div>
            <div className="text-lg font-bold">{maxHours.toFixed(1)}h</div>
            <div className="text-xs text-muted-foreground">Best Day</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
