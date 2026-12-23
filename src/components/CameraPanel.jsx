import {
  Camera,
  Eye,
  EyeOff,
  SlidersHorizontal,
  ScanFace,
  Shield,
  Sparkles,
  CheckCircle,
} from 'lucide-react';
import { POSTURE_STATUS } from '../utils/postureLogic';

export function CameraPanel({
  videoRef,
  canvasRef,
  cameraState,
  cameraError,
  modelReady,
  privacyMode,
  showSkeleton,
  onTogglePrivacy,
  onToggleSkeleton,
  isCalibrating,
  calibrationCountdown,
  onStartCalibration,
  hasBaseline,
  poseDetected,
  simulationMode,
  onToggleSimulationMode,
  simulatedPosture,
  onChangeSimulatedPosture,
}) {
  return (
    <section className="rounded-2xl border border-[#EAE0DF] bg-white p-6 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-[#23191B]">
            Kamera &amp; Pengaturan Posisi Duduk
          </h2>
          <p className="text-sm text-[#6B5A5E]">
            {simulationMode
              ? 'Simulasi Tanpa Kamera aktif — pilih posisi duduk di bawah untuk menguji.'
              : modelReady
                ? 'Kamera siap membaca posisi kepala dan bahu Anda secara otomatis.'
                : 'Sedang menyiapkan deteksi kamera lokal di browser...'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              poseDetected
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80'
                : 'bg-[#F5EFEF] text-[#6B5A5E]'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                poseDetected ? 'bg-[#10B981] animate-pulse-soft' : 'bg-[#A69297]'
              }`}
            />
            {poseDetected ? 'Wajah & Bahu Terbaca' : 'Mencari Posisi Tubuh...'}
          </span>
        </div>
      </div>

      {/* Video + Canvas Viewport */}
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#E6DADA] bg-[#24161A]">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`h-full w-full -scale-x-100 object-cover transition-opacity duration-200 ${
            privacyMode || simulationMode || cameraState === 'error'
              ? 'opacity-0'
              : 'opacity-100'
          }`}
        />

        <canvas
          ref={canvasRef}
          className={`pointer-events-none absolute inset-0 h-full w-full -scale-x-100 object-cover ${
            privacyMode ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {/* Simulation Backdrop */}
        {simulationMode && !privacyMode && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end bg-gradient-to-b from-[#331B22] to-[#1D1014] pb-4 text-center">
            <span className="rounded-full bg-[#7F1D2C]/45 px-3 py-1 text-xs font-medium text-rose-100 ring-1 ring-rose-300/35">
              Simulasi Garis Postur ({simulatedPosture.toUpperCase()})
            </span>
          </div>
        )}

        {/* Privacy Mode Overlay */}
        {privacyMode && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#231418]/95 p-6 text-center text-white">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#7F1D2C]/40 text-rose-200 ring-1 ring-rose-300/30">
              <Shield className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-semibold">
              Mode Privasi Aktif — Video Disembunyikan
            </p>
            <p className="mt-1 max-w-sm text-xs text-rose-100/80">
              Pemantauan postur tetap berjalan normal di latar belakang tanpa menampilkan wajah Anda di layar.
            </p>
          </div>
        )}

        {/* Camera Error Overlay */}
        {cameraState === 'error' && !simulationMode && !privacyMode && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#231418]/95 p-6 text-center text-white">
            <Camera className="h-9 w-9 text-rose-200/70" />
            <p className="mt-3 max-w-md text-sm font-medium text-rose-50">
              {cameraError}
            </p>
            <button
              type="button"
              onClick={() => onToggleSimulationMode(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#7F1D2C] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#611421] cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>Coba Pakai Simulasi Tanpa Kamera</span>
            </button>
          </div>
        )}

        {/* Calibration 3-second Countdown Overlay */}
        {isCalibrating && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#231418]/80 text-white backdrop-blur-xs">
            <p className="text-xs font-semibold tracking-wider text-rose-200 uppercase">
              Duduk Tegak &amp; Lihat Layar
            </p>
            <div className="mt-2 flex h-20 w-20 items-center justify-center rounded-full border-4 border-rose-300 bg-[#7F1D2C]/90 text-4xl font-extrabold shadow-lg">
              {calibrationCountdown > 0 ? calibrationCountdown : '✓'}
            </div>
            <p className="mt-2 text-xs text-rose-100">
              Mencatat posisi tegak terbaik Anda...
            </p>
          </div>
        )}
      </div>

      {/* First-time clear guidance */}
      {!hasBaseline && !isCalibrating && (
        <div className="mt-3.5 rounded-xl border border-[#F3C6CF] bg-[#FDF2F4] px-4 py-2.5 text-xs text-[#611421]">
          <strong>Mulai di sini:</strong> Duduk dengan posisi tegak yang nyaman,
          lalu tekan tombol <strong>Set Postur Ideal</strong> di sebelah kanan.
        </div>
      )}

      {/* Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onTogglePrivacy}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
              privacyMode
                ? 'border-[#D9A7B2] bg-[#FDF2F4] text-[#7F1D2C]'
                : 'border-[#E6DADA] bg-white text-[#4A3B3F] hover:bg-[#FAF6F6]'
            }`}
          >
            {privacyMode ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            <span>{privacyMode ? 'Tampilkan Video' : 'Sembunyikan Video'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSkeleton}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
              showSkeleton
                ? 'border-[#D9A7B2] bg-[#FDF2F4] text-[#7F1D2C]'
                : 'border-[#E6DADA] bg-white text-[#4A3B3F] hover:bg-[#FAF6F6]'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Garis Postur</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSimulationMode(!simulationMode)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
              simulationMode
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : 'border-[#E6DADA] bg-white text-[#5E4E52] hover:bg-[#FAF6F6]'
            }`}
            title="Uji coba tanpa kamera fisik"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{simulationMode ? 'Matikan Simulasi' : 'Simulasi Tanpa Kamera'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onStartCalibration}
          disabled={isCalibrating || (!poseDetected && !simulationMode)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#7F1D2C] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#611421] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        >
          {hasBaseline ? <CheckCircle className="h-4 w-4" /> : <ScanFace className="h-4 w-4" />}
          <span>{hasBaseline ? 'Atur Ulang Postur Tegak' : 'Set Postur Ideal'}</span>
        </button>
      </div>

      {/* Simulation preset selector when simulation mode is enabled */}
      {simulationMode && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/75 px-4 py-2.5">
          <span className="text-xs font-semibold text-amber-900">
            Coba Ubah Posisi Duduk:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: POSTURE_STATUS.GOOD, label: 'Duduk Tegak (Hijau)' },
              { id: POSTURE_STATUS.WARNING, label: 'Agak Bungkuk (Kuning)' },
              { id: POSTURE_STATUS.POOR, label: 'Bungkuk Parah (Merah)' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeSimulatedPosture(item.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  simulatedPosture === item.id
                    ? 'bg-[#7F1D2C] text-white'
                    : 'bg-white text-[#4A3B3F] ring-1 ring-[#E6DADA] hover:bg-[#FAF6F6]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
