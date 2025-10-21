'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { getCategoryColor } from '@/lib/design-system';
import { format } from 'date-fns';
import { Trash2, Edit, Clock } from 'lucide-react';
import type { Activity } from '@/lib/stores/activities-store';

type ActivityListProps = {
  activities: Activity[];
  onEdit?: (activity: Activity) => void;
};

export function ActivityList({ activities, onEdit }: ActivityListProps) {
  const removeActivity = useActivitiesStore((state) => state.removeActivity);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = (id: number) => {
    if (!confirm('Delete this activity? This cannot be undone.')) return;

    setDeletingId(id);
    setTimeout(() => {
      removeActivity(id);
      setDeletingId(null);
    }, 300);
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
    if (hours > 0) return `${hours}h`;
    return `${mins}m`;
  };

  if (activities.length === 0) {
    return (
      <Card className="overflow-hidden border-2">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Activity History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            <div className="text-5xl mb-3">📝</div>
            <p className="text-sm">No activities found</p>
            <p className="text-xs mt-1">Start tracking to see your history</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Group by date
  const groupedActivities: Record<string, Activity[]> = {};
  activities.forEach((activity) => {
    const dateKey = format(new Date(activity.startTime), 'yyyy-MM-dd');
    if (!groupedActivities[dateKey]) {
      groupedActivities[dateKey] = [];
    }
    groupedActivities[dateKey].push(activity);
  });

  const sortedDates = Object.keys(groupedActivities).sort((a, b) => b.localeCompare(a));

  return (
    <Card className="overflow-hidden border-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Activity History</CardTitle>
          <Badge variant="secondary">{activities.length} activities</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {sortedDates.map((dateKey) => {
          const dayActivities = groupedActivities[dateKey];
          const totalMinutes = dayActivities.reduce((sum, a) => sum + a.duration, 0);
          const date = new Date(dateKey);

          return (
            <div key={dateKey} className="space-y-3">
              {/* Date Header */}
              <div className="flex items-center justify-between pb-2 border-b">
                <div>
                  <h4 className="font-semibold">{format(date, 'EEEE, MMM dd')}</h4>
                  <p className="text-xs text-muted-foreground">
                    {dayActivities.length} {dayActivities.length === 1 ? 'activity' : 'activities'}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold">{formatDuration(totalMinutes)}</div>
                  <div className="text-xs text-muted-foreground">total</div>
                </div>
              </div>

              {/* Activities */}
              <AnimatePresence mode="popLayout">
                {dayActivities.map((activity) => {
                  const category = getCategoryColor(activity.category);
                  const isDeleting = deletingId === activity.id;

                  return (
                    <motion.div
                      key={activity.id}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: isDeleting ? 0 : 1, x: isDeleting ? -50 : 0 }}
                      exit={{ opacity: 0, x: -50, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="flex items-start gap-3 p-3 bg-muted/30 hover:bg-muted/50 rounded-lg transition-colors group"
                    >
                      {/* Category Icon */}
                      <div
                        className="p-2 rounded-lg shrink-0"
                        style={{ backgroundColor: `${category.main}20` }}
                      >
                        <span className="text-xl">{category.emoji}</span>
                      </div>

                      {/* Activity Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h5 className="font-medium capitalize truncate">{activity.category}</h5>
                            {activity.description && (
                              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                                {activity.description}
                              </p>
                            )}
                            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {format(new Date(activity.startTime), 'HH:mm')}
                              </div>
                              <div>•</div>
                              <div>{formatDuration(activity.duration)}</div>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            {onEdit && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() => onEdit(activity)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => handleDelete(activity.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
