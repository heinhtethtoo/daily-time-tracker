'use client';

/**
 * BreakSelectionDialog Component
 *
 * Displays after a Pomodoro work session is completed
 * Allows user to choose break duration or skip break
 */

import { Coffee } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useTimerStore } from '@/lib/stores/timer-store';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { formatTime } from '@/lib/utils/time';

interface BreakSelectionDialogProps {
  open: boolean;
  onSelect: (minutes: number) => void;
}

export function BreakSelectionDialog({
  open,
  onSelect,
}: BreakSelectionDialogProps) {
  const { pomodoroCount } = useTimerStore();
  const { getTotalTrackedTime } = useActivitiesStore();

  const totalTracked = getTotalTrackedTime();

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onSelect(0)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          {/* Icon */}
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <Coffee className="h-8 w-8 text-green-600" />
          </div>

          <DialogTitle className="text-center text-xl font-semibold">
            Good Job! 👏 Time for a Break!
          </DialogTitle>

          <p className="text-center text-gray-600">
            You&apos;ve completed a 25-minute work session. Choose your break
            duration:
          </p>

          {/* Current Stats */}
          <div className="mt-4 mb-4 rounded-lg bg-gray-50 p-3 text-sm">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-gray-500">Total time tracked:</span>
              <span className="font-medium">{formatTime(totalTracked)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Pomodoros completed:</span>
              <span className="font-medium">{pomodoroCount}</span>
            </div>
          </div>
        </DialogHeader>

        {/* Break Duration Options */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <button
            onClick={() => onSelect(5)}
            className="flex flex-col items-center justify-center rounded-lg border-2 border-green-200 bg-green-50 p-4 transition-colors hover:bg-green-100"
          >
            <span className="mb-1 text-2xl font-bold text-green-600">5</span>
            <span className="text-sm text-green-700">Short Break</span>
          </button>

          <button
            onClick={() => onSelect(15)}
            className="flex flex-col items-center justify-center rounded-lg border-2 border-blue-200 bg-blue-50 p-4 transition-colors hover:bg-blue-100"
          >
            <span className="mb-1 text-2xl font-bold text-blue-600">15</span>
            <span className="text-sm text-blue-700">Long Break</span>
          </button>
        </div>

        <div className="flex flex-col space-y-2">
          <Button
            onClick={() => onSelect(30)}
            className="bg-purple-500 hover:bg-purple-600"
          >
            Take a 30-Minute Extended Break
          </Button>

          <Button
            variant="outline"
            onClick={() => onSelect(0)}
            className="bg-gray-100 hover:bg-gray-200"
          >
            Skip Break & Continue Working
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
