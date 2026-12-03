import { Link } from 'react-router-dom';
import { Gift, ClipboardList, ArrowLeftRight, TrendingUp, Heart, Users, Package, ArrowRight } from 'lucide-react';
import { useStats } from '../hooks/useStats';
import { StatsSkeleton } from '../components/ui/Skeleton';
import ErrorMessage from '../components/ui/ErrorMessage';
import { CATEGORY_LABELS, CATEGORY_ICONS, formatDate } from '../utils/formatters';

export default function HomePage() {
  const { data: stats, isLoading, isError, refetch } = useStats();

  return (
    <div className="space-y-10">

      {/* ── Hero ── */}
      <section className="relative rounded-3xl overflow-hidden bg-primary-700 px-8 py-12 md:px-14 md:py-16">
        {/* Subtle pattern */}
        <div className="absolute inset-0 opacity-[.07] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />

        <div className="relative max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-white/10 text-primary-100 text-xs font-medium px-3 py-1.5 rounded-full mb-5">
            <Heart className="w-3.5 h-3.5 fill-current" />
            ReHome — ส่งต่อสิ่งของเพื่อผู้ขาดแคลน
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight mb-4">
            สิ่งของที่คุณไม่ใช้<br className="hidden sm:block" />
            อาจเป็นสิ่งที่เขาต้องการ
          </h1>
          <p className="text-primary-200 text-sm leading-relaxed mb-8 max-w-lg">
            เชื่อมผู้บริจาคกับโรงเรียน มูลนิธิ และชุมชนที่ต้องการความช่วยเหลือ
            ผ่านระบบจับคู่ที่ใช้งานง่าย
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/donations" className="inline-flex items-center gap-2 bg-white text-primary-700 font-semibold px-5 py-2.5 rounded-xl text-sm hover:bg-primary-50 transition">
              ดูของบริจาค <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/donations" className="inline-flex items-center gap-2 bg-primary-600 text-white font-semibold px-5 py-2.5 rounded-xl text-sm hover:bg-primary-500 transition border border-primary-500">
              <Gift className="w-4 h-4" /> ลงประกาศบริจาค
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section>
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp className="w-4 h-4 text-primary-600" />
          <h2 className="section-title">ภาพรวมระบบ</h2>
        </div>

        {isLoading && <StatsSkeleton />}
        {isError && <ErrorMessage onRetry={() => refetch()} />}

        {stats && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="card p-5">
                <p className="text-xs text-gray-500 mb-1">สิ่งของบริจาค</p>
                <p className="text-2xl font-bold text-primary-600">{stats.summary.totalDonations}</p>
                <p className="text-xs text-gray-400 mt-1">พร้อมบริจาค {stats.summary.availableDonations}</p>
              </div>
              <div className="card p-5">
                <p className="text-xs text-gray-500 mb-1">รายการความต้องการ</p>
                <p className="text-2xl font-bold text-accent-600">{stats.summary.totalRequests}</p>
                <p className="text-xs text-gray-400 mt-1">เปิดรับ {stats.summary.openRequests}</p>
              </div>
              <div className="card p-5">
                <p className="text-xs text-gray-500 mb-1">ส่งมอบสำเร็จ</p>
                <p className="text-2xl font-bold text-blue-600">{stats.summary.deliveredMatches}</p>
                <p className="text-xs text-gray-400 mt-1">รอดำเนิน {stats.summary.pendingMatches + stats.summary.approvedMatches}</p>
              </div>
              <div className="card p-5">
                <p className="text-xs text-gray-500 mb-1">องค์กรพันธมิตร</p>
                <p className="text-2xl font-bold text-purple-600">{stats.summary.totalOrganizations}</p>
                <p className="text-xs text-gray-400 mt-1">ยืนยันแล้ว {stats.summary.verifiedOrganizations}</p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="card p-5">
                <h3 className="section-title mb-4 flex items-center gap-2">
                  <Gift className="w-4 h-4 text-primary-500" /> ของบริจาคตามประเภท
                </h3>
                <div className="space-y-2.5">
                  {stats.charts.donationsByCategory.slice(0, 6).map(({ category, count }) => {
                    const pct = Math.min(100, (count / stats.summary.totalDonations) * 100);
                    return (
                      <div key={category} className="flex items-center gap-3">
                        <span className="w-5 text-center text-base">{CATEGORY_ICONS[category]}</span>
                        <span className="text-sm text-gray-600 w-28 truncate">{CATEGORY_LABELS[category]}</span>
                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-primary-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-gray-400 w-5 text-right">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="card p-5">
                <h3 className="section-title mb-4 flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-accent-500" /> ความต้องการตามประเภท
                </h3>
                <div className="space-y-2.5">
                  {stats.charts.requestsByCategory.slice(0, 6).map(({ category, count }) => {
                    const pct = Math.min(100, (count / stats.summary.totalRequests) * 100);
                    return (
                      <div key={category} className="flex items-center gap-3">
                        <span className="w-5 text-center text-base">{CATEGORY_ICONS[category]}</span>
                        <span className="text-sm text-gray-600 w-28 truncate">{CATEGORY_LABELS[category]}</span>
                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-accent-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-gray-400 w-5 text-right">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      {/* ── Recent activity ── */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title flex items-center gap-2">
                <Package className="w-4 h-4 text-primary-500" /> บริจาคล่าสุด
              </h3>
              <Link to="/donations" className="text-xs text-primary-600 hover:text-primary-700 transition">ดูทั้งหมด →</Link>
            </div>
            <ul className="divide-y divide-gray-50">
              {stats.recent.donations.map((d) => (
                <li key={d.id} className="py-3 flex items-center gap-3">
                  <span className="text-xl w-7 text-center flex-shrink-0">{CATEGORY_ICONS[d.category]}</span>
                  <div className="flex-1 min-w-0">
                    <Link to={`/donations/${d.id}`} className="text-sm font-medium text-gray-800 hover:text-primary-700 line-clamp-1 transition">
                      {d.title}
                    </Link>
                    <p className="text-xs text-gray-400">{d.province}</p>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">{formatDate(d.createdAt)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title flex items-center gap-2">
                <Users className="w-4 h-4 text-accent-500" /> ความต้องการล่าสุด
              </h3>
              <Link to="/requests" className="text-xs text-accent-600 hover:text-accent-700 transition">ดูทั้งหมด →</Link>
            </div>
            <ul className="divide-y divide-gray-50">
              {stats.recent.requests.map((r) => (
                <li key={r.id} className="py-3 flex items-center gap-3">
                  <span className="text-xl w-7 text-center flex-shrink-0">{CATEGORY_ICONS[r.category]}</span>
                  <div className="flex-1 min-w-0">
                    <Link to={`/requests/${r.id}`} className="text-sm font-medium text-gray-800 hover:text-accent-700 line-clamp-1 transition">
                      {r.title}
                    </Link>
                    <p className="text-xs text-gray-400">{r.province}</p>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">{formatDate(r.createdAt)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ── Quick actions ── */}
      <section>
        <h2 className="section-title mb-4">เริ่มต้นใช้งาน</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { to: '/donations', icon: Gift,          bg: 'bg-primary-50', iconColor: 'text-primary-600', title: 'สิ่งของบริจาค',  desc: 'ลงประกาศและดูของที่มีอยู่' },
            { to: '/requests',  icon: ClipboardList, bg: 'bg-orange-50',  iconColor: 'text-accent-600',  title: 'รายการต้องการ',  desc: 'องค์กรแจ้งสิ่งของที่ต้องการ' },
            { to: '/matches',   icon: ArrowLeftRight, bg: 'bg-blue-50',   iconColor: 'text-blue-600',    title: 'การจับคู่',       desc: 'ติดตามและยืนยันการส่งมอบ' },
          ].map(({ to, icon: Icon, bg, iconColor, title, desc }) => (
            <Link key={to} to={to}
              className="card p-5 flex items-center gap-4 hover:shadow-card-hover transition-shadow group">
              <div className={`w-11 h-11 rounded-2xl ${bg} flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-5 h-5 ${iconColor}`} />
              </div>
              <div>
                <p className="font-semibold text-gray-800 group-hover:text-primary-700 transition">{title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-300 ml-auto group-hover:text-primary-500 transition" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
