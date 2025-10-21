import { Category } from '@/types/tracker';

// Emoji-based category system for clean, modern UI
export const CATEGORIES = [
  {
    id: 'work',
    name: 'Work',
    emoji: '💼',
    color: '#4F46E5',
    bgColor: '#EEF2FF',
    iconColor: '#4338CA',
  },
  {
    id: 'personal',
    name: 'Personal',
    emoji: '🏠',
    color: '#10B981',
    bgColor: '#ECFDF5',
    iconColor: '#047857',
  },
  {
    id: 'learning',
    name: 'Learning',
    emoji: '📚',
    color: '#F59E0B',
    bgColor: '#FFFBEB',
    iconColor: '#B45309',
  },
  {
    id: 'spiritual',
    name: 'Spiritual',
    emoji: '🧘',
    color: '#8B5CF6',
    bgColor: '#F5F3FF',
    iconColor: '#6D28D9',
  },
  {
    id: 'business',
    name: 'Business',
    emoji: '📈',
    color: '#EF4444',
    bgColor: '#FEF2F2',
    iconColor: '#B91C1C',
  },
  {
    id: 'health',
    name: 'Health',
    emoji: '🏃',
    color: '#EC4899',
    bgColor: '#FDF2F8',
    iconColor: '#BE185D',
  },
  {
    id: 'planning',
    name: 'Planning',
    emoji: '📅',
    color: '#06B6D4',
    bgColor: '#ECFEFF',
    iconColor: '#0E7490',
  },
  {
    id: 'break',
    name: 'Break',
    emoji: '☕',
    color: '#6B7280',
    bgColor: '#F3F4F6',
    iconColor: '#4B5563',
  },
] as const;

// Helper function to get category by ID
export function getCategoryById(id: string) {
  return CATEGORIES.find(cat => cat.id === id) || CATEGORIES[0];
}

// Helper function to get category color
export function getCategoryColor(id: string) {
  const category = getCategoryById(id);
  return category.color;
}
