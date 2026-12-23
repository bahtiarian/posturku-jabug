import {
  Bell,
  BellRing,
  PictureInPicture2,
  PlayCircle,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { TOLERANCE_OPTIONS } from '../utils/postureLogic';

export function QuickSettingsPanel({
  settings,
  onUpdateSettings,
  notificationPermission,
  onRequestNotification,
  onTestAlert,
  notifTestHint,
  isFloatingOpen,
  onToggleFloating,
  pipError,
  hasBaseline,
  onResetCalibration,
}) {
  const volumePct = Math.round((settings.soundVolume ?? 0.85) * 100);

  return (
    <section className="rounded-2xl border border-[#EAE0DF] bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-[#23191B]">
          Pengaturan Suara &amp; Notifikasi
        </h2>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onTestAlert(0)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#F3C6CF] bg-[#FDF2F4] px-2.5 py-1 text-xs font-semibold text-[#7F1D2C] transition hover:bg-[#FBE5E9] cursor-pointer"
          >
            <PlayCircle className="h-3.5 w-3.5" />
            <span>Tes Notif</span>
          </button>
          <button
            type="button"
            onClick={() => onTestAlert(5)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E6DADA] bg-white px-2.5 py-1 text-xs font-semibold text-[#4A3B3F] transition hover:bg-[#FAF6F6] cursor-pointer"
            title="Klik lalu pindah ke tab lain dalam 5 detik untuk mencoba notif laptop"
          >
            <span>Tes Pindah Tab (5d)</span>
          </button>
        </div>
      </div>

      {/* Tolerance delay */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-[#3D2E32]">
            Waktu Tunggu Sebelum Peringatan
          </span>
          <span className="text-xs font-semibold text-[#7F1D2C]">
            {settings.toleranceSeconds} detik
          </span>
        </div>
        <p className="mt-0.5 text-xs text-[#6B5A5E]">
          Supaya tidak berbunyi saat Anda menunduk sebentar untuk mencatat.
        </p>
        <div className="mt-2.5 grid grid-cols-4 gap-2">
          {TOLERANCE_OPTIONS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => onUpdateSettings({ toleranceSeconds: sec })}
              className={`rounded-xl border py-2 text-xs font-semibold transition cursor-pointer ${
                settings.toleranceSeconds === sec
                  ? 'border-[#7F1D2C] bg-[#7F1D2C] text-white shadow-xs'
                  : 'border-[#E6DADA] bg-[#FCF9F8] text-[#4A3B3F] hover:border-[#D9A7B2] hover:bg-[#FDF2F4]/60'
              }`}
            >
              {sec} detik
            </button>
          ))}
        </div>
      </div>

      {/* Sound toggle + volume slider */}
      <div className="mt-4 space-y-2.5 border-t border-[#F2E9E9] pt-4">
        <div className="rounded-xl border border-[#EFE4E6] bg-[#FCF9F8] px-3.5 py-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {settings.soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[#7F1D2C]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#9E8B90]" />
              )}
              <div>
                <p className="text-sm font-semibold text-[#23191B]">
                  Suara Peringatan
                </p>
                <p className="text-xs text-[#6B5A5E]">
                  Bunyi bel pengingat saat membungkuk ({volumePct}%)
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={settings.soundEnabled}
              onClick={() =>
                onUpdateSettings({ soundEnabled: !settings.soundEnabled })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                settings.soundEnabled ? 'bg-[#7F1D2C]' : 'bg-[#D6C7CA]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.soundEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {settings.soundEnabled && (
            <div className="mt-2.5 flex items-center gap-3">
              <span className="text-xs text-[#6B5A5E]">Volume</span>
              <input
                type="range"
                min="20"
                max="100"
                step="5"
                value={volumePct}
                onChange={(e) =>
                  onUpdateSettings({
                    soundVolume: Number(e.target.value) / 100,
                  })
                }
                className="h-1.5 w-full cursor-pointer accent-[#7F1D2C]"
                aria-label="Volume suara peringatan"
              />
              <span className="w-9 text-right text-xs font-semibold text-[#7F1D2C]">
                {volumePct}%
              </span>
            </div>
          )}
        </div>

        {/* Browser Notification toggle */}
        <div className="flex items-center justify-between rounded-xl border border-[#EFE4E6] bg-[#FCF9F8] px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            {notificationPermission === 'granted' ? (
              <BellRing className="h-4 w-4 text-[#10B981]" />
            ) : (
              <Bell className="h-4 w-4 text-[#6B5A5E]" />
            )}
            <div>
              <p className="text-sm font-semibold text-[#23191B]">
                Popup Notifikasi Browser
              </p>
              <p className="text-xs text-[#6B5A5E]">
                {notificationPermission === 'granted'
                  ? 'Aktif — pengingat muncul walau pindah tab'
                  : notificationPermission === 'denied'
                    ? 'Diblokir browser — izinkan lewat ikon gembok di address bar'
                    : notificationPermission === 'unsupported'
                      ? 'Browser tidak mendukung notifikasi sistem'
                      : 'Klik Aktifkan agar notif muncul di layar'}
              </p>
            </div>
          </div>

          {notificationPermission !== 'granted' &&
            notificationPermission !== 'unsupported' && (
              <button
                type="button"
                onClick={onRequestNotification}
                className="rounded-lg bg-[#7F1D2C] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#611421] cursor-pointer"
              >
                Aktifkan
              </button>
            )}
          {notificationPermission === 'granted' && (
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              Aktif
            </span>
          )}
        </div>

        {/* Always-on-top Floating Mini Window (Picture-in-Picture) */}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#F3C6CF] bg-[#FDF2F4]/80 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <PictureInPicture2 className="h-4 w-4 shrink-0 text-[#7F1D2C]" />
            <div>
              <p className="text-sm font-semibold text-[#23191B]">
                Jendela Melayang (Selalu di Atas)
              </p>
              <p className="text-xs text-[#6B5A5E]">
                Paling ampuh jika pindah tab / buka Word &amp; notif Windows mati.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleFloating}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              isFloatingOpen
                ? 'border border-[#D9A7B2] bg-white text-[#7F1D2C] hover:bg-[#FDF2F4]'
                : 'bg-[#7F1D2C] text-white hover:bg-[#611421]'
            }`}
          >
            {isFloatingOpen ? 'Tutup' : 'Buka'}
          </button>
        </div>

        {pipError && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
            {pipError}
          </p>
        )}

        {notifTestHint && (
          <p className="rounded-xl border border-[#F3C6CF] bg-[#FDF2F4] px-3 py-2 text-xs leading-relaxed text-[#611421]">
            {notifTestHint}
          </p>
        )}
      </div>

      {hasBaseline && (
        <div className="mt-3 flex justify-end border-t border-[#F2E9E9] pt-3">
          <button
            type="button"
            onClick={onResetCalibration}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B5A5E] transition hover:text-[#7F1D2C] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Ulangi Pengaturan Postur Awal</span>
          </button>
        </div>
      )}
    </section>
  );
}
