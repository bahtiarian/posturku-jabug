import { useEffect, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import { StretchAnimation } from './StretchAnimation';

const STRETCH_STEPS = [
  {
    type: 'overhead',
    title: '1. Regangkan Lengan ke Atas',
    shortTitle: 'Angkat Lengan',
    duration: 10,
    instruction:
      'Kaitkan kedua jari tangan lalu dorong lurus ke atas kepala sambil menarik napas dalam untuk meregangkan punggung dan bahu.',
  },
  {
    type: 'shoulder',
    title: '2. Putar Bahu ke Belakang',
    shortTitle: 'Putar Bahu',
    duration: 10,
    instruction:
      'Angkat kedua bahu perlahan ke arah telinga lalu putar melingkar ke belakang agar otot pundak yang kaku kembali rileks.',
  },
  {
    type: 'neck',
    title: '3. Miringkan Leher Kiri & Kanan',
    shortTitle: 'Miringkan Leher',
    duration: 10,
    instruction:
      'Miringkan kepala perlahan ke kanan 5 detik lalu ke kiri 5 detik sambil menjaga kedua bahu tetap rileks turun.',
  },
];

const TOTAL_SECONDS = 30;

export function MicroStretchModal({ isOpen, onClose, onCompleted }) {
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [isRunning, setIsRunning] = useState(true);
  const [hasRecorded, setHasRecorded] = useState(false);
  const [selectedStep, setSelectedStep] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setSecondsLeft(TOTAL_SECONDS);
      setIsRunning(true);
      setHasRecorded(false);
      setSelectedStep(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !isRunning || secondsLeft <= 0) return;

    const timer = setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [isOpen, isRunning, secondsLeft]);

  useEffect(() => {
    if (isOpen && secondsLeft === 0 && !hasRecorded) {
      setHasRecorded(true);
      if (onCompleted) onCompleted();
    }
  }, [hasRecorded, isOpen, onCompleted, secondsLeft]);

  if (!isOpen) return null;

  const elapsed = TOTAL_SECONDS - secondsLeft;
  const timerStepIndex = secondsLeft === 0 ? 2 : Math.min(2, Math.floor(elapsed / 10));
  const displayedIndex = selectedStep !== null ? selectedStep : timerStepIndex;
  const activeStep = STRETCH_STEPS[displayedIndex];
  const progressPct = Math.round((elapsed / TOTAL_SECONDS) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231418]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stretch-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EAE0DF] bg-white p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#7F1D2C]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="stretch-modal-title"
                className="text-xl font-bold text-[#23191B]"
              >
                Panduan Peregangan / Stretching (30 Detik)
              </h2>
              <p className="text-sm text-[#6B5A5E]">
                Ikuti animasi 3 gerakan peregangan ringan langsung dari kursi Anda
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#8C767B] transition hover:bg-[#FAF6F6] hover:text-[#23191B] cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Countdown Banner */}
        <div className="mt-4 rounded-xl bg-[#FDF2F4] p-4 ring-1 ring-[#F3C6CF]/70">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[#7F1D2C] uppercase">
              {secondsLeft === 0 ? 'Selesai! Badan Terasa Lebih Rileks' : 'Sisa Waktu Peregangan'}
            </span>
            <span className="text-2xl font-extrabold text-[#7F1D2C]">
              {secondsLeft} detik
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F5D0D8]">
            <div
              className="h-full rounded-full bg-[#7F1D2C] transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Featured Active Animated Movement */}
        <div className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-[#F0D6DC] bg-[#FAF7F5] p-4 sm:grid-cols-12 sm:items-center">
          <div className="overflow-hidden rounded-xl border border-[#EAE0DF] bg-white sm:col-span-6">
            <StretchAnimation type={activeStep.type} />
          </div>

          <div className="sm:col-span-6">
            <span className="inline-flex rounded-full bg-[#7F1D2C] px-2.5 py-0.5 text-xs font-semibold text-white">
              Gerakan {displayedIndex + 1} dari 3 • {activeStep.duration} detik
            </span>
            <h3 className="mt-2 text-lg font-bold text-[#23191B]">
              {activeStep.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5E4E52]">
              {activeStep.instruction}
            </p>
            {selectedStep !== null && (
              <button
                type="button"
                onClick={() => setSelectedStep(null)}
                className="mt-3 text-xs font-semibold text-[#7F1D2C] underline cursor-pointer"
              >
                Kembali ikuti urutan timer otomatis
              </button>
            )}
          </div>
        </div>

        {/* 3 Clickable Step Cards with Mini Animated Previews */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {STRETCH_STEPS.map((step, idx) => {
            const isCurrent = idx === displayedIndex;
            const isDone = secondsLeft === 0 || idx < timerStepIndex;
            return (
              <button
                key={step.title}
                type="button"
                onClick={() => setSelectedStep(idx)}
                className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition cursor-pointer ${
                  isCurrent
                    ? 'border-[#7F1D2C] bg-[#FDF2F4] ring-1 ring-[#7F1D2C]/25'
                    : isDone
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-[#E6DADA] bg-white hover:border-[#D9A7B2]'
                }`}
              >
                <div className="h-12 w-14 shrink-0 overflow-hidden rounded-lg border border-[#EAE0DF] bg-white">
                  <StretchAnimation type={step.type} compact />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-[#23191B]">
                    {idx + 1}. {step.shortTitle}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#6B5A5E]">
                    {isDone ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Selesai
                      </span>
                    ) : (
                      `${step.duration} detik`
                    )}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F2E9E9] pt-4">
          <button
            type="button"
            onClick={() => {
              setSecondsLeft(TOTAL_SECONDS);
              setIsRunning(true);
              setHasRecorded(false);
              setSelectedStep(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DADA] px-3.5 py-2 text-xs font-semibold text-[#5E4E52] transition hover:bg-[#FAF6F6] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Ulangi 30 Detik</span>
          </button>

          <div className="flex items-center gap-2">
            {secondsLeft > 0 && (
              <button
                type="button"
                onClick={() => setIsRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#F3C6CF] bg-[#FDF2F4] px-3.5 py-2 text-xs font-semibold text-[#7F1D2C] transition hover:bg-[#FBE5E9] cursor-pointer"
              >
                {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{isRunning ? 'Jeda Timer' : 'Lanjutkan'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-[#7F1D2C] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#611421] cursor-pointer"
            >
              {secondsLeft === 0 ? 'Kembali Bekerja' : 'Tutup'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
