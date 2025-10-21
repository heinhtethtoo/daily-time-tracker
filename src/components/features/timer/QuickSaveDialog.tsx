'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useTimerStore } from '@/lib/stores/timer-store';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { CheckCircle2, Clock, FileText } from 'lucide-react';
import confetti from 'canvas-confetti';

export function QuickSaveDialog() {
  const {
    showCompletionDialog,
    setShowCompletionDialog,
    currentCategory,
    activityName,
    elapsedTime,
    resetTimer,
  } = useTimerStore();
  const addActivity = useActivitiesStore((state) => state.addActivity);

  const [isSaving, setIsSaving] = useState(false);
  const [notes, setNotes] = useState('');

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);

    if (hrs > 0) {
      return `${hrs}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const handleQuickSave = async () => {
    setIsSaving(true);

    // Create activity
    const activity = {
      id: Date.now(),
      category: currentCategory,
      name: activityName,
      color: '', // Will be set by component
      startTime: new Date(Date.now() - elapsedTime * 1000),
      endTime: new Date(),
      timestamp: Date.now(),
      inProgress: false,
      durationInSeconds: elapsedTime,
      description: notes.trim() || undefined, // Add notes
    };

    addActivity(activity);

    // Celebration confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });

    // Wait a bit for confetti animation
    await new Promise((resolve) => setTimeout(resolve, 800));

    setIsSaving(false);
    setShowCompletionDialog(false);
    resetTimer();
  };

  const handleCancel = () => {
    if (confirm("Discard this activity? Time won't be saved.")) {
      setShowCompletionDialog(false);
      setNotes('');
      resetTimer();
    }
  };

  // Reset notes when dialog closes
  const handleDialogChange = (open: boolean) => {
    setShowCompletionDialog(open);
    if (!open) {
      setNotes('');
    }
  };

  return (
    <Dialog open={showCompletionDialog} onOpenChange={handleDialogChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-success" />
            </div>
            <div>
              <DialogTitle className="text-xl">Great work! 🎉</DialogTitle>
              <DialogDescription className="text-sm">Ready to save your activity?</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Activity Summary */}
        <motion.div
          className="space-y-4 py-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {/* Time tracked */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-primary" />
              <div>
                <p className="text-sm font-medium">Time Tracked</p>
                <p className="text-xs text-muted-foreground">Duration</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-primary">{formatDuration(elapsedTime)}</p>
            </div>
          </div>

          {/* Category */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Category</span>
            <Badge variant="secondary" className="font-semibold">
              {activityName}
            </Badge>
          </div>

          {/* Notes input */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Notes (Optional)
            </label>
            <Textarea
              placeholder="What did you accomplish? Any thoughts?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="resize-none"
            />
          </div>
        </motion.div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={handleCancel} disabled={isSaving} className="w-full sm:w-auto">
            Discard
          </Button>
          <Button onClick={handleQuickSave} disabled={isSaving} className="w-full sm:w-auto gap-2">
            {isSaving ? (
              <>
                <motion.div
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                />
                Saving...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Save Activity
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
