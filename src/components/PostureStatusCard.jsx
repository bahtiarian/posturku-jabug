import { CheckCircle2, AlertTriangle, AlertOctagon, Clock, Activity } from 'lucide-react';
import { POSTURE_STATUS } from '../utils/postureLogic';

function formatDuration(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins === 0) return `${secs} detik`;
  return `${mins}m ${String(secs).padStart(2, '0')}d`;
}

const STATUS_META = {
  [POSTURE_STATUS.IDLE]: {
    label: 'Menunggu Mulai',
    badgeBg: 'bg-[#F5EFEF] text-[#5E4E52] border-[#E6DADA]',
    ringColor: 'border-[#EAE0DF]',
    barColor: 'bg-[#B5A3A7]',
    icon: Activity,
  },
  [POSTURE_STATUS.GOOD]: {
    label: 'Postur Bagus — Pertahankan!',
    badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    ringColor: 'border-emerald-200',
    barColor: 'bg-[#10B981]',
    icon: CheckCircle2,
  },
  [POSTURE_STATUS.WARNING]: {
    label: 'Mulai Membungkuk',
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
    ringColor: 'border-amber-300',
    barColor: 'bg-[#F59E0B]',
    icon: AlertTriangle,
  },
  [POSTURE_STATUS.POOR]: {
    label: 'Terlalu Membungkuk! Tegakkan Badan',
    badgeBg: 'bg-red-50 text-red-800 border-red-200',
    ringColor: 'border-red-300',
    barColor: 'bg-[#DC2626]',
    icon: AlertOctagon,
  },
};

export function PostureStatusCard({
  status,
  score,
  reason,
  statusDurationMs,
  poorElapsedMs,
  toleranceSeconds,
  isMonitoring,
  hasBaseline,
}) {
  const activeStatus = isMonitoring ? status : POSTURE_STATUS.IDLE;
  const meta = STATUS_META[activeStatus] || STATUS_META[POSTURE_STATUS.IDLE];
  const Icon = meta.icon;

  const toleranceMs = toleranceSeconds * 1000;
  const debounceProgress =
    activeStatus === POSTURE_STATUS.POOR && toleranceMs > 0
      ? Math.min(100, Math.round((poorElapsedMs / toleranceMs) * 100))
      : 0;

  return (
    <section
      className={`rounded-2xl border bg-white p-6 shadow-xs transition-colors ${meta.ringColor}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#8C767B] uppercase">
            Kondisi Duduk Saat Ini
          </p>
          <div className="mt-2.5 flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-base font-bold ${meta.badgeBg}`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{meta.label}</span>
            </span>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium text-[#8C767B]">Nilai Postur</p>
          <p className="mt-0.5 text-4xl font-extrabold tracking-tight text-[#23191B]">
            {hasBaseline ? `${score}%` : '--'}
          </p>
        </div>
      </div>

      {/* Score progress bar */}
      <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#F3EAEA]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${meta.barColor}`}
          style={{ width: `${hasBaseline ? score : 0}%` }}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="font-medium text-[#5E4E52]">
          {!hasBaseline
            ? 'Klik "Set Postur Ideal" pada panel kamera untuk memulai.'
            : !isMonitoring
              ? 'Pemantauan sedang dijeda. Klik "Mulai Pantau" di kanan atas.'
              : reason}
        </p>

        <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#FAF6F6] px-2.5 py-1 text-xs font-semibold text-[#5E4E52] ring-1 ring-[#EFE4E6]">
          <Clock className="h-3.5 w-3.5 text-[#8C767B]" />
          <span>Durasi: {isMonitoring ? formatDuration(statusDurationMs) : '0 detik'}</span>
        </div>
      </div>

      {activeStatus === POSTURE_STATUS.POOR && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50/75 p-3">
          <div className="flex items-center justify-between text-xs font-semibold text-red-800">
            <span>Menuju bunyi peringatan ({toleranceSeconds} detik)</span>
            <span>{debounceProgress}%</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-red-100">
            <div
              className="h-full rounded-full bg-[#DC2626] transition-all duration-150"
              style={{ width: `${debounceProgress}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-red-700">
            Tegakkan punggung selama 2 detik agar indikator kembali hijau.
          </p>
        </div>
      )}
    </section>
  );
}
