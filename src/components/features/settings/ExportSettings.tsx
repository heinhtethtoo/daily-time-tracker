'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useActivitiesStore } from '@/lib/stores/activities-store';
import { exportAsJSON, exportAsCSV, getExportStats } from '@/lib/utils/export-data';
import { Download, FileJson, FileSpreadsheet, Database } from 'lucide-react';

export function ExportSettings() {
  const activities = useActivitiesStore((state) => state.activities);
  const [exporting, setExporting] = useState<'json' | 'csv' | null>(null);

  const stats = getExportStats(activities);

  const handleExportJSON = async () => {
    setExporting('json');
    try {
      exportAsJSON(activities);
      await new Promise((resolve) => setTimeout(resolve, 500));
    } finally {
      setExporting(null);
    }
  };

  const handleExportCSV = async () => {
    setExporting('csv');
    try {
      exportAsCSV(activities);
      await new Promise((resolve) => setTimeout(resolve, 500));
    } finally {
      setExporting(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Download className="w-5 h-5 text-primary" />
          </div>
          <div>
            <CardTitle>Export Data</CardTitle>
            <CardDescription>Download your activity history</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Stats */}
        {activities.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
            <div>
              <div className="text-2xl font-bold text-primary">{stats.totalActivities}</div>
              <div className="text-xs text-muted-foreground">Activities</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary">{stats.totalHours}h</div>
              <div className="text-xs text-muted-foreground">Total Time</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary">{stats.categoriesCount}</div>
              <div className="text-xs text-muted-foreground">Categories</div>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <div className="text-xs font-semibold">Date Range</div>
              <div className="text-[10px] text-muted-foreground">
                {stats.dateRange ? `${stats.dateRange.start} - ${stats.dateRange.end}` : 'N/A'}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Database className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No activities to export yet</p>
            <p className="text-xs mt-1">Start tracking to build your history</p>
          </div>
        )}

        {/* Export Buttons */}
        {activities.length > 0 && (
          <div className="space-y-3">
            <div className="text-sm font-medium text-muted-foreground">Export Format</div>

            {/* JSON Export */}
            <motion.div
              className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 transition-colors"
              whileHover={{ scale: 1.01 }}
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <FileJson className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <div className="font-medium">JSON</div>
                  <div className="text-xs text-muted-foreground">
                    Full data structure, best for backups
                  </div>
                </div>
              </div>
              <Button
                onClick={handleExportJSON}
                disabled={exporting !== null}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                {exporting === 'json' ? (
                  <>
                    <motion.div
                      className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Export
                  </>
                )}
              </Button>
            </motion.div>

            {/* CSV Export */}
            <motion.div
              className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 transition-colors"
              whileHover={{ scale: 1.01 }}
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500/10 rounded-lg">
                  <FileSpreadsheet className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <div className="font-medium">CSV</div>
                  <div className="text-xs text-muted-foreground">
                    Compatible with Excel, Google Sheets
                  </div>
                </div>
              </div>
              <Button
                onClick={handleExportCSV}
                disabled={exporting !== null}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                {exporting === 'csv' ? (
                  <>
                    <motion.div
                      className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Export
                  </>
                )}
              </Button>
            </motion.div>

            {/* Info */}
            <div className="p-3 bg-info/5 border border-info/20 rounded-lg">
              <p className="text-xs text-muted-foreground">
                💡 <strong>Tip:</strong> Export regularly to back up your data. JSON format preserves all
                data fields, while CSV is best for analysis in spreadsheet applications.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
