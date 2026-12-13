import { DashboardPageSkeleton } from '@/lib/ui/DashboardSkeletons';

export default function DashboardLoading() {
  return (
    <div className="min-h-dvh bg-app-gradient py-8">
      <DashboardPageSkeleton />
    </div>
  );
}
