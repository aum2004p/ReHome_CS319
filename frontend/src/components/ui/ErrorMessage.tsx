import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorMessageProps {
  message?: string;
  onRetry?: () => void;
}

export default function ErrorMessage({
  message = 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง',
  onRetry,
}: ErrorMessageProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      <AlertCircle className="w-10 h-10 text-red-400" />
      <p className="text-gray-600 text-sm max-w-xs">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary mt-1">
          <RefreshCw className="w-4 h-4" />
          ลองใหม่
        </button>
      )}
    </div>
  );
}
