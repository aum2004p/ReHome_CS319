import { Link } from 'react-router-dom';
import { MapPin, Pencil, Trash2 } from 'lucide-react';
import Badge from './ui/Badge';
import type { Donation } from '../types';
import {
  CATEGORY_LABELS, CATEGORY_ICONS,
  DONATION_STATUS_LABELS, DONATION_STATUS_COLORS,
  formatDate,
} from '../utils/formatters';
import { useAppStore } from '../store/useAppStore';

interface Props {
  donation: Donation;
  onEdit?: (donation: Donation) => void;
  showActions?: boolean;
}

export default function DonationCard({ donation, onEdit, showActions }: Props) {
  const setDeleteTarget = useAppStore((s) => s.setDeleteTarget);

  return (
    <div className="card hover:shadow-card-hover transition-shadow duration-200 flex flex-col group">

      {/* Thumbnail */}
      <Link to={`/donations/${donation.id}`} className="block overflow-hidden rounded-t-2xl">
        {donation.imageUrl ? (
          <img
            src={donation.imageUrl}
            alt={donation.title}
            className="w-full h-44 object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />
        ) : (
          <div className="h-44 bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center">
            <span className="text-5xl opacity-70">{CATEGORY_ICONS[donation.category]}</span>
          </div>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1 gap-2.5">
        {/* Title + badge */}
        <div className="flex items-start justify-between gap-2">
          <Link to={`/donations/${donation.id}`}
            className="font-semibold text-gray-900 hover:text-primary-700 leading-snug line-clamp-2 transition text-sm flex-1">
            {donation.title}
          </Link>
          <Badge label={DONATION_STATUS_LABELS[donation.status]} className={DONATION_STATUS_COLORS[donation.status]} />
        </div>

        <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{donation.description}</p>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400 mt-auto pt-1">
          <span>{CATEGORY_ICONS[donation.category]} {CATEGORY_LABELS[donation.category]}</span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" /> {donation.province}
          </span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-1 border-t border-gray-50">
          <span className="text-xs text-gray-400">{formatDate(donation.createdAt)}</span>
          {showActions && (
            <div className="flex gap-1">
              {onEdit && (
                <button onClick={() => onEdit(donation)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition" title="แก้ไข">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={() => setDeleteTarget({ type: 'donation', id: donation.id, label: `"${donation.title}"` })}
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
