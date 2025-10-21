'use client';

/**
 * CompletionDialog Component
 *
 * Shows when user stops timer
 * Captures activity details, rating, and accomplishments
 */

import { useState } from 'react';
import { Check, Star, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { formatTime } from '@/lib/utils/time';

interface CompletionDialogProps {
  open: boolean;
  elapsedTime: number;
  categoryName: string;
  defaultActivityName?: string;
  onComplete: (details: {
    activityName: string;
    description: string;
    accomplishments: string;
    rating: number;
  }) => void;
  onCancel: () => void;
}

export function CompletionDialog({
  open,
  elapsedTime,
  categoryName,
  defaultActivityName = '',
  onComplete,
  onCancel,
}: CompletionDialogProps) {
  const [activityName, setActivityName] = useState(defaultActivityName);
  const [description, setDescription] = useState('');
  const [accomplishments, setAccomplishments] = useState('');
  const [rating, setRating] = useState(3);

  const handleComplete = () => {
    onComplete({
      activityName: activityName.trim() || `${categoryName} Session`,
      description,
      accomplishments,
      rating,
    });

    // Reset form
    setActivityName('');
    setDescription('');
    setAccomplishments('');
    setRating(3);
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent className="sm:max-w-md">
        <button
          onClick={onCancel}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
        >
          <X size={24} />
        </button>

        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Completed {formatTime(elapsedTime)} of {categoryName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Activity Name */}
          <div>
            <Label htmlFor="activity-name" className="block text-sm font-medium mb-1">
              Activity Name
            </Label>
            <Input
              id="activity-name"
              type="text"
              value={activityName}
              onChange={(e) => setActivityName(e.target.value)}
              placeholder="Give this activity a name..."
              className="w-full"
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description" className="block text-sm font-medium mb-1">
              What did you work on?
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what you worked on..."
              rows={2}
              className="w-full"
            />
          </div>

          {/* Accomplishments */}
          <div>
            <Label htmlFor="accomplishments" className="block text-sm font-medium mb-1">
              What did you accomplish?
            </Label>
            <Textarea
              id="accomplishments"
              value={accomplishments}
              onChange={(e) => setAccomplishments(e.target.value)}
              placeholder="What did you complete or achieve?"
              rows={2}
              className="w-full"
            />
          </div>

          {/* Rating */}
          <div>
            <Label className="block text-sm font-medium mb-1">
              How would you rate your productivity? (1-5)
            </Label>
            <div className="flex items-center space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className={`p-2 transition-colors ${
                    rating >= star ? 'text-yellow-500' : 'text-gray-300'
                  }`}
                  type="button"
                >
                  <Star
                    size={24}
                    fill={rating >= star ? 'currentColor' : 'none'}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-4">
            <Button
              onClick={handleComplete}
              className="bg-blue-500 hover:bg-blue-600 text-white flex items-center"
            >
              <Check size={18} className="mr-2" />
              Complete Activity
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
