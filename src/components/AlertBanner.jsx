import { BellRing, Sparkles, X } from 'lucide-react';
import { ALERT_TYPE } from '../utils/postureLogic';

export function AlertBanner({ alert, onDismiss, onOpenStretch }) {
  if (!alert) return null;

  const isStretch = alert.type === ALERT_TYPE.STRETCH;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-xl rounded-2xl border-2 bg-white p-4 shadow-2xl sm:top-20 sm:right-6 sm:bottom-auto sm:left-auto sm:w-[460px] ${
        isStretch ? 'border-amber-400' : 'border-red-400'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            isStretch
              ? 'bg-amber-100 text-amber-700'
              : 'bg-red-100 text-[#EF4444]'
          }`}
        >
          {isStretch ? (
            <Sparkles className="h-5 w-5 animate-bounce" />
          ) : (
            <BellRing className="h-5 w-5 animate-bounce" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`text-sm font-bold ${
                isStretch ? 'text-amber-800' : 'text-red-700'
              }`}
            >
              {alert.title}
            </h3>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Tutup peringatan"
              className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {alert.message}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onDismiss();
                onOpenStretch();
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition cursor-pointer ${
                isStretch
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-[#7F1D2C] hover:bg-[#611421]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isStretch ? 'Mulai Stretching 30 Detik' : 'Peregangan 30 Detik'}</span>
            </button>

            <button
              type="button"
              onClick={onDismiss}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
            >
              {isStretch ? 'Nanti Dulu' : 'Saya Sudah Tegak'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
