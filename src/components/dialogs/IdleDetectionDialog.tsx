'use client';

/**
 * IdleDetectionDialog Component
 *
 * Shows when user has been inactive for a specified time
 * Allows user to continue tracking or stop
 */

import { AlertCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface IdleDetectionDialogProps {
  open: boolean;
  idleMinutes: number;
  activityName: string;
  onKeepTracking: () => void;
  onStopTracking: () => void;
}

export function IdleDetectionDialog({
  open,
  idleMinutes,
  activityName,
  onKeepTracking,
  onStopTracking,
}: IdleDetectionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => isOpen || onKeepTracking()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          {/* Icon */}
          <div className="mx-auto mb-4">
            <AlertCircle className="h-12 w-12 text-yellow-500" />
          </div>

          <DialogTitle className="text-center text-xl font-semibold">
            Are you still there?
          </DialogTitle>

          <p className="text-center text-gray-500">
            You&apos;ve been inactive for{' '}
            <span className="font-medium text-gray-700">{idleMinutes}</span>{' '}
            {idleMinutes === 1 ? 'minute' : 'minutes'} while tracking{' '}
            <span className="font-medium text-gray-700">&quot;{activityName}&quot;</span>.
          </p>
        </DialogHeader>

        <div className="flex flex-col space-y-2 mt-4">
          <Button onClick={onKeepTracking} className="w-full">
            Yes, keep tracking
          </Button>

          <Button
            variant="outline"
            onClick={onStopTracking}
            className="w-full bg-gray-100 hover:bg-gray-200"
          >
            Stop and complete this activity
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
