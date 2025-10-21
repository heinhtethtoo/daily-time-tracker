'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { Sun, Moon, Monitor } from 'lucide-react';
import { designSystem } from '@/lib/design-system';

export function ThemeSettings() {
  const { theme, setTheme } = useSettingsStore();

  const themes = [
    {
      id: 'light' as const,
      name: 'Light',
      icon: Sun,
      description: 'Bright and clean',
    },
    {
      id: 'dark' as const,
      name: 'Dark',
      icon: Moon,
      description: 'Easy on the eyes',
    },
    {
      id: 'system' as const,
      name: 'System',
      icon: Monitor,
      description: 'Follow system',
    },
  ];

  return (
    <Card className="border-2">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div
            className="p-2 rounded-lg"
            style={{ backgroundColor: `${designSystem.colors.warning.main}20` }}
          >
            <Sun className="w-5 h-5" style={{ color: designSystem.colors.warning.main }} />
          </div>
          <div>
            <CardTitle className="text-lg">Appearance</CardTitle>
            <CardDescription>Choose your preferred theme</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {themes.map((themeOption) => {
            const Icon = themeOption.icon;
            const isSelected = theme === themeOption.id;

            return (
              <Button
                key={themeOption.id}
                variant={isSelected ? 'default' : 'outline'}
                className="h-auto flex-col gap-3 py-4"
                onClick={() => setTheme(themeOption.id)}
              >
                <Icon className="w-6 h-6" />
                <div className="text-center">
                  <div className="font-semibold">{themeOption.name}</div>
                  <div className="text-xs opacity-80">{themeOption.description}</div>
                </div>
              </Button>
            );
          })}
        </div>

        {/* Note */}
        <div className="mt-6 p-3 bg-muted/50 rounded-lg">
          <p className="text-xs text-muted-foreground">
            💡 Theme changes will take effect immediately. System theme follows your device settings.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
