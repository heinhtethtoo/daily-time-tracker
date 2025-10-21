'use client';

import { useMemo, memo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { startOfWeek, addDays, format, isSameDay } from 'date-fns';
import { designSystem } from '@/lib/design-system';

export const WeeklyChart = memo(function WeeklyChart() {
  const activities = useActivitiesStore((state) => state.activities);

  // Memoize week data calculation
  const weekData = useMemo(() => {
    const today = new Date();
    const startDate = startOfWeek(today, { weekStartsOn: 1 }); // Monday

    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(startDate, i);
      const dayActivities = activities.filter((a) => isSameDay(new Date(a.startTime), date));
      const totalMinutes = dayActivities.reduce((sum, a) => sum + a.duration, 0);
      const hours = totalMinutes / 60;

      return {
        day: format(date, 'EEE'), // Mon, Tue, Wed...
        hours: parseFloat(hours.toFixed(1)),
        date,
      };
    });
  }, [activities]);

  const maxHours = useMemo(() => Math.max(...weekData.map((d) => d.hours), 1), [weekData]);

  return (
    <Card className="overflow-hidden border-2">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">This Week</CardTitle>
      </CardHeader>
      <CardContent>
        {/* Bar Chart */}
        <div className="flex items-end justify-between gap-2 h-48">
          {weekData.map((data, index) => {
            const heightPercent = (data.hours / maxHours) * 100;
            const isToday = isSameDay(data.date, new Date());

            return (
              <motion.div
                key={data.day}
                className="flex-1 flex flex-col items-center gap-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3, ease: 'easeOut' }}
                style={{ willChange: 'transform, opacity' }}
              >
                {/* Hours Label */}
                <div className="text-xs font-semibold text-muted-foreground min-h-[16px]">
                  {data.hours > 0 ? `${data.hours}h` : ''}
                </div>

                {/* Bar */}
                <motion.div
                  className="w-full rounded-lg relative"
                  style={{
                    height: `${Math.max(heightPercent, 5)}%`,
                    background: isToday
                      ? `linear-gradient(180deg, ${designSystem.colors.primary[400]}, ${designSystem.colors.primary[600]})`
                      : designSystem.colors.gray[300],
                    willChange: 'transform',
                  }}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ delay: 0.2 + index * 0.05, duration: 0.4, ease: 'easeOut' }}
                >
                  {/* Glow effect for today */}
                  {isToday && (
                    <motion.div
                      className="absolute inset-0 rounded-lg"
                      style={{
                        boxShadow: `0 0 20px ${designSystem.colors.primary[400]}`,
                      }}
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}
                </motion.div>

                {/* Day Label */}
                <div
                  className={`text-xs font-medium ${
                    isToday ? 'text-primary font-bold' : 'text-muted-foreground'
                  }`}
                >
                  {data.day}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="mt-6 pt-4 border-t flex justify-between text-sm">
          <div>
            <span className="text-muted-foreground">Total: </span>
            <span className="font-semibold">
              {weekData.reduce((sum, d) => sum + d.hours, 0).toFixed(1)}h
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">Average: </span>
            <span className="font-semibold">
              {(weekData.reduce((sum, d) => sum + d.hours, 0) / 7).toFixed(1)}h/day
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});
