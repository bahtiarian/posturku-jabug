import { ShieldCheck, Play, Pause, Sparkles, PictureInPicture2 } from 'lucide-react';

export function Header({
  isMonitoring,
  hasBaseline,
  onToggleMonitoring,
  onOpenStretch,
  isFloatingOpen,
  onToggleFloating,
}) {
  return (
    <header className="sticky top-0 z-30 border-t-4 border-t-[#7F1D2C] border-b border-[#EAE0DF] bg-white/95 shadow-2xs backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#8F2132] to-[#611421] text-white shadow-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-6 w-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="5.5" r="2.5" />
              <path d="M12 8v7" />
              <path d="M7.5 11.5C9 10.5 15 10.5 16.5 11.5" />
              <path d="M9 19l3-4 3 4" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold tracking-tight text-[#23191B] sm:text-2xl">
                PosturKu
              </h1>
              <span className="hidden rounded-full bg-[#FDF2F4] px-3 py-0.5 text-xs font-semibold text-[#7F1D2C] ring-1 ring-[#F3C6CF] sm:inline-flex">
                Pengingat Duduk Sehat
              </span>
            </div>
            <p className="text-xs text-[#6B5A5E] sm:text-sm">
              Bantu jaga leher &amp; punggung saat belajar atau bekerja di laptop
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/90 px-3 py-1.5 text-xs font-medium text-emerald-800"
            title="Video webcam tidak direkam atau dikirim ke server mana pun"
          >
            <ShieldCheck className="h-4 w-4 text-[#10B981]" />
            <span>100% Diproses Lokal di Browser</span>
          </div>

          <button
            type="button"
            onClick={onToggleFloating}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold shadow-2xs transition cursor-pointer ${
              isFloatingOpen
                ? 'border-[#7F1D2C] bg-[#FDF2F4] text-[#7F1D2C]'
                : 'border-[#E6DADA] bg-white text-[#23191B] hover:border-[#D9A7B2] hover:bg-[#FDF2F4]/70 hover:text-[#7F1D2C]'
            }`}
            title="Buka jendela kecil yang selalu terlihat di atas tab atau aplikasi lain"
          >
            <PictureInPicture2 className="h-4 w-4 text-[#7F1D2C]" />
            <span>{isFloatingOpen ? 'Tutup Melayang' : 'Jendela Melayang'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenStretch}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DADA] bg-white px-3.5 py-2 text-sm font-semibold text-[#23191B] shadow-2xs transition hover:border-[#D9A7B2] hover:bg-[#FDF2F4]/70 hover:text-[#7F1D2C] cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-[#7F1D2C]" />
            <span>Peregangan 30d</span>
          </button>

          <button
            type="button"
            onClick={onToggleMonitoring}
            disabled={!hasBaseline && !isMonitoring}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-sm transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
              isMonitoring
                ? 'bg-[#3D2E32] hover:bg-[#2B2023]'
                : 'bg-[#7F1D2C] hover:bg-[#611421]'
            }`}
          >
            {isMonitoring ? (
              <>
                <Pause className="h-4 w-4" />
                <span>Jeda Pantau</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                <span>Mulai Pantau</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
