import { Activity } from '@/types/tracker';
import { format } from 'date-fns';

/**
 * Export activities as JSON
 */
export function exportAsJSON(activities: Activity[]): void {
  const dataStr = JSON.stringify(activities, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `daily-tracker-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export activities as CSV
 */
export function exportAsCSV(activities: Activity[]): void {
  // CSV headers
  const headers = [
    'Date',
    'Start Time',
    'End Time',
    'Category',
    'Duration (minutes)',
    'Notes',
    'Pomodoro Sessions',
  ];

  // Convert activities to CSV rows
  const rows = activities.map((activity) => {
    const duration = activity.durationInSeconds
      ? Math.round(activity.durationInSeconds / 60)
      : activity.duration || 0;

    return [
      format(new Date(activity.startTime), 'yyyy-MM-dd'),
      format(new Date(activity.startTime), 'HH:mm:ss'),
      activity.endTime ? format(new Date(activity.endTime), 'HH:mm:ss') : '',
      activity.category,
      duration.toString(),
      activity.description ? `"${activity.description.replace(/"/g, '""')}"` : '',
      activity.pomodorosCompleted?.toString() || '0',
    ];
  });

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.join(',')),
  ].join('\n');

  // Create and download file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `daily-tracker-export-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Get export statistics
 */
export function getExportStats(activities: Activity[]) {
  const totalActivities = activities.length;
  const totalMinutes = activities.reduce((sum, a) => {
    const duration = a.durationInSeconds
      ? Math.round(a.durationInSeconds / 60)
      : a.duration || 0;
    return sum + duration;
  }, 0);

  const categories = new Set(activities.map((a) => a.category));
  const dateRange = activities.length > 0
    ? {
        start: format(
          new Date(Math.min(...activities.map((a) => new Date(a.startTime).getTime()))),
          'MMM dd, yyyy'
        ),
        end: format(
          new Date(Math.max(...activities.map((a) => new Date(a.startTime).getTime()))),
          'MMM dd, yyyy'
        ),
      }
    : null;

  return {
    totalActivities,
    totalHours: (totalMinutes / 60).toFixed(1),
    totalMinutes,
    categoriesCount: categories.size,
    dateRange,
  };
}
