import { Category } from '@/types/tracker';
import { designSystem } from '@/lib/design-system';

export const CATEGORIES: Category[] = [
  {
    id: 'work',
    name: 'Work',
    color: designSystem.colors.categories.work.main,
    bgColor: designSystem.colors.categories.work.light,
    iconColor: designSystem.colors.categories.work.accent,
  },
  {
    id: 'personal',
    name: 'Personal',
    color: designSystem.colors.categories.personal.main,
    bgColor: designSystem.colors.categories.personal.light,
    iconColor: designSystem.colors.categories.personal.accent,
  },
  {
    id: 'learning',
    name: 'Learning',
    color: designSystem.colors.categories.learning.main,
    bgColor: designSystem.colors.categories.learning.light,
    iconColor: designSystem.colors.categories.learning.accent,
  },
  {
    id: 'spiritual',
    name: 'Spiritual',
    color: designSystem.colors.categories.spiritual.main,
    bgColor: designSystem.colors.categories.spiritual.light,
    iconColor: designSystem.colors.categories.spiritual.accent,
  },
  {
    id: 'business',
    name: 'Business',
    color: designSystem.colors.categories.business.main,
    bgColor: designSystem.colors.categories.business.light,
    iconColor: designSystem.colors.categories.business.accent,
  },
  {
    id: 'health',
    name: 'Health',
    color: designSystem.colors.categories.health.main,
    bgColor: designSystem.colors.categories.health.light,
    iconColor: designSystem.colors.categories.health.accent,
  },
  {
    id: 'planning',
    name: 'Planning',
    color: designSystem.colors.categories.planning.main,
    bgColor: designSystem.colors.categories.planning.light,
    iconColor: designSystem.colors.categories.planning.accent,
  },
  {
    id: 'break',
    name: 'Break',
    color: designSystem.colors.categories.break.main,
    bgColor: designSystem.colors.categories.break.light,
    iconColor: designSystem.colors.categories.break.accent,
  }
];