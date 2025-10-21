'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { useTimerStore } from '@/lib/stores/timer-store';
import { getSmartCategorySuggestions } from '@/lib/utils/suggestions';
import { designSystem } from '@/lib/design-system';
import { Play, Sparkles } from 'lucide-react';

const categories = [
  { id: 'work', name: 'Work', emoji: '💻', color: designSystem.colors.categories.work.main },
  { id: 'personal', name: 'Personal', emoji: '🌟', color: designSystem.colors.categories.personal.main },
  { id: 'learning', name: 'Learning', emoji: '📚', color: designSystem.colors.categories.learning.main },
  { id: 'spiritual', name: 'Spiritual', emoji: '🧘', color: designSystem.colors.categories.spiritual.main },
  { id: 'business', name: 'Business', emoji: '💼', color: designSystem.colors.categories.business.main },
  { id: 'health', name: 'Health', emoji: '💪', color: designSystem.colors.categories.health.main },
  { id: 'planning', name: 'Planning', emoji: '📋', color: designSystem.colors.categories.planning.main },
  { id: 'break', name: 'Break', emoji: '☕', color: designSystem.colors.categories.break.main },
];

export function QuickActions() {
  const router = useRouter();
  const activities = useActivitiesStore((state) => state.activities);
  const startTracking = useTimerStore((state) => state.startTracking);
  const isTracking = useTimerStore((state) => state.isTracking);

  // Get smart suggestions
  const suggestions = getSmartCategorySuggestions(activities, 3);
  const suggestedIds = new Set(suggestions.map((s) => s.categoryId));

  const handleQuickStart = (categoryId: string, categoryName: string, emoji: string) => {
    if (isTracking) {
      // Already tracking, navigate to timer page
      router.push('/timer');
      return;
    }

    // Start tracking with this category
    startTracking(categoryId, `${emoji} ${categoryName}`, false);

    // Navigate to timer page
    router.push('/timer');
  };

  return (
    <Card className="overflow-hidden border-2">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Play className="w-5 h-5" />
          Quick Start
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Suggested Categories (if any) */}
        {suggestions.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-yellow-500" />
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Suggested for You
              </h4>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {suggestions.map((suggestion, index) => {
                const category = categories.find((c) => c.id === suggestion.categoryId);
                if (!category) return null;

                return (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Button
                      variant="outline"
                      className="w-full h-auto flex-col gap-1 py-3 border-2 hover:border-primary/50 hover:bg-primary/5 relative overflow-hidden group"
                      onClick={() => handleQuickStart(category.id, category.name, category.emoji)}
                      disabled={isTracking}
                    >
                      {/* Confidence Indicator */}
                      {suggestion.confidence === 'high' && (
                        <div className="absolute top-1 right-1">
                          <Sparkles className="w-3 h-3 text-yellow-500" />
                        </div>
                      )}

                      <span className="text-2xl">{category.emoji}</span>
                      <span className="text-xs font-medium">{category.name}</span>
                      {suggestion.confidence === 'high' && (
                        <span className="text-[10px] text-muted-foreground">
                          {suggestion.reason?.includes('usually') ? 'Usual time' : 'Perfect match'}
                        </span>
                      )}
                    </Button>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Divider */}
        {suggestions.length > 0 && <div className="border-t my-4" />}

        {/* All Categories */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">All Categories</h4>
          <div className="grid grid-cols-4 gap-2">
            {categories.map((category, index) => {
              const isSuggested = suggestedIds.has(category.id);

              return (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                >
                  <Button
                    variant="ghost"
                    className={`w-full h-auto flex-col gap-1 py-3 hover:bg-primary/10 ${
                      isSuggested ? 'opacity-50' : ''
                    }`}
                    onClick={() => handleQuickStart(category.id, category.name, category.emoji)}
                    disabled={isTracking || isSuggested}
                  >
                    <span className="text-2xl">{category.emoji}</span>
                    <span className="text-[10px] font-medium">{category.name}</span>
                  </Button>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Tracking indicator */}
        {isTracking && (
          <motion.div
            className="mt-4 p-3 bg-primary/10 border border-primary/20 rounded-lg"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-xs text-center text-primary">
              ⏱️ Already tracking - Click any category to view timer
            </p>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}
