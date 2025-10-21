/**
 * Time Formatting Utilities
 *
 * Helpers for formatting time, dates, and durations
 */

/**
 * Format seconds into HH:MM:SS
 *
 * @param seconds - Total seconds
 * @returns Formatted time string (e.g., "02:35:42")
 */
export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format seconds into compact format (e.g., "2h 35m" or "45m")
 *
 * @param seconds - Total seconds
 * @returns Compact formatted string
 */
export function formatTimeCompact(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

/**
 * Format seconds into human-readable format with seconds
 *
 * @param seconds - Total seconds
 * @returns Human-readable string (e.g., "2 hours 35 minutes 12 seconds")
 */
export function formatTimeHumanReadable(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const parts: string[] = [];

  if (hours > 0) {
    parts.push(`${hours} ${hours === 1 ? 'hour' : 'hours'}`);
  }
  if (minutes > 0) {
    parts.push(`${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`);
  }
  if (secs > 0 || parts.length === 0) {
    parts.push(`${secs} ${secs === 1 ? 'second' : 'seconds'}`);
  }

  return parts.join(' ');
}

/**
 * Get time remaining in MM:SS format
 *
 * @param totalSeconds - Total duration
 * @param elapsedSeconds - Elapsed time
 * @returns Remaining time string (e.g., "05:30")
 */
export function getTimeRemaining(
  totalSeconds: number,
  elapsedSeconds: number
): string {
  const remaining = Math.max(0, totalSeconds - elapsedSeconds);
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  return `${minutes.toString().padStart(2, '0')}:${seconds
    .toString()
    .padStart(2, '0')}`;
}

/**
 * Calculate progress percentage
 *
 * @param elapsedSeconds - Elapsed time
 * @param totalSeconds - Total duration
 * @returns Percentage (0-100)
 */
export function calculateProgress(
  elapsedSeconds: number,
  totalSeconds: number
): number {
  if (totalSeconds === 0) return 0;
  const progress = (elapsedSeconds / totalSeconds) * 100;
  return Math.min(Math.max(progress, 0), 100);
}

/**
 * Format date to readable string
 *
 * @param date - Date object or ISO string
 * @returns Formatted date (e.g., "October 18, 2025")
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format date to short string
 *
 * @param date - Date object or ISO string
 * @returns Short formatted date (e.g., "Oct 18")
 */
export function formatDateShort(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Get day of week from date
 *
 * @param date - Date object or ISO string
 * @returns Day name (e.g., "Monday")
 */
export function getDayOfWeek(date: Date | string): string {
  const days = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  const d = typeof date === 'string' ? new Date(date) : date;
  return days[d.getDay()];
}

/**
 * Get current day name
 */
export function getCurrentDay(): string {
  return getDayOfWeek(new Date());
}

/**
 * Get current date in readable format
 */
export function getCurrentDate(): string {
  return formatDate(new Date());
}

/**
 * Format time range (e.g., "09:30 - 11:45")
 *
 * @param startTime - Start time
 * @param endTime - End time (optional)
 * @returns Formatted time range
 */
export function formatTimeRange(
  startTime: Date,
  endTime?: Date | null
): string {
  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
  };

  const start = startTime.toLocaleTimeString([], options);

  if (endTime) {
    const end = endTime.toLocaleTimeString([], options);
    return `${start} - ${end}`;
  }

  return start;
}

/**
 * Get date string in YYYY-MM-DD format
 *
 * @param date - Date object
 * @returns ISO date string
 */
export function getDateString(date: Date = new Date()): string {
  return date.toISOString().split('T')[0];
}

/**
 * Check if date is today
 *
 * @param date - Date to check
 * @returns True if date is today
 */
export function isToday(date: Date | string): boolean {
  const d = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();

  return (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  );
}

/**
 * Get relative time string (e.g., "2 hours ago", "just now")
 *
 * @param date - Date to compare
 * @returns Relative time string
 */
export function getRelativeTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'just now';
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} ${diffInMinutes === 1 ? 'minute' : 'minutes'} ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} ${diffInHours === 1 ? 'hour' : 'hours'} ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays} ${diffInDays === 1 ? 'day' : 'days'} ago`;
  }

  return formatDate(d);
}

/**
 * Get time of day greeting
 */
export function getTimeOfDayGreeting(): string {
  const hour = new Date().getHours();

  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Convert minutes to seconds
 */
export function minutesToSeconds(minutes: number): number {
  return minutes * 60;
}

/**
 * Convert hours to seconds
 */
export function hoursToSeconds(hours: number): number {
  return hours * 3600;
}
