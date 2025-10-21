'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface NavLinkProps {
  href: string;
  icon: LucideIcon;
  label: string;
  variant?: 'sidebar' | 'bottom';
  onClick?: () => void;
}

export function NavLink({ href, icon: Icon, label, variant = 'sidebar', onClick }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = pathname === href;

  if (variant === 'sidebar') {
    return (
      <Link
        href={href}
        onClick={onClick}
        className={cn(
          'group relative flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-150',
          'hover:bg-gray-100 dark:hover:bg-gray-800',
          isActive
            ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-semibold'
            : 'text-gray-700 dark:text-gray-300 font-medium'
        )}
        aria-current={isActive ? 'page' : undefined}
      >
        {isActive && (
          <motion.div
            layoutId="sidebar-active-bg"
            className="absolute inset-0 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg"
            transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
          />
        )}
        <Icon
          className={cn(
            'relative z-10 w-5 h-5 transition-colors',
            isActive
              ? 'text-indigo-600 dark:text-indigo-400'
              : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300'
          )}
        />
        <span className="relative z-10 text-sm">{label}</span>
      </Link>
    );
  }

  // Bottom nav variant
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        'flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-all duration-150',
        'active:scale-95',
        isActive
          ? 'text-indigo-600 dark:text-indigo-400'
          : 'text-gray-600 dark:text-gray-400'
      )}
      aria-current={isActive ? 'page' : undefined}
    >
      <Icon
        className={cn(
          'w-6 h-6 transition-colors',
          isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400'
        )}
      />
      <span
        className={cn(
          'text-xs font-medium transition-all',
          isActive ? 'text-indigo-600 dark:text-indigo-400 scale-100' : 'text-gray-600 dark:text-gray-400 scale-95'
        )}
      >
        {label}
      </span>
    </Link>
  );
}
