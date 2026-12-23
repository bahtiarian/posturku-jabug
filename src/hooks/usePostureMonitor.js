import { useCallback, useEffect, useRef, useState } from 'react';
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import {
  ALERT_TYPE,
  computeCalibrationBaseline,
  createInitialMonitorState,
  evaluatePostureFrame,
  extractPostureMetrics,
  POSE_INDICES,
  POSTURE_STATUS,
  stepPostureState,
} from '../utils/postureLogic';
import {
  initNotificationServiceWorker,
  playGentleChime,
  playRecoveryChime,
  playRepeatChime,
  playStretchChime,
  requestNotificationPermission,
  sendPostureNotification,
} from '../utils/audioNotifier';
import {
  createEmptySummary,
  loadBaseline,
  loadDailySummary,
  loadSettings,
  saveBaseline,
  saveDailySummary,
  saveSettings,
} from '../utils/storage';

const MEDIAPIPE_WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm';
const POSE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

const DETECTION_INTERVAL_MS = 125; // ~8 FPS to conserve CPU

function buildSimulatedLandmarks(posturePreset) {
  const pts = Array.from({ length: 13 }, () => ({
    x: 0.5,
    y: 0.5,
    visibility: 0.99,
  }));

  if (posturePreset === POSTURE_STATUS.POOR) {
    pts[POSE_INDICES.NOSE] = { x: 0.5, y: 0.41, visibility: 0.99 };
    pts[POSE_INDICES.LEFT_EAR] = { x: 0.42, y: 0.4, visibility: 0.99 };
    pts[POSE_INDICES.RIGHT_EAR] = { x: 0.58, y: 0.4, visibility: 0.99 };
    pts[POSE_INDICES.LEFT_SHOULDER] = { x: 0.33, y: 0.55, visibility: 0.99 };
    pts[POSE_INDICES.RIGHT_SHOULDER] = { x: 0.67, y: 0.61, visibility: 0.99 };
  } else if (posturePreset === POSTURE_STATUS.WARNING) {
    pts[POSE_INDICES.NOSE] = { x: 0.5, y: 0.32, visibility: 0.99 };
    pts[POSE_INDICES.LEFT_EAR] = { x: 0.42, y: 0.31, visibility: 0.99 };
    pts[POSE_INDICES.RIGHT_EAR] = { x: 0.58, y: 0.31, visibility: 0.99 };
    pts[POSE_INDICES.LEFT_SHOULDER] = { x: 0.34, y: 0.56, visibility: 0.99 };
    pts[POSE_INDICES.RIGHT_SHOULDER] = { x: 0.66, y: 0.57, visibility: 0.99 };
  } else {
    pts[POSE_INDICES.NOSE] = { x: 0.5, y: 0.25, visibility: 0.99 };
    pts[POSE_INDICES.LEFT_EAR] = { x: 0.42, y: 0.24, visibility: 0.99 };
    pts[POSE_INDICES.RIGHT_EAR] = { x: 0.58, y: 0.24, visibility: 0.99 };
    pts[POSE_INDICES.LEFT_SHOULDER] = { x: 0.35, y: 0.56, visibility: 0.99 };
    pts[POSE_INDICES.RIGHT_SHOULDER] = { x: 0.65, y: 0.56, visibility: 0.99 };
  }
  return pts;
}

function drawSkeletonOverlay(canvas, landmarks, status) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!landmarks) return;

  const strokeColor =
    status === POSTURE_STATUS.POOR
      ? '#EF4444'
      : status === POSTURE_STATUS.WARNING
        ? '#F59E0B'
        : '#10B981';

  const w = canvas.width;
  const h = canvas.height;
  const nose = landmarks[POSE_INDICES.NOSE];
  const leftEar = landmarks[POSE_INDICES.LEFT_EAR];
  const rightEar = landmarks[POSE_INDICES.RIGHT_EAR];
  const leftShoulder = landmarks[POSE_INDICES.LEFT_SHOULDER];
  const rightShoulder = landmarks[POSE_INDICES.RIGHT_SHOULDER];

  if (!nose || !leftShoulder || !rightShoulder) return;

  const shoulderMid = {
    x: ((leftShoulder.x + rightShoulder.x) / 2) * w,
    y: ((leftShoulder.y + rightShoulder.y) / 2) * h,
  };
  const nosePt = { x: nose.x * w, y: nose.y * h };
  const lsPt = { x: leftShoulder.x * w, y: leftShoulder.y * h };
  const rsPt = { x: rightShoulder.x * w, y: rightShoulder.y * h };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = 4;
  ctx.strokeStyle = strokeColor;

  // Shoulder alignment line
  ctx.beginPath();
  ctx.moveTo(lsPt.x, lsPt.y);
  ctx.lineTo(rsPt.x, rsPt.y);
  ctx.stroke();

  // Spine/neck reference line
  ctx.beginPath();
  ctx.moveTo(shoulderMid.x, shoulderMid.y);
  ctx.lineTo(nosePt.x, nosePt.y);
  ctx.stroke();

  // Ear to nose lines if visible
  [leftEar, rightEar].forEach((ear) => {
    if (ear && (ear.visibility ?? 1) >= 0.35) {
      ctx.beginPath();
      ctx.moveTo(ear.x * w, ear.y * h);
      ctx.lineTo(nosePt.x, nosePt.y);
      ctx.stroke();
    }
  });

  // Landmark dots
  const keyPoints = [nose, leftEar, rightEar, leftShoulder, rightShoulder];
  keyPoints.forEach((pt) => {
    if (!pt || (pt.visibility ?? 1) < 0.35) return;
    ctx.beginPath();
    ctx.arc(pt.x * w, pt.y * h, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
  });

  ctx.restore();
}

export function usePostureMonitor({ onAutoStretch }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const landmarkerRef = useRef(null);

  const [settings, setSettings] = useState(() => loadSettings());
  const [baseline, setBaseline] = useState(() => loadBaseline());
  const [dailySummary, setDailySummary] = useState(() => loadDailySummary());

  const [cameraState, setCameraState] = useState('initializing'); // initializing | ready | error | simulation
  const [cameraError, setCameraError] = useState('');
  const [modelReady, setModelReady] = useState(false);
  const [isMonitoring, setIsMonitoring] = useState(false);

  const [calibrationCountdown, setCalibrationCountdown] = useState(0);
  const [isCalibrating, setIsCalibrating] = useState(false);

  const [postureStatus, setPostureStatus] = useState(POSTURE_STATUS.GOOD);
  const [postureScore, setPostureScore] = useState(100);
  const [postureReason, setPostureReason] = useState('Postur duduk tegak dan seimbang');
  const [statusDurationMs, setStatusDurationMs] = useState(0);
  const [poorElapsedMs, setPoorElapsedMs] = useState(0);
  const [poseDetected, setPoseDetected] = useState(false);

  const [simulationMode, setSimulationMode] = useState(false);
  const [simulatedPosture, setSimulatedPosture] = useState(POSTURE_STATUS.GOOD);
  const [activeAlert, setActiveAlert] = useState(null);
  const [notifTestHint, setNotifTestHint] = useState('');
  const [notificationPermission, setNotificationPermission] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );

  const monitorStateRef = useRef(createInitialMonitorState());
  const calibrationSamplesRef = useRef([]);
  const isCalibratingRef = useRef(false);
  const lastSummaryTickRef = useRef(Date.now());

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  // Initialize Service Worker for background OS notifications
  useEffect(() => {
    initNotificationServiceWorker();
  }, []);

  // Initialize MediaPipe PoseLandmarker & webcam
  useEffect(() => {
    let active = true;

    async function initVisionAndCamera() {
      try {
        setCameraState('initializing');
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
          audio: false,
        });

        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraState('ready');
      } catch (err) {
        if (!active) return;
        setCameraState('error');
        setCameraError(
          err?.name === 'NotAllowedError'
            ? 'Izin kamera ditolak. Berikan akses webcam atau gunakan Mode Simulasi untuk mencoba.'
            : 'Webcam tidak terdeteksi. Hubungkan kamera atau gunakan Mode Simulasi untuk demo.'
        );
      }

      try {
        const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
        const poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: POSE_MODEL_URL,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        if (!active) {
          poseLandmarker.close();
          return;
        }

        landmarkerRef.current = poseLandmarker;
        setModelReady(true);
      } catch {
        // Fallback to CPU delegate if GPU fails
        try {
          const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
          const poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: POSE_MODEL_URL,
              delegate: 'CPU',
            },
            runningMode: 'VIDEO',
            numPoses: 1,
          });
          if (!active) {
            poseLandmarker.close();
            return;
          }
          landmarkerRef.current = poseLandmarker;
          setModelReady(true);
        } catch {
          if (active) setModelReady(false);
        }
      }
    }

    initVisionAndCamera();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
      }
    };
  }, []);

  // Update browser tab title when an active alert is showing
  useEffect(() => {
    if (!activeAlert) {
      document.title = 'PosturKu — Pemantau Postur Duduk Real-Time';
      return;
    }

    let toggle = false;
    const isStretch = activeAlert.type === ALERT_TYPE.STRETCH;
    const alertTabTitle = isStretch
      ? '🧘 Waktunya Peregangan! — PosturKu'
      : '⚠️ Tegakkan Badan! — PosturKu';
    document.title = alertTabTitle;
    const interval = setInterval(() => {
      toggle = !toggle;
      document.title = toggle
        ? isStretch
          ? 'PosturKu — Istirahat & Stretching 30d'
          : 'PosturKu — Waktunya Duduk Tegak'
        : alertTabTitle;
    }, 1000);

    return () => {
      clearInterval(interval);
      document.title = 'PosturKu — Pemantau Postur Duduk Real-Time';
    };
  }, [activeAlert]);

  const dismissAlert = useCallback(() => {
    setActiveAlert(null);
  }, []);

  const triggerTestAlert = useCallback(
    async (delaySeconds = 0) => {
      let perm =
        typeof window !== 'undefined' && 'Notification' in window
          ? Notification.permission
          : 'unsupported';

      if (perm === 'default') {
        try {
          perm = await requestNotificationPermission();
          setNotificationPermission(perm);
        } catch {
          // Ignore permission errors in restricted contexts
        }
      }

      const fire = () => {
        if (settings.soundEnabled) {
          playGentleChime(settings.soundVolume ?? 0.85);
        }

        const title = 'PosturKu: Ayo Tegakkan Badan!';
        const message =
          'Notifikasi laptop berhasil muncul! Pesan ini tetap terlihat walau Anda sedang membuka tab atau aplikasi lain.';
        const sent =
          perm === 'granted' ? sendPostureNotification(title, message) : false;

        if (sent) {
          setNotifTestHint(
            'Notifikasi laptop sudah dikirim! Jika belum terlihat di pojok kanan bawah Windows, pastikan buka di Chrome/Edge (bukan Simple Browser VS Code) dan mode Jangan Ganggu Windows mati.'
          );
        } else if (perm === 'denied') {
          setNotifTestHint(
            'Izin notifikasi diblokir browser. Klik ikon pengaturan di sebelah URL Chrome/Edge lalu ubah Notifications menjadi Allow.'
          );
        } else {
          setNotifTestHint(
            'Notifikasi laptop tidak tersedia di preview ini. Buka link di Chrome / Edge agar muncul di pojok kanan bawah layar.'
          );
        }

        setActiveAlert({
          id: Date.now(),
          title: 'Contoh Peringatan: Ayo Tegakkan Badan!',
          message,
          isTest: true,
        });
      };

      if (delaySeconds > 0) {
        setNotifTestHint(
          `Timer ${delaySeconds} detik dimulai — silakan pindah ke tab lain atau buka aplikasi lain sekarang untuk melihat notif laptop muncul!`
        );
        setTimeout(fire, delaySeconds * 1000);
      } else {
        fire();
      }
    },
    [settings.soundEnabled, settings.soundVolume]
  );

  // Calibration 3-second countdown
  const startCalibration = useCallback(() => {
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'default'
    ) {
      requestNotificationPermission()
        .then((perm) => setNotificationPermission(perm))
        .catch(() => {});
    }
    calibrationSamplesRef.current = [];
    isCalibratingRef.current = true;
    setIsCalibrating(true);
    setCalibrationCountdown(3);
  }, []);

  useEffect(() => {
    if (!isCalibrating) return;

    if (calibrationCountdown > 0) {
      const timer = setTimeout(() => {
        setCalibrationCountdown((c) => c - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }

    // Countdown finished -> finalize baseline
    isCalibratingRef.current = false;
    setIsCalibrating(false);

    const newBaseline = computeCalibrationBaseline(calibrationSamplesRef.current);
    if (newBaseline) {
      setBaseline(newBaseline);
      saveBaseline(newBaseline);
      monitorStateRef.current = createInitialMonitorState(Date.now());
      lastSummaryTickRef.current = Date.now();
      setPostureStatus(POSTURE_STATUS.GOOD);
      setPostureScore(100);
      setPostureReason('Kalibrasi berhasil! Pemantauan postur aktif.');
      setIsMonitoring(true);
    } else {
      setPostureReason(
        'Wajah & bahu belum terdeteksi selama kalibrasi. Pastikan pencahayaan cukup lalu coba lagi.'
      );
    }
  }, [isCalibrating, calibrationCountdown]);

  // Main detection & evaluation loop (5–10 FPS)
  useEffect(() => {
    let timerId = null;

    function processLandmarks(landmarks, now) {
      const metrics = extractPostureMetrics(landmarks);
      if (!metrics) {
        setPoseDetected(false);
        if (canvasRef.current) {
          drawSkeletonOverlay(canvasRef.current, null, POSTURE_STATUS.GOOD);
        }
        return;
      }

      setPoseDetected(true);

      if (isCalibratingRef.current) {
        calibrationSamplesRef.current.push(metrics);
        if (settings.showSkeleton && canvasRef.current) {
          drawSkeletonOverlay(canvasRef.current, landmarks, POSTURE_STATUS.GOOD);
        }
        return;
      }

      let currentStatusForOverlay = POSTURE_STATUS.GOOD;

      if (isMonitoring && baseline) {
        const evalResult = evaluatePostureFrame(metrics, baseline);
        const stepResult = stepPostureState(
          monitorStateRef.current,
          evalResult.rawStatus,
          now,
          settings.toleranceSeconds
        );

        monitorStateRef.current = stepResult.nextState;
        currentStatusForOverlay = stepResult.nextState.status;

        setPostureStatus(stepResult.nextState.status);
        setPostureScore(evalResult.score);
        setPostureReason(evalResult.reason);
        setStatusDurationMs(now - stepResult.nextState.statusSince);
        setPoorElapsedMs(stepResult.poorElapsedMs);

        if (stepResult.shouldAlert) {
          const volume = settings.soundVolume ?? 0.85;
          let alertTitle = 'PosturKu: Waktunya Tegakkan Badan!';
          let alertMessage = `${evalResult.reason}. Duduk tegak 2 detik untuk menghilangkan peringatan ini.`;

          if (stepResult.alertType === ALERT_TYPE.STRETCH) {
            if (settings.soundEnabled) playStretchChime(volume);
            alertTitle = '🧘 PosturKu: Waktunya Peregangan (Stretching)!';
            alertMessage =
              'Anda sudah terlalu sering membungkuk. Lakukan peregangan leher & bahu selama 30 detik agar otot kembali rileks.';
          } else if (stepResult.alertType === ALERT_TYPE.REPEAT) {
            if (settings.soundEnabled) playRepeatChime(volume);
            alertTitle = `PosturKu: Anda Masih Membungkuk! (Peringatan ke-${stepResult.episodeAlertCount})`;
            alertMessage = `${evalResult.reason}. Posisi duduk belum diperbaiki — segera tegakkan punggung Anda.`;
          } else {
            if (settings.soundEnabled) playGentleChime(volume);
          }

          sendPostureNotification(alertTitle, alertMessage);
          setActiveAlert({
            id: now,
            type: stepResult.alertType,
            title: alertTitle,
            message: alertMessage,
            isTest: false,
          });
        }

        if (stepResult.shouldSuggestStretch && onAutoStretch) {
          onAutoStretch();
        }

        if (stepResult.didRecover) {
          setActiveAlert(null);
          if (settings.soundEnabled) {
            playRecoveryChime(settings.soundVolume ?? 0.85);
          }
          setDailySummary((prev) => {
            const updated = {
              ...prev,
              correctionsCount: prev.correctionsCount + 1,
            };
            saveDailySummary(updated);
            return updated;
          });
        }

        // Accumulate daily time once per second
        if (now - lastSummaryTickRef.current >= 1000) {
          const deltaSec = Math.floor((now - lastSummaryTickRef.current) / 1000);
          lastSummaryTickRef.current += deltaSec * 1000;
          setDailySummary((prev) => {
            const st = stepResult.nextState.status;
            const updated = {
              ...prev,
              totalSeconds: prev.totalSeconds + deltaSec,
              goodSeconds:
                st === POSTURE_STATUS.GOOD ? prev.goodSeconds + deltaSec : prev.goodSeconds,
              warningSeconds:
                st === POSTURE_STATUS.WARNING
                  ? prev.warningSeconds + deltaSec
                  : prev.warningSeconds,
              poorSeconds:
                st === POSTURE_STATUS.POOR ? prev.poorSeconds + deltaSec : prev.poorSeconds,
            };
            saveDailySummary(updated);
            return updated;
          });
        }
      } else {
        lastSummaryTickRef.current = now;
      }

      if (settings.showSkeleton && canvasRef.current) {
        drawSkeletonOverlay(canvasRef.current, landmarks, currentStatusForOverlay);
      } else if (canvasRef.current) {
        drawSkeletonOverlay(canvasRef.current, null, POSTURE_STATUS.GOOD);
      }
    }

    function tick() {
      const now = Date.now();
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (simulationMode) {
        if (canvas && (canvas.width !== 640 || canvas.height !== 480)) {
          canvas.width = 640;
          canvas.height = 480;
        }
        const preset = isCalibratingRef.current ? POSTURE_STATUS.GOOD : simulatedPosture;
        const simLandmarks = buildSimulatedLandmarks(preset);
        processLandmarks(simLandmarks, now);
      } else if (
        video &&
        video.readyState >= 2 &&
        landmarkerRef.current
      ) {
        if (
          canvas &&
          video.videoWidth > 0 &&
          (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight)
        ) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }
        try {
          const result = landmarkerRef.current.detectForVideo(video, performance.now());
          const landmarks = result?.landmarks?.[0] || null;
          processLandmarks(landmarks, now);
        } catch {
          // Ignore transient frame inference errors
        }
      }
    }

    // Use a Web Worker timer when available so background tab throttling
    // does not pause posture monitoring while user works in another tab.
    let worker = null;
    let workerUrl = null;
    if (typeof Worker !== 'undefined') {
      try {
        const blob = new Blob(
          [`setInterval(() => postMessage('tick'), ${DETECTION_INTERVAL_MS});`],
          { type: 'application/javascript' }
        );
        workerUrl = URL.createObjectURL(blob);
        worker = new Worker(workerUrl);
        worker.onmessage = tick;
      } catch {
        worker = null;
      }
    }

    if (!worker) {
      timerId = setInterval(tick, DETECTION_INTERVAL_MS);
    }

    return () => {
      if (worker) {
        worker.terminate();
      }
      if (workerUrl) {
        URL.revokeObjectURL(workerUrl);
      }
      if (timerId) {
        clearInterval(timerId);
      }
    };
  }, [
    baseline,
    isMonitoring,
    onAutoStretch,
    settings.showSkeleton,
    settings.soundEnabled,
    settings.soundVolume,
    settings.toleranceSeconds,
    simulatedPosture,
    simulationMode,
  ]);

  const toggleMonitoring = useCallback(() => {
    setIsMonitoring((prev) => {
      const next = !prev;
      if (next) {
        if (
          typeof window !== 'undefined' &&
          'Notification' in window &&
          Notification.permission === 'default'
        ) {
          requestNotificationPermission()
            .then((perm) => setNotificationPermission(perm))
            .catch(() => {});
        }
        lastSummaryTickRef.current = Date.now();
        monitorStateRef.current = createInitialMonitorState(Date.now());
      } else {
        setActiveAlert(null);
      }
      return next;
    });
  }, []);

  const resetCalibration = useCallback(() => {
    setBaseline(null);
    saveBaseline(null);
    setIsMonitoring(false);
    setPostureStatus(POSTURE_STATUS.GOOD);
    setPostureScore(100);
    setPostureReason('Kalibrasi dihapus. Tekan "Set Postur Ideal" untuk mengatur ulang.');
  }, []);

  const resetDailySummary = useCallback(() => {
    const empty = createEmptySummary();
    setDailySummary(empty);
    saveDailySummary(empty);
  }, []);

  const recordStretchCompleted = useCallback(() => {
    setDailySummary((prev) => {
      const updated = {
        ...prev,
        stretchCompletedCount: prev.stretchCompletedCount + 1,
      };
      saveDailySummary(updated);
      return updated;
    });
  }, []);

  const toggleSimulationMode = useCallback((enabled) => {
    setSimulationMode(enabled);
    if (enabled) {
      setCameraState('simulation');
    } else if (streamRef.current) {
      setCameraState('ready');
    } else {
      setCameraState('error');
    }
  }, []);

  return {
    videoRef,
    canvasRef,
    settings,
    updateSettings,
    baseline,
    dailySummary,
    cameraState,
    cameraError,
    modelReady,
    isMonitoring,
    toggleMonitoring,
    isCalibrating,
    calibrationCountdown,
    startCalibration,
    resetCalibration,
    resetDailySummary,
    recordStretchCompleted,
    postureStatus,
    postureScore,
    postureReason,
    statusDurationMs,
    poorElapsedMs,
    poseDetected,
    simulationMode,
    toggleSimulationMode,
    simulatedPosture,
    setSimulatedPosture,
    activeAlert,
    dismissAlert,
    triggerTestAlert,
    notifTestHint,
    notificationPermission,
    setNotificationPermission,
  };
}
