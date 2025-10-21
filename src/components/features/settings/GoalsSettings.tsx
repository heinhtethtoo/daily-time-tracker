'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useToast } from '@/components/ui/Toast';
import { Target, Save } from 'lucide-react';
import { designSystem } from '@/lib/design-system';

export function GoalsSettings() {
  const dailyGoalHours = useSettingsStore((state) => state.dailyGoalHours);
  const setDailyGoalHours = useSettingsStore((state) => state.setDailyGoalHours);
  const [dailyHours, setDailyHours] = useState(dailyGoalHours.toString());
  const [saved, setSaved] = useState(false);
  const { toast } = useToast();

  const handleSave = () => {
    setDailyGoalHours(parseFloat(dailyHours) || 0);
    setSaved(true);

    toast({
      title: 'Goals Saved!',
      description: `Daily goal set to ${dailyHours} hours`,
      variant: 'success',
      duration: 3000,
    });

    setTimeout(() => setSaved(false), 2000);
  };

  const hasChanges = parseFloat(dailyHours) !== dailyGoalHours;

  return (
    <Card className="border-2">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div
            className="p-2 rounded-lg"
            style={{ backgroundColor: `${designSystem.colors.success.main}20` }}
          >
            <Target className="w-5 h-5" style={{ color: designSystem.colors.success.main }} />
          </div>
          <div>
            <CardTitle className="text-lg">Goals</CardTitle>
            <CardDescription>Set your daily and weekly tracking goals</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Daily Goal */}
        <div className="space-y-2">
          <Label htmlFor="daily-goal">Daily Goal (hours)</Label>
          <Input
            id="daily-goal"
            type="number"
            min="0"
            max="24"
            step="0.5"
            value={dailyHours}
            onChange={(e) => setDailyHours(e.target.value)}
            placeholder="e.g., 6"
          />
          <p className="text-xs text-muted-foreground">
            How many hours do you want to track each day?
          </p>
        </div>

        {/* Info */}
        <div className="p-3 bg-muted/50 rounded-lg">
          <p className="text-xs text-muted-foreground">
            💡 Your daily goal helps track consistency. Aim for a realistic target you can maintain!
          </p>
        </div>

        {/* Save Button */}
        <div className="pt-4 border-t">
          <Button
            onClick={handleSave}
            disabled={!hasChanges || saved}
            className="w-full"
            style={
              saved
                ? { backgroundColor: designSystem.colors.success.main }
                : undefined
            }
          >
            {saved ? (
              <>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="mr-2"
                >
                  ✓
                </motion.div>
                Saved!
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Goals
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
