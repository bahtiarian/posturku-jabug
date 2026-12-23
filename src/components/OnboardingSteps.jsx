import { CheckCircle2 } from 'lucide-react';

export function OnboardingSteps({
  hasBaseline,
  notificationGranted,
  isMonitoring,
  onStartCalibration,
  onRequestNotification,
  canCalibrate,
}) {
  const steps = [
    {
      num: '1',
      title: 'Duduk Tegak & Set Postur',
      desc: 'Tekan tombol "Set Postur Ideal" sekali saja di awal.',
      done: hasBaseline,
      actionLabel: hasBaseline ? null : 'Set Sekarang',
      onAction: onStartCalibration,
      disabled: !canCalibrate,
    },
    {
      num: '2',
      title: 'Aktifkan Popup Notifikasi',
      desc: 'Agar pengingat tetap muncul saat Anda buka aplikasi lain.',
      done: notificationGranted,
      actionLabel: notificationGranted ? null : 'Aktifkan',
      onAction: onRequestNotification,
      disabled: false,
    },
    {
      num: '3',
      title: 'Kerja Seperti Biasa',
      desc: isMonitoring
        ? 'Pemantauan aktif! Suara & notif muncul otomatis bila membungkuk.'
        : 'Setelah langkah 1 selesai, pemantauan berjalan otomatis.',
      done: hasBaseline && isMonitoring,
      actionLabel: null,
    },
  ];

  return (
    <section className="mb-7 rounded-2xl border border-[#F0D6DC] bg-white p-5 shadow-xs">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[#23191B]">
          Cara Pakai Singkat (3 Langkah Mudah)
        </h2>
        <span className="rounded-full bg-[#FDF2F4] px-3 py-0.5 text-xs font-semibold text-[#7F1D2C]">
          {hasBaseline && isMonitoring
            ? 'Semua siap — Anda bisa fokus bekerja!'
            : 'Ikuti langkah berikut untuk mulai'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {steps.map((step) => (
          <div
            key={step.num}
            className={`flex items-start gap-3 rounded-xl border p-3.5 transition ${
              step.done
                ? 'border-emerald-200 bg-emerald-50/50'
                : 'border-[#EFE4E6] bg-[#FCF9F8]'
            }`}
          >
            {step.done ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#10B981]" />
            ) : (
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#7F1D2C] text-xs font-bold text-white">
                {step.num}
              </span>
            )}

            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#23191B]">{step.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#6B5A5E]">
                {step.desc}
              </p>
              {step.actionLabel && (
                <button
                  type="button"
                  onClick={step.onAction}
                  disabled={step.disabled}
                  className="mt-2.5 rounded-lg bg-[#7F1D2C] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#611421] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {step.actionLabel}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
