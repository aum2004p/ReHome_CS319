import { Link } from 'react-router-dom';
import { MapPin, Users, Trash2, Pencil, AlertCircle, Clock } from 'lucide-react';
import Badge from './ui/Badge';
import type { Request } from '../types';
import {
  CATEGORY_LABELS,
  REQUEST_STATUS_LABELS, REQUEST_STATUS_COLORS,
  URGENCY_LABELS,
  formatDate,
} from '../utils/formatters';
import { useAppStore } from '../store/useAppStore';

const CATEGORY_GRADIENTS: Record<string, { from: string; to: string }> = {
  CLOTHING:        { from: '#7c3aed', to: '#a855f7' },
  FURNITURE:       { from: '#d97706', to: '#f59e0b' },
  ELECTRONICS:     { from: '#0284c7', to: '#38bdf8' },
  BOOKS:           { from: '#059669', to: '#34d399' },
  FOOD:            { from: '#65a30d', to: '#a3e635' },
  TOYS:            { from: '#db2777', to: '#f472b6' },
  MEDICAL:         { from: '#dc2626', to: '#f87171' },
  SCHOOL_SUPPLIES: { from: '#4338ca', to: '#818cf8' },
  HOUSEHOLD:       { from: '#ea580c', to: '#fb923c' },
  OTHER:           { from: '#6b7280', to: '#9ca3af' },
};

const URGENCY_COLORS: Record<number, string> = {
  1: 'bg-gray-100 text-gray-500',
  2: 'bg-orange-100 text-orange-600',
  3: 'bg-red-100 text-red-600',
};

interface Props {
  request: Request;
  onEdit?: (request: Request) => void;
  showActions?: boolean;
}

export default function RequestCard({ request, onEdit, showActions }: Props) {
  const setDeleteTarget = useAppStore((s) => s.setDeleteTarget);
  const grad = CATEGORY_GRADIENTS[request.category] ?? CATEGORY_GRADIENTS.OTHER;

  return (
    <div className="card hover:shadow-card-hover transition-shadow duration-200 flex flex-col group">

      {/* Header */}
      <Link to={`/requests/${request.id}`} className="block rounded-t-2xl overflow-hidden">
        <div
          className="h-28 px-5 py-4 flex flex-col justify-between"
          style={{ background: `linear-gradient(135deg, ${grad.from}, ${grad.to})` }}
        >
          <div className="flex items-center justify-between">
            <span className="bg-white/20 text-white text-xs font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm">
              {CATEGORY_LABELS[request.category]}
            </span>
            {request.urgency >= 2 && (
              <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${URGENCY_COLORS[request.urgency]}`}>
                {request.urgency === 3
                  ? <AlertCircle className="w-3 h-3" />
                  : <Clock className="w-3 h-3" />
                }
                {URGENCY_LABELS[request.urgency]}
              </span>
            )}
          </div>
          <div>
            <p className="text-xs text-white/70 uppercase tracking-wider font-medium">ต้องการ</p>
            <p className="text-2xl font-bold text-white leading-none">
              {request.quantityNeeded}
              <span className="text-sm font-normal ml-1 text-white/80">รายการ</span>
            </p>
          </div>
        </div>
      </Link>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1 gap-2.5">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/requests/${request.id}`}
            className="font-semibold text-gray-900 hover:text-primary-700 text-sm leading-snug line-clamp-2 flex-1 transition">
            {request.title}
          </Link>
          <Badge label={REQUEST_STATUS_LABELS[request.status]} className={REQUEST_STATUS_COLORS[request.status]} />
        </div>

        <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{request.description}</p>

        {request.organization && (
          <div className="flex items-center gap-1.5 text-xs text-primary-700 font-medium">
            <Users className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="line-clamp-1">{request.organization.name}</span>
            {request.organization.verified && <span className="text-blue-500">✓</span>}
          </div>
        )}

        <div className="flex items-center justify-between pt-1 border-t border-gray-50 mt-auto">
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {request.province}</span>
            <span>{formatDate(request.createdAt)}</span>
          </div>

          {showActions && (
            <div className="flex gap-1">
              {onEdit && (
                <button onClick={() => onEdit(request)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition" title="แก้ไข">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={() => setDeleteTarget({ type: 'request', id: request.id, label: `"${request.title}"` })}
                className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition" title="ลบ">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
