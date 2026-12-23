import { BarChart3, CheckCheck, RefreshCw, Sparkles } from 'lucide-react';

function formatTotalTime(seconds) {
  if (seconds < 60) return `${seconds} detik`;
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hours > 0) return `${hours}j ${mins}m`;
  return `${mins}m ${secs}d`;
}

export function DailySummaryCard({ summary, onResetSummary }) {
  const total = summary.totalSeconds || 0;
  const uprightPct = total > 0 ? Math.round((summary.goodSeconds / total) * 100) : 100;
  const slouchSeconds = summary.warningSeconds + summary.poorSeconds;
  const slouchPct = total > 0 ? 100 - uprightPct : 0;

  return (
    <section className="rounded-2xl border border-[#EAE0DF] bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-[#7F1D2C]" />
          <h2 className="text-lg font-bold text-[#23191B]">
            Ringkasan Sesi Harian
          </h2>
        </div>

        <button
          type="button"
          onClick={onResetSummary}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#8C767B] transition hover:text-[#7F1D2C] cursor-pointer"
          title="Mulai ulang statistik hari ini"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="rounded-xl bg-[#FCF9F8] p-3.5 ring-1 ring-[#EFE4E6]">
          <p className="text-xs text-[#6B5A5E]">Total Pantau</p>
          <p className="mt-1 text-lg font-bold text-[#23191B]">
            {formatTotalTime(total)}
          </p>
        </div>

        <div className="rounded-xl bg-emerald-50/75 p-3.5 ring-1 ring-emerald-200/70">
          <p className="text-xs text-emerald-800">Duduk Tegak</p>
          <p className="mt-1 text-lg font-bold text-emerald-700">{uprightPct}%</p>
        </div>

        <div className="rounded-xl bg-[#FDF2F4] p-3.5 ring-1 ring-[#F3C6CF]">
          <p className="text-xs text-[#7F1D2C]">Koreksi Postur</p>
          <p className="mt-1 flex items-center gap-1 text-lg font-bold text-[#7F1D2C]">
            <CheckCheck className="h-4 w-4" />
            <span>{summary.correctionsCount}</span>
          </p>
        </div>
      </div>

      {/* Upright vs Slouch Ratio Bar */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs font-medium text-[#5E4E52]">
          <span>Tegak ({formatTotalTime(summary.goodSeconds)})</span>
          <span>Membungkuk ({formatTotalTime(slouchSeconds)})</span>
        </div>
        <div className="mt-1.5 flex h-2.5 w-full overflow-hidden rounded-full bg-[#F3EAEA]">
          <div
            className="h-full bg-[#10B981] transition-all duration-300"
            style={{ width: `${uprightPct}%` }}
          />
          <div
            className="h-full bg-[#F59E0B] transition-all duration-300"
            style={{ width: `${slouchPct}%` }}
          />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-[#F2E9E9] pt-3 text-xs text-[#6B5A5E]">
        <span className="inline-flex items-center gap-1">
          <Sparkles className="h-3.5 w-3.5 text-[#7F1D2C]" />
          Peregangan selesai hari ini: <strong className="text-[#23191B]">{summary.stretchCompletedCount}x</strong>
        </span>
        <span>Data tersimpan lokal</span>
      </div>
    </section>
  );
}
