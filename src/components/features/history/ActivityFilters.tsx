'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, X, Calendar } from 'lucide-react';
import { designSystem } from '@/lib/design-system';

const CATEGORIES = [
  { id: 'work', emoji: '💻', name: 'Work' },
  { id: 'personal', emoji: '🌟', name: 'Personal' },
  { id: 'learning', emoji: '📚', name: 'Learning' },
  { id: 'spiritual', emoji: '🧘', name: 'Spiritual' },
  { id: 'business', emoji: '💼', name: 'Business' },
  { id: 'health', emoji: '💪', name: 'Health' },
  { id: 'planning', emoji: '📋', name: 'Planning' },
  { id: 'break', emoji: '☕', name: 'Break' },
];

type ActivityFiltersProps = {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategories: string[];
  onCategoryToggle: (categoryId: string) => void;
  onClearFilters: () => void;
};

export function ActivityFilters({
  searchQuery,
  onSearchChange,
  selectedCategories,
  onCategoryToggle,
  onClearFilters,
}: ActivityFiltersProps) {
  const hasFilters = searchQuery.length > 0 || selectedCategories.length > 0;

  return (
    <Card className="border-2">
      <CardContent className="pt-6 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search activities..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 pr-10"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
              onClick={() => onSearchChange('')}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>

        {/* Category Filters */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-muted-foreground">Filter by Category</h4>
            {selectedCategories.length > 0 && (
              <Badge variant="secondary" className="text-xs">
                {selectedCategories.length} selected
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {CATEGORIES.map((category) => {
              const isSelected = selectedCategories.includes(category.id);

              return (
                <Button
                  key={category.id}
                  variant={isSelected ? 'default' : 'outline'}
                  size="sm"
                  className={`justify-start gap-2 ${
                    isSelected ? 'bg-primary text-primary-foreground' : ''
                  }`}
                  onClick={() => onCategoryToggle(category.id)}
                >
                  <span className="text-base">{category.emoji}</span>
                  <span className="text-xs truncate">{category.name}</span>
                </Button>
              );
            })}
          </div>
        </div>

        {/* Clear Filters */}
        {hasFilters && (
          <div className="pt-2 border-t">
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-muted-foreground hover:text-foreground"
              onClick={onClearFilters}
            >
              <X className="w-4 h-4 mr-2" />
              Clear all filters
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
