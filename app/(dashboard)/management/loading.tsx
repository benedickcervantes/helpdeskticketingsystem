import { DashboardPageSkeleton } from '@/lib/ui/DashboardSkeletons';

export default function ManagementLoading() {
  return (
    <div className="min-h-dvh bg-app-gradient py-8">
      <DashboardPageSkeleton tabCount={6} content="executive" />
    </div>
  );
}
