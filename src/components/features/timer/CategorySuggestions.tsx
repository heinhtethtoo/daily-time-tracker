'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { useTimerStore } from '@/lib/stores/timer-store';
import { getSmartCategorySuggestions } from '@/lib/utils/suggestions';
import { designSystem } from '@/lib/design-system';
import { Sparkles } from 'lucide-react';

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

export function CategorySuggestions() {
  const activities = useActivitiesStore((state) => state.activities);
  const { isTracking, currentCategory, startTracking } = useTimerStore();
  const suggestions = getSmartCategorySuggestions(activities, 3);

  const handleCategorySelect = (categoryId: string, categoryName: string, emoji: string) => {
    if (isTracking) return;
    startTracking(categoryId, `${emoji} ${categoryName}`);
  };

  const getCategoryColor = (categoryId: string) => {
    const category = categories.find((c) => c.id === categoryId);
    return category?.color || designSystem.colors.primary[500];
  };

  return (
    <div className="space-y-6">
      {/* Smart Suggestions */}
      {suggestions.length > 0 && !isTracking && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-yellow-500" />
            <h3 className="text-sm font-semibold text-foreground">Suggested for You</h3>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {suggestions.map((suggestion, index) => {
              const category = categories.find((c) => c.id === suggestion.categoryId);
              if (!category) return null;

              return (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                >
                  <Button
                    variant="outline"
                    className="w-full h-auto flex-col gap-2 py-4 border-2 hover:border-primary relative group"
                    style={{
                      borderColor: suggestion.confidence === 'high' ? category.color : undefined,
                    }}
                    onClick={() => handleCategorySelect(category.id, category.name, category.emoji)}
                  >
                    {/* Confidence badge */}
                    {suggestion.confidence === 'high' && (
                      <Badge
                        variant="secondary"
                        className="absolute -top-2 -right-2 text-[10px] px-1.5 py-0.5 bg-yellow-100 dark:bg-yellow-900 border-yellow-300"
                      >
                        Top Pick
                      </Badge>
                    )}

                    <span className="text-3xl">{category.emoji}</span>
                    <span className="text-sm font-semibold">{category.name}</span>
                    {suggestion.reason && (
                      <span className="text-[10px] text-muted-foreground text-center line-clamp-2">
                        {suggestion.reason}
                      </span>
                    )}
                  </Button>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* All Categories */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: suggestions.length > 0 ? 0.5 : 0.2 }}
      >
        <h3 className="text-sm font-semibold text-foreground mb-3">
          {suggestions.length > 0 && !isTracking ? 'All Categories' : 'Choose Category'}
        </h3>
        <div className="grid grid-cols-4 gap-3">
          {categories.map((category, index) => {
            const isSuggested = suggestions.some((s) => s.categoryId === category.id);
            const isActive = isTracking && currentCategory === category.id;

            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (suggestions.length > 0 ? 0.6 : 0.3) + index * 0.05 }}
              >
                <Button
                  variant={isActive ? 'default' : 'ghost'}
                  className="w-full h-auto flex-col gap-2 py-4 relative group disabled:opacity-50"
                  style={
                    isActive
                      ? {
                          backgroundColor: category.color,
                          color: 'white',
                        }
                      : {}
                  }
                  onClick={() => handleCategorySelect(category.id, category.name, category.emoji)}
                  disabled={isTracking || isSuggested}
                >
                  <span className="text-3xl group-hover:scale-110 transition-transform">
                    {category.emoji}
                  </span>
                  <span className="text-xs font-medium">{category.name}</span>

                  {/* Already suggested indicator */}
                  {isSuggested && !isTracking && (
                    <div className="absolute inset-0 bg-muted/80 rounded-lg flex items-center justify-center">
                      <span className="text-[10px] text-muted-foreground">Suggested above</span>
                    </div>
                  )}
                </Button>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Current tracking info */}
      {isTracking && (
        <motion.div
          className="p-4 bg-primary/10 border border-primary/20 rounded-lg text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <p className="text-sm font-medium text-primary">
            Currently tracking: {categories.find((c) => c.id === currentCategory)?.emoji}{' '}
            {categories.find((c) => c.id === currentCategory)?.name}
          </p>
          <p className="text-xs text-muted-foreground mt-1">Stop timer to switch categories</p>
        </motion.div>
      )}
    </div>
  );
}
