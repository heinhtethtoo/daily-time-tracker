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

export function Sidebar() {
  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="hidden lg:flex lg:flex-col w-64 h-screen bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 fixed left-0 top-0 z-30"
    >
      {/* Logo / App Title */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-gray-200 dark:border-gray-800">
        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
          <Timer className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Daily Tracker</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">Track your time</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink key={item.href} {...item} variant="sidebar" />
        ))}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800">
        <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
          <p className="font-medium">Daily Tracker v1.0</p>
          <p className="mt-1">Professional Time Tracking</p>
        </div>
      </div>
    </motion.aside>
  );
}
