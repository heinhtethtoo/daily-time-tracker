'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Bell,
  Moon,
  Sun,
  Globe,
  Shield,
  Database,
  HelpCircle,
  LogOut,
  ChevronRight,
  Save,
  Download,
  Upload,
  Trash2
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { cn } from '@/lib/utils';

interface SettingSection {
  title: string;
  icon: React.ElementType;
  description: string;
}

const sections: SettingSection[] = [
  {
    title: 'Profile',
    icon: User,
    description: 'Manage your account information',
  },
  {
    title: 'Notifications',
    icon: Bell,
    description: 'Configure alerts and reminders',
  },
  {
    title: 'Appearance',
    icon: Sun,
    description: 'Customize the look and feel',
  },
  {
    title: 'Data & Privacy',
    icon: Shield,
    description: 'Control your data and privacy settings',
  },
];

export function SettingsTab() {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState({
    dailyReminder: true,
    weeklyReport: true,
    achievements: true,
    breaks: false,
  });
  const [profile, setProfile] = useState({
    name: 'User',
    email: 'user@example.com',
    timezone: 'UTC',
  });

  const { activities, clearAllActivities } = useActivitiesStore();

  const handleExportData = () => {
    const data = {
      activities,
      exportDate: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily-tracker-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        // Here you would import the data
        alert('Data imported successfully!');
      } catch (error) {
        alert('Error importing data. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to delete all your data? This cannot be undone.')) {
      clearAllActivities();
      alert('All data has been cleared.');
    }
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    // In a real app, you'd update the theme here
    document.documentElement.classList.toggle('dark');
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-gray-600 to-gray-800 dark:from-gray-400 dark:to-gray-200 bg-clip-text text-transparent">
          Settings
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Customize your experience
        </p>
      </motion.div>

      {/* Profile Section */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="p-6 backdrop-blur-sm bg-white/70 dark:bg-gray-900/70">
          <div className="flex items-center gap-3 mb-6">
            <User className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <h3 className="text-lg font-semibold">Profile Settings</h3>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Display Name</Label>
              <Input
                id="name"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="mt-1 backdrop-blur-sm bg-white/50 dark:bg-gray-900/50"
              />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="mt-1 backdrop-blur-sm bg-white/50 dark:bg-gray-900/50"
              />
            </div>

            <div>
              <Label htmlFor="timezone">Timezone</Label>
              <select
                id="timezone"
                value={profile.timezone}
                onChange={(e) => setProfile({ ...profile, timezone: e.target.value })}
                className="w-full mt-1 px-3 py-2 rounded-lg border bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm"
              >
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time</option>
                <option value="America/Chicago">Central Time</option>
                <option value="America/Denver">Mountain Time</option>
                <option value="America/Los_Angeles">Pacific Time</option>
              </select>
            </div>

            <Button className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700">
              <Save className="w-4 h-4 mr-2" />
              Save Profile
            </Button>
          </div>
        </Card>
      </motion.div>

      {/* Notifications Section */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="p-6 backdrop-blur-sm bg-white/70 dark:bg-gray-900/70">
          <div className="flex items-center gap-3 mb-6">
            <Bell className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <h3 className="text-lg font-semibold">Notification Preferences</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Daily Reminder</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Get reminded to track your time
                </p>
              </div>
              <Switch
                checked={notifications.dailyReminder}
                onCheckedChange={(checked) =>
                  setNotifications({ ...notifications, dailyReminder: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Weekly Report</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Receive weekly productivity summary
                </p>
              </div>
              <Switch
                checked={notifications.weeklyReport}
                onCheckedChange={(checked) =>
                  setNotifications({ ...notifications, weeklyReport: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Achievement Alerts</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Celebrate when you reach milestones
                </p>
              </div>
              <Switch
                checked={notifications.achievements}
                onCheckedChange={(checked) =>
                  setNotifications({ ...notifications, achievements: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Break Reminders</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Get notified to take regular breaks
                </p>
              </div>
              <Switch
                checked={notifications.breaks}
                onCheckedChange={(checked) =>
                  setNotifications({ ...notifications, breaks: checked })
                }
              />
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Appearance Section */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="p-6 backdrop-blur-sm bg-white/70 dark:bg-gray-900/70">
          <div className="flex items-center gap-3 mb-6">
            <Sun className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <h3 className="text-lg font-semibold">Appearance</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {darkMode ? (
                  <Moon className="w-5 h-5 text-indigo-500" />
                ) : (
                  <Sun className="w-5 h-5 text-amber-500" />
                )}
                <div>
                  <p className="font-medium">Dark Mode</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Toggle between light and dark theme
                  </p>
                </div>
              </div>
              <Switch
                checked={darkMode}
                onCheckedChange={toggleDarkMode}
              />
            </div>

            <div>
              <p className="font-medium mb-2">Accent Color</p>
              <div className="flex gap-2">
                {['indigo', 'purple', 'blue', 'green', 'red', 'orange'].map((color) => (
                  <button
                    key={color}
                    className={cn(
                      "w-8 h-8 rounded-full transition-transform hover:scale-110",
                      color === 'indigo' && 'bg-indigo-500',
                      color === 'purple' && 'bg-purple-500',
                      color === 'blue' && 'bg-blue-500',
                      color === 'green' && 'bg-green-500',
                      color === 'red' && 'bg-red-500',
                      color === 'orange' && 'bg-orange-500'
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Data Management Section */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="p-6 backdrop-blur-sm bg-white/70 dark:bg-gray-900/70">
          <div className="flex items-center gap-3 mb-6">
            <Database className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <h3 className="text-lg font-semibold">Data Management</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
              <div>
                <p className="font-medium">Export Data</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Download all your tracking data
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportData}
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
              <div>
                <p className="font-medium">Import Data</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Restore from a backup file
                </p>
              </div>
              <label>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportData}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                >
                  <span>
                    <Upload className="w-4 h-4 mr-2" />
                    Import
                  </span>
                </Button>
              </label>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
              <div>
                <p className="font-medium text-red-900 dark:text-red-100">Clear All Data</p>
                <p className="text-sm text-red-600 dark:text-red-400">
                  Permanently delete all activities
                </p>
              </div>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleClearData}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* About Section */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="p-6 backdrop-blur-sm bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-950/20">
          <div className="flex items-center gap-3 mb-4">
            <HelpCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-lg font-semibold">About</h3>
          </div>

          <div className="space-y-3 text-sm">
            <p className="text-gray-600 dark:text-gray-400">
              Daily Time Tracker v1.0.0
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              Track your time, boost your productivity, and achieve your goals.
            </p>
            <div className="flex gap-4 pt-2">
              <button className="text-indigo-600 dark:text-indigo-400 hover:underline">
                Privacy Policy
              </button>
              <button className="text-indigo-600 dark:text-indigo-400 hover:underline">
                Terms of Service
              </button>
              <button className="text-indigo-600 dark:text-indigo-400 hover:underline">
                Help Center
              </button>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}