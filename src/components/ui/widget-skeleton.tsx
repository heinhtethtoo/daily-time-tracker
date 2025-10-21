import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function FocusWidgetSkeleton() {
  return (
    <Card className="overflow-hidden border-2">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-6 w-12 rounded-full" />
        </div>
      </CardHeader>
      <CardContent>
        {/* Circular Progress Skeleton */}
        <div className="flex flex-col items-center py-6">
          <Skeleton className="w-40 h-40 rounded-full" />
          <Skeleton className="h-4 w-24 mt-4" />
        </div>

        <div className="border-t my-4" />

        {/* Breakdown Skeletons */}
        <div className="space-y-3">
          <Skeleton className="h-3 w-20" />
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-1">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-12" />
              </div>
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function StreakCardSkeleton() {
  return (
    <Card className="overflow-hidden border-2">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center py-6">
          <div className="flex flex-col items-center">
            <Skeleton className="w-20 h-20 rounded-full mb-3" />
            <Skeleton className="h-12 w-16" />
            <Skeleton className="h-4 w-12 mt-1" />
          </div>
        </div>
        <Skeleton className="h-4 w-full mb-4" />
        <div className="border-t my-4" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-20 rounded-lg" />
          <Skeleton className="h-20 rounded-lg" />
        </div>
      </CardContent>
    </Card>
  );
}

export function WeeklyChartSkeleton() {
  return (
    <Card className="overflow-hidden border-2">
      <CardHeader>
        <Skeleton className="h-5 w-24" />
      </CardHeader>
      <CardContent>
        {/* Bar Chart Skeleton */}
        <div className="flex items-end justify-between gap-2 h-48">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-2">
              <Skeleton className="h-4 w-8" />
              <Skeleton
                className="w-full rounded-lg"
                style={{ height: `${Math.random() * 60 + 20}%` }}
              />
              <Skeleton className="h-3 w-8" />
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t flex justify-between">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-32" />
        </div>
      </CardContent>
    </Card>
  );
}

export function FocusInsightsSkeleton() {
  return (
    <Card className="overflow-hidden border-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-5 w-16" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-center mb-6 pb-6 border-b">
          <Skeleton className="h-14 w-24 mx-auto mb-2" />
          <Skeleton className="h-4 w-20 mx-auto" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-4 border rounded-lg">
              <div className="flex items-start gap-3 mb-3">
                <Skeleton className="w-10 h-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-4 w-12" />
              </div>
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </div>

        <Skeleton className="h-16 w-full mt-6 rounded-lg" />
      </CardContent>
    </Card>
  );
}
