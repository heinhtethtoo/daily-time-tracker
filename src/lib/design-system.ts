// Design System Configuration
// Centralized design tokens for consistent UI/UX

export const designSystem = {
  colors: {
    // Primary brand colors
    primary: {
      50: '#EEF2FF',
      100: '#E0E7FF',
      200: '#C7D2FE',
      300: '#A5B4FC',
      400: '#818CF8',
      500: '#6366F1',
      600: '#4F46E5',
      700: '#4338CA',
      800: '#3730A3',
      900: '#312E81',
    },

    // Semantic colors
    success: {
      light: '#ECFDF5',
      main: '#10B981',
      dark: '#047857',
    },
    warning: {
      light: '#FFFBEB',
      main: '#F59E0B',
      dark: '#B45309',
    },
    error: {
      light: '#FEF2F2',
      main: '#EF4444',
      dark: '#B91C1C',
    },
    info: {
      light: '#EFF6FF',
      main: '#3B82F6',
      dark: '#1E40AF',
    },

    // Category colors - Colorful & Playful theme
    categories: {
      work: {
        main: '#6366F1', // Vibrant indigo
        light: '#EEF2FF',
        lighter: '#E0E7FF',
        accent: '#4F46E5',
        glow: 'rgba(99, 102, 241, 0.4)',
        emoji: '💻',
        gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      },
      personal: {
        main: '#10B981', // Fresh green
        light: '#ECFDF5',
        lighter: '#D1FAE5',
        accent: '#059669',
        glow: 'rgba(16, 185, 129, 0.4)',
        emoji: '🌟',
        gradient: 'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)',
      },
      learning: {
        main: '#F59E0B', // Bright amber
        light: '#FFFBEB',
        lighter: '#FEF3C7',
        accent: '#D97706',
        glow: 'rgba(245, 158, 11, 0.4)',
        emoji: '📚',
        gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      },
      spiritual: {
        main: '#A855F7', // Mystic purple
        light: '#FAF5FF',
        lighter: '#F3E8FF',
        accent: '#9333EA',
        glow: 'rgba(168, 85, 247, 0.4)',
        emoji: '🧘',
        gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
      },
      business: {
        main: '#EF4444', // Bold red
        light: '#FEF2F2',
        lighter: '#FEE2E2',
        accent: '#DC2626',
        glow: 'rgba(239, 68, 68, 0.4)',
        emoji: '💼',
        gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      },
      health: {
        main: '#EC4899', // Energetic pink
        light: '#FDF2F8',
        lighter: '#FCE7F3',
        accent: '#DB2777',
        glow: 'rgba(236, 72, 153, 0.4)',
        emoji: '💪',
        gradient: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
      },
      planning: {
        main: '#06B6D4', // Cool cyan
        light: '#ECFEFF',
        lighter: '#CFFAFE',
        accent: '#0891B2',
        glow: 'rgba(6, 182, 212, 0.4)',
        emoji: '📋',
        gradient: 'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)',
      },
      break: {
        main: '#10B981', // Relaxing green
        light: '#F0FDF4',
        lighter: '#DCFCE7',
        accent: '#059669',
        glow: 'rgba(16, 185, 129, 0.4)',
        emoji: '☕',
        gradient: 'linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)',
      },
    },

    // Neutral colors
    gray: {
      50: '#F9FAFB',
      100: '#F3F4F6',
      200: '#E5E7EB',
      300: '#D1D5DB',
      400: '#9CA3AF',
      500: '#6B7280',
      600: '#4B5563',
      700: '#374151',
      800: '#1F2937',
      900: '#111827',
    },

    // Dark mode colors
    dark: {
      bg: {
        primary: '#0F1419',
        secondary: '#1A1F2E',
        tertiary: '#252B3B',
      },
      text: {
        primary: '#FFFFFF',
        secondary: '#B8C5D0',
        tertiary: '#8899A6',
      },
    },
  },

  // Spacing scale (in rem)
  spacing: {
    0: '0',
    1: '0.25rem',   // 4px
    2: '0.5rem',    // 8px
    3: '0.75rem',   // 12px
    4: '1rem',      // 16px
    5: '1.25rem',   // 20px
    6: '1.5rem',    // 24px
    8: '2rem',      // 32px
    10: '2.5rem',   // 40px
    12: '3rem',     // 48px
    16: '4rem',     // 64px
    20: '5rem',     // 80px
    24: '6rem',     // 96px
  },

  // Typography
  typography: {
    fontFamily: {
      display: "'Inter', 'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
      body: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      mono: "'JetBrains Mono', 'Fira Code', monospace",
    },
    fontSize: {
      xs: '0.75rem',      // 12px
      sm: '0.875rem',     // 14px
      base: '1rem',       // 16px
      lg: '1.125rem',     // 18px
      xl: '1.25rem',      // 20px
      '2xl': '1.5rem',    // 24px
      '3xl': '1.875rem',  // 30px
      '4xl': '2.25rem',   // 36px
      '5xl': '3rem',      // 48px
      '6xl': '3.75rem',   // 60px
      '7xl': '4.5rem',    // 72px
    },
    fontWeight: {
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800',
    },
    lineHeight: {
      tight: '1.25',
      normal: '1.5',
      relaxed: '1.75',
      loose: '2',
    },
  },

  // Border radius
  borderRadius: {
    none: '0',
    sm: '0.375rem',   // 6px
    md: '0.5rem',     // 8px
    lg: '0.75rem',    // 12px
    xl: '1rem',       // 16px
    '2xl': '1.5rem',  // 24px
    full: '9999px',
  },

  // Shadows
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
    glow: '0 0 20px rgba(99, 102, 241, 0.5)',
  },

  // Animations - Playful & Bouncy
  animations: {
    duration: {
      instant: '100ms',
      fast: '200ms',
      normal: '350ms',
      slow: '600ms',
      slower: '900ms',
    },
    easing: {
      easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
      easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
      easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
      spring: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)', // Bouncy!
      bounce: 'cubic-bezier(0.34, 1.56, 0.64, 1)', // Extra bounce
      elastic: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)', // Elastic feel
    },
    keyframes: {
      wiggle: 'wiggle 0.5s ease-in-out',
      tada: 'tada 1s ease-in-out',
      pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      bounce: 'bounce 1s infinite',
      float: 'float 3s ease-in-out infinite',
      shimmer: 'shimmer 2s linear infinite',
      confetti: 'confetti 1.5s ease-out forwards',
    },
  },

  // Breakpoints
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },

  // Z-index scale
  zIndex: {
    base: 0,
    dropdown: 10,
    sticky: 20,
    overlay: 30,
    modal: 40,
    popover: 50,
    toast: 60,
  },
} as const;

// Helper functions
export const getCategoryColor = (categoryId: string) => {
  return designSystem.colors.categories[categoryId as keyof typeof designSystem.colors.categories] || designSystem.colors.categories.work;
};

export const getSpacing = (value: keyof typeof designSystem.spacing) => {
  return designSystem.spacing[value];
};

export const getShadow = (level: keyof typeof designSystem.shadows) => {
  return designSystem.shadows[level];
};

// Playful greetings based on time of day
export const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) {
    return { text: 'Good Morning', emoji: '🌅', color: '#F59E0B' };
  } else if (hour >= 12 && hour < 17) {
    return { text: 'Good Afternoon', emoji: '☀️', color: '#EF4444' };
  } else if (hour >= 17 && hour < 21) {
    return { text: 'Good Evening', emoji: '🌆', color: '#8B5CF6' };
  } else {
    return { text: 'Good Night', emoji: '🌙', color: '#6366F1' };
  }
};

// Motivational messages
export const getMotivationalMessage = () => {
  const messages = [
    'Ready to crush today? ✨',
    'Let\'s make magic happen! 🎨',
    'Time to shine bright! ⭐',
    'You got this! 💪',
    'Let\'s build something amazing! 🚀',
    'Focus mode activated! 🔥',
    'Today is your canvas! 🎨',
    'Let\'s create something epic! ⚡',
  ];
  return messages[Math.floor(Math.random() * messages.length)];
};

// Animation variants for Framer Motion
export const animationVariants = {
  // Page transitions
  pageTransition: {
    initial: { opacity: 0, x: -10 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 10 },
    transition: { duration: 0.15 }
  },

  // Fade in
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.2 }
  },

  // Scale pop
  scalePop: {
    initial: { scale: 0.95, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    transition: { duration: 0.2, ease: [0.34, 1.56, 0.64, 1] }
  },

  // Slide up
  slideUp: {
    initial: { y: 20, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: { duration: 0.3 }
  },

  // Timer breathing
  breathe: {
    scale: [1, 1.05, 1],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: 'easeInOut'
    }
  },

  // Stagger children
  staggerContainer: {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  },

  staggerItem: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 }
  }
};
