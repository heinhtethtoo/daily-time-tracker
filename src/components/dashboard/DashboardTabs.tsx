'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  Timer,
  Activity,
  TrendingUp,
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import useEmblaCarousel from 'embla-carousel-react';
import { cn } from '@/lib/utils';
import { useGesture } from '@use-gesture/react';

interface Tab {
  id: string;
  label: string;
  icon: React.ElementType;
  color: string;
}

const tabs: Tab[] = [
  { id: 'overview', label: 'Overview', icon: Home, color: 'from-blue-500 to-indigo-600' },
  { id: 'timer', label: 'Timer', icon: Timer, color: 'from-purple-500 to-pink-600' },
  { id: 'activities', label: 'Activities', icon: Activity, color: 'from-green-500 to-teal-600' },
  { id: 'analytics', label: 'Analytics', icon: TrendingUp, color: 'from-orange-500 to-red-600' },
  { id: 'settings', label: 'Settings', icon: Settings, color: 'from-gray-500 to-gray-700' },
];

interface DashboardTabsProps {
  children: React.ReactNode[];
}

export function DashboardTabs({ children }: DashboardTabsProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    dragFree: false,
    align: 'start',
    containScroll: 'trimSnaps'
  });
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  // Sync embla with active tab
  useEffect(() => {
    if (emblaApi) {
      emblaApi.scrollTo(activeTab);
    }
  }, [activeTab, emblaApi]);

  // Update scroll buttons
  useEffect(() => {
    if (!emblaApi) return;

    const updateButtons = () => {
      setCanScrollPrev(emblaApi.canScrollPrev());
      setCanScrollNext(emblaApi.canScrollNext());
    };

    emblaApi.on('select', () => {
      setActiveTab(emblaApi.selectedScrollSnap());
      updateButtons();
    });

    updateButtons();
  }, [emblaApi]);

  // Touch gestures for mobile
  const bind = useGesture({
    onSwipe: ({ direction: [x] }) => {
      if (x > 0 && activeTab > 0) {
        setActiveTab(activeTab - 1);
      } else if (x < 0 && activeTab < tabs.length - 1) {
        setActiveTab(activeTab + 1);
      }
    },
  });

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Tab Navigation */}
      <div className="sticky top-0 z-40 backdrop-blur-xl bg-white/70 dark:bg-gray-900/70 border-b border-gray-200/50 dark:border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Desktop Tabs */}
          <div className="hidden md:flex items-center justify-center space-x-1 py-4">
            {tabs.map((tab, index) => (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(index)}
                className={cn(
                  "relative px-6 py-3 rounded-xl font-medium transition-all duration-300",
                  "hover:bg-gray-100 dark:hover:bg-gray-800",
                  activeTab === index
                    ? "text-gray-900 dark:text-white"
                    : "text-gray-500 dark:text-gray-400"
                )}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {/* Active Indicator */}
                {activeTab === index && (
                  <motion.div
                    layoutId="activeTab"
                    className={cn(
                      "absolute inset-0 rounded-xl bg-gradient-to-r shadow-lg",
                      tab.color
                    )}
                    style={{ opacity: 0.1 }}
                    transition={{ type: "spring", duration: 0.5 }}
                  />
                )}

                <div className="relative flex items-center space-x-2">
                  <tab.icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </div>

                {/* Active Bottom Bar */}
                {activeTab === index && (
                  <motion.div
                    layoutId="activeBar"
                    className={cn(
                      "absolute bottom-0 left-4 right-4 h-0.5 bg-gradient-to-r rounded-full",
                      tab.color
                    )}
                    transition={{ type: "spring", duration: 0.5 }}
                  />
                )}
              </motion.button>
            ))}
          </div>

          {/* Mobile Tabs - Horizontally Scrollable */}
          <div className="md:hidden flex items-center py-3">
            <div className="flex-1 overflow-hidden">
              <div className="flex space-x-2 px-4 overflow-x-auto scrollbar-hide">
                {tabs.map((tab, index) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(index)}
                    className={cn(
                      "flex-shrink-0 px-4 py-2 rounded-full font-medium text-sm transition-all duration-300",
                      activeTab === index
                        ? cn("text-white bg-gradient-to-r shadow-lg", tab.color)
                        : "text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800"
                    )}
                  >
                    <div className="flex items-center space-x-1.5">
                      <tab.icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Content - Swipeable on mobile */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full md:hidden" ref={emblaRef}>
          <div className="flex h-full" {...bind()}>
            {children.map((child, index) => (
              <div key={index} className="flex-[0_0_100%] min-w-0 h-full overflow-y-auto">
                <AnimatePresence mode="wait">
                  {activeTab === index && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                      className="h-full"
                    >
                      {child}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>

        {/* Desktop Content - No swipe, just switch */}
        <div className="hidden md:block h-full overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {children[activeTab]}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile Tab Indicator Dots */}
      <div className="md:hidden flex justify-center items-center py-2 space-x-1.5 bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl">
        {tabs.map((_, index) => (
          <button
            key={index}
            onClick={() => setActiveTab(index)}
            className={cn(
              "transition-all duration-300",
              activeTab === index
                ? "w-8 h-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600"
                : "w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-700"
            )}
          />
        ))}
      </div>
    </div>
  );
}