import { useCallback, useState } from 'react';
import { Header } from './components/Header';
import { CameraPanel } from './components/CameraPanel';
import { PostureStatusCard } from './components/PostureStatusCard';
import { QuickSettingsPanel } from './components/QuickSettingsPanel';
import { DailySummaryCard } from './components/DailySummaryCard';
import { MicroStretchModal } from './components/MicroStretchModal';
import { AlertBanner } from './components/AlertBanner';
import { OnboardingSteps } from './components/OnboardingSteps';
import { FloatingPostureCard } from './components/FloatingPostureCard';
import { usePostureMonitor } from './hooks/usePostureMonitor';
import { useFloatingMonitor } from './hooks/useFloatingMonitor';
import { requestNotificationPermission } from './utils/audioNotifier';

export function App() {
  const [isStretchOpen, setIsStretchOpen] = useState(false);

  const handleAutoStretch = useCallback(() => {
    setIsStretchOpen(true);
  }, []);

  const monitor = usePostureMonitor({
    onAutoStretch: handleAutoStretch,
  });

  const floating = useFloatingMonitor();

  const handleRequestNotification = useCallback(async () => {
    const result = await requestNotificationPermission();
    monitor.setNotificationPermission(result);
  }, [monitor]);

  return (
    <div className="min-h-screen bg-[#FAF7F5] text-[#23191B]">
      <Header
        isMonitoring={monitor.isMonitoring}
        hasBaseline={Boolean(monitor.baseline)}
        onToggleMonitoring={monitor.toggleMonitoring}
        onOpenStretch={() => setIsStretchOpen(true)}
        isFloatingOpen={floating.isFloatingOpen}
        onToggleFloating={floating.toggleFloatingWindow}
      />

      <main className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8">
        <OnboardingSteps
          hasBaseline={Boolean(monitor.baseline)}
          notificationGranted={monitor.notificationPermission === 'granted'}
          isMonitoring={monitor.isMonitoring}
          onStartCalibration={monitor.startCalibration}
          onRequestNotification={handleRequestNotification}
          canCalibrate={
            !monitor.isCalibrating &&
            (monitor.poseDetected || monitor.simulationMode)
          }
        />

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
          {/* Left column: Camera & Calibration + Daily Summary */}
          <div className="space-y-7 lg:col-span-7">
            <CameraPanel
              videoRef={monitor.videoRef}
              canvasRef={monitor.canvasRef}
              cameraState={monitor.cameraState}
              cameraError={monitor.cameraError}
              modelReady={monitor.modelReady}
              privacyMode={monitor.settings.privacyMode}
              showSkeleton={monitor.settings.showSkeleton}
              onTogglePrivacy={() =>
                monitor.updateSettings({
                  privacyMode: !monitor.settings.privacyMode,
                })
              }
              onToggleSkeleton={() =>
                monitor.updateSettings({
                  showSkeleton: !monitor.settings.showSkeleton,
                })
              }
              isCalibrating={monitor.isCalibrating}
              calibrationCountdown={monitor.calibrationCountdown}
              onStartCalibration={monitor.startCalibration}
              hasBaseline={Boolean(monitor.baseline)}
              poseDetected={monitor.poseDetected}
              simulationMode={monitor.simulationMode}
              onToggleSimulationMode={monitor.toggleSimulationMode}
              simulatedPosture={monitor.simulatedPosture}
              onChangeSimulatedPosture={monitor.setSimulatedPosture}
            />

            <DailySummaryCard
              summary={monitor.dailySummary}
              onResetSummary={monitor.resetDailySummary}
            />
          </div>

          {/* Right column: Real-time Status + Quick Settings */}
          <div className="space-y-7 lg:col-span-5">
            <PostureStatusCard
              status={monitor.postureStatus}
              score={monitor.postureScore}
              reason={monitor.postureReason}
              statusDurationMs={monitor.statusDurationMs}
              poorElapsedMs={monitor.poorElapsedMs}
              toleranceSeconds={monitor.settings.toleranceSeconds}
              isMonitoring={monitor.isMonitoring}
              hasBaseline={Boolean(monitor.baseline)}
            />

            <QuickSettingsPanel
              settings={monitor.settings}
              onUpdateSettings={monitor.updateSettings}
              notificationPermission={monitor.notificationPermission}
              onRequestNotification={handleRequestNotification}
              onTestAlert={monitor.triggerTestAlert}
              notifTestHint={monitor.notifTestHint}
              isFloatingOpen={floating.isFloatingOpen}
              onToggleFloating={floating.toggleFloatingWindow}
              pipError={floating.pipError}
              hasBaseline={Boolean(monitor.baseline)}
              onResetCalibration={monitor.resetCalibration}
            />
          </div>
        </div>
      </main>

      <AlertBanner
        alert={monitor.activeAlert}
        onDismiss={monitor.dismissAlert}
        onOpenStretch={() => setIsStretchOpen(true)}
      />

      <FloatingPostureCard
        container={floating.pipContainer}
        status={monitor.postureStatus}
        score={monitor.postureScore}
        reason={monitor.postureReason}
        isMonitoring={monitor.isMonitoring}
        hasBaseline={Boolean(monitor.baseline)}
        activeAlert={monitor.activeAlert}
        onDismissAlert={monitor.dismissAlert}
        onOpenStretch={() => setIsStretchOpen(true)}
      />

      <MicroStretchModal
        isOpen={isStretchOpen}
        onClose={() => setIsStretchOpen(false)}
        onCompleted={monitor.recordStretchCompleted}
      />
    </div>
  );
}

export default App;
