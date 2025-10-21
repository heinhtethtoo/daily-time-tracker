'use client';

import { motion } from 'framer-motion';
import { LayoutDashboard, Timer, TrendingUp, Calendar, Settings } from 'lucide-react';
import { NavLink } from './NavLink';

const navItems = [
  {
    href: '/dashboard',
    icon: LayoutDashboard,
    label: 'Dashboard',
  },
  {
    href: '/timer',
    icon: Timer,
    label: 'Timer',
  },
  {
    href: '/insights',
    icon: TrendingUp,
    label: 'Insights',
  },
  {
    href: '/history',
    icon: Calendar,
    label: 'History',
  },
  {
    href: '/settings',
    icon: Settings,
    label: 'Settings',
  },
];

export function BottomNav() {
  return (
    <motion.nav
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut', delay: 0.1 }}
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 safe-bottom"
    >
      <div className="flex items-center justify-around px-2 py-2 pb-safe">
        {navItems.map((item) => (
          <NavLink key={item.href} {...item} variant="bottom" />
        ))}
      </div>
    </motion.nav>
  );
}
