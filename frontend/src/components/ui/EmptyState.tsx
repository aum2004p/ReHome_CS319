import { PackageOpen } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

export default function EmptyState({
  title = 'ไม่พบข้อมูล',
  description = 'ยังไม่มีข้อมูลในขณะนี้',
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-1">
        <PackageOpen className="w-7 h-7 text-gray-400" />
      </div>
      <h3 className="font-semibold text-gray-700 text-sm">{title}</h3>
      <p className="text-xs text-gray-400 max-w-xs leading-relaxed">{description}</p>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
