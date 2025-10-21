'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useToast } from '@/components/ui/Toast';
import { Timer, Save } from 'lucide-react';
import { designSystem } from '@/lib/design-system';

export function PomodoroSettings() {
  const {
    pomodoroWorkDuration,
    pomodoroBreakDuration,
    pomodoroLongBreakDuration,
    pomodoroSessionsBeforeLongBreak,
    setPomodoroWorkDuration,
    setPomodoroBreakDuration,
    setPomodoroLongBreakDuration,
    setPomodoroSessionsBeforeLongBreak,
  } = useSettingsStore();

  const [workDuration, setWorkDuration] = useState(pomodoroWorkDuration.toString());
  const [breakDuration, setBreakDuration] = useState(pomodoroBreakDuration.toString());
  const [longBreakDuration, setLongBreakDuration] = useState(
    pomodoroLongBreakDuration.toString()
  );
  const [sessions, setSessions] = useState(pomodoroSessionsBeforeLongBreak.toString());
  const [saved, setSaved] = useState(false);
  const { toast } = useToast();

  const handleSave = () => {
    setPomodoroWorkDuration(parseInt(workDuration) || 25);
    setPomodoroBreakDuration(parseInt(breakDuration) || 5);
    setPomodoroLongBreakDuration(parseInt(longBreakDuration) || 15);
    setPomodoroSessionsBeforeLongBreak(parseInt(sessions) || 4);
    setSaved(true);

    toast({
      title: 'Pomodoro Settings Saved!',
      description: `${workDuration}min work, ${breakDuration}min break`,
      variant: 'success',
      duration: 3000,
    });

    setTimeout(() => setSaved(false), 2000);
  };

  const hasChanges =
    parseInt(workDuration) !== pomodoroWorkDuration ||
    parseInt(breakDuration) !== pomodoroBreakDuration ||
    parseInt(longBreakDuration) !== pomodoroLongBreakDuration ||
    parseInt(sessions) !== pomodoroSessionsBeforeLongBreak;

  return (
    <Card className="border-2">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div
            className="p-2 rounded-lg"
            style={{ backgroundColor: `${designSystem.colors.primary[500]}20` }}
          >
            <Timer className="w-5 h-5" style={{ color: designSystem.colors.primary[500] }} />
          </div>
          <div>
            <CardTitle className="text-lg">Pomodoro Timer</CardTitle>
            <CardDescription>Configure your Pomodoro technique settings</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Work Duration */}
        <div className="space-y-2">
          <Label htmlFor="work-duration">Work Duration (minutes)</Label>
          <Input
            id="work-duration"
            type="number"
            min="1"
            max="60"
            value={workDuration}
            onChange={(e) => setWorkDuration(e.target.value)}
            placeholder="25"
          />
          <p className="text-xs text-muted-foreground">
            Length of focused work sessions
          </p>
        </div>

        {/* Break Duration */}
        <div className="space-y-2">
          <Label htmlFor="break-duration">Short Break (minutes)</Label>
          <Input
            id="break-duration"
            type="number"
            min="1"
            max="30"
            value={breakDuration}
            onChange={(e) => setBreakDuration(e.target.value)}
            placeholder="5"
          />
          <p className="text-xs text-muted-foreground">
            Quick break between work sessions
          </p>
        </div>

        {/* Long Break Duration */}
        <div className="space-y-2">
          <Label htmlFor="long-break-duration">Long Break (minutes)</Label>
          <Input
            id="long-break-duration"
            type="number"
            min="1"
            max="60"
            value={longBreakDuration}
            onChange={(e) => setLongBreakDuration(e.target.value)}
            placeholder="15"
          />
          <p className="text-xs text-muted-foreground">
            Extended break after multiple sessions
          </p>
        </div>

        {/* Sessions Before Long Break */}
        <div className="space-y-2">
          <Label htmlFor="sessions">Sessions Before Long Break</Label>
          <Input
            id="sessions"
            type="number"
            min="2"
            max="10"
            value={sessions}
            onChange={(e) => setSessions(e.target.value)}
            placeholder="4"
          />
          <p className="text-xs text-muted-foreground">
            Number of work sessions before taking a long break
          </p>
        </div>

        {/* Save Button */}
        <div className="pt-4 border-t">
          <Button
            onClick={handleSave}
            disabled={!hasChanges || saved}
            className="w-full"
            style={
              saved ? { backgroundColor: designSystem.colors.success.main } : undefined
            }
          >
            {saved ? (
              <>
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="mr-2">
                  ✓
                </motion.div>
                Saved!
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Settings
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
