import { DashboardPageSkeleton } from '@/lib/ui/DashboardSkeletons';

export default function UserLoading() {
  return (
    <div className="min-h-dvh bg-app-gradient py-8">
      <DashboardPageSkeleton tabCount={3} content="tickets" />
    </div>
  );
}
