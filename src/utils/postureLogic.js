/**
 * Core posture detection & debounce state machine for PosturKu.
 * Uses MediaPipe Pose Landmarker indices:
 * - 0: Nose
 * - 7: Left Ear, 8: Right Ear
 * - 11: Left Shoulder, 12: Right Shoulder
 */

export const POSE_INDICES = {
  NOSE: 0,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
};

export const POSTURE_STATUS = {
  IDLE: 'idle',
  GOOD: 'good',
  WARNING: 'warning',
  POOR: 'poor',
};

export const TOLERANCE_OPTIONS = [10, 12, 15, 30];
export const DEFAULT_TOLERANCE_SECONDS = 12;
export const RECOVERY_HOLD_MS = 2000;
export const REPEAT_ALERT_INTERVAL_MS = 10000;
export const ALERT_COOLDOWN_MS = REPEAT_ALERT_INTERVAL_MS;
export const STRETCH_ALERT_THRESHOLD = 3;

export const ALERT_TYPE = {
  NONE: 'none',
  INITIAL: 'initial',
  REPEAT: 'repeat',
  STRETCH: 'stretch',
};

/**
 * Extracts normalized vertical head-to-shoulder distance and shoulder tilt
 * from MediaPipe 33-point pose landmarks.
 *
 * @param {Array<{x: number, y: number, z?: number, visibility?: number}>} landmarks
 * @returns {{
 *   neckY: number,
 *   shoulderTilt: number,
 *   shoulderWidth: number,
 *   neckRatio: number,
 *   headPoint: {x: number, y: number},
 *   shoulderMid: {x: number, y: number},
 *   confidence: number
 * } | null}
 */
export function extractPostureMetrics(landmarks) {
  if (!Array.isArray(landmarks) || landmarks.length < 13) {
    return null;
  }

  const nose = landmarks[POSE_INDICES.NOSE];
  const leftEar = landmarks[POSE_INDICES.LEFT_EAR];
  const rightEar = landmarks[POSE_INDICES.RIGHT_EAR];
  const leftShoulder = landmarks[POSE_INDICES.LEFT_SHOULDER];
  const rightShoulder = landmarks[POSE_INDICES.RIGHT_SHOULDER];

  if (!nose || !leftShoulder || !rightShoulder) {
    return null;
  }

  const minVis = 0.35;
  const shoulderVis = Math.min(
    leftShoulder.visibility ?? 1,
    rightShoulder.visibility ?? 1
  );
  if (shoulderVis < minVis) {
    return null;
  }

  // Blend available ear landmarks with nose for stable head anchor
  const earPoints = [leftEar, rightEar].filter(
    (pt) => pt && (pt.visibility ?? 1) >= minVis
  );

  let headX = nose.x;
  let headY = nose.y;

  if (earPoints.length === 2) {
    const earMidX = (earPoints[0].x + earPoints[1].x) / 2;
    const earMidY = (earPoints[0].y + earPoints[1].y) / 2;
    headX = earMidX * 0.7 + nose.x * 0.3;
    headY = earMidY * 0.7 + nose.y * 0.3;
  } else if (earPoints.length === 1) {
    headX = earPoints[0].x * 0.5 + nose.x * 0.5;
    headY = earPoints[0].y * 0.5 + nose.y * 0.5;
  }

  const shoulderMidX = (leftShoulder.x + rightShoulder.x) / 2;
  const shoulderMidY = (leftShoulder.y + rightShoulder.y) / 2;
  const shoulderWidth = Math.max(
    Math.abs(leftShoulder.x - rightShoulder.x),
    0.08
  );

  const neckY = shoulderMidY - headY;
  const shoulderTilt = Math.abs(leftShoulder.y - rightShoulder.y);
  const neckRatio = neckY / shoulderWidth;

  return {
    neckY,
    shoulderTilt,
    shoulderWidth,
    neckRatio,
    headPoint: { x: headX, y: headY },
    shoulderMid: { x: shoulderMidX, y: shoulderMidY },
    confidence: shoulderVis,
  };
}

/**
 * Averages collected calibration samples into a baseline profile.
 *
 * @param {Array<{neckY: number, shoulderTilt: number, neckRatio: number}>} samples
 * @returns {{
 *   baseline_neck_y: number,
 *   baseline_shoulder_tilt: number,
 *   baseline_neck_ratio: number,
 *   calibratedAt: string
 * } | null}
 */
export function computeCalibrationBaseline(samples) {
  if (!Array.isArray(samples) || samples.length === 0) {
    return null;
  }

  const sum = samples.reduce(
    (acc, sample) => ({
      neckY: acc.neckY + sample.neckY,
      shoulderTilt: acc.shoulderTilt + sample.shoulderTilt,
      neckRatio: acc.neckRatio + (sample.neckRatio ?? 0),
    }),
    { neckY: 0, shoulderTilt: 0, neckRatio: 0 }
  );

  const count = samples.length;
  return {
    baseline_neck_y: Number((sum.neckY / count).toFixed(5)),
    baseline_shoulder_tilt: Number((sum.shoulderTilt / count).toFixed(5)),
    baseline_neck_ratio: Number((sum.neckRatio / count).toFixed(5)),
    calibratedAt: new Date().toISOString(),
  };
}

/**
 * Evaluates current posture metrics against the calibrated baseline.
 *
 * @param {{neckY: number, shoulderTilt: number, neckRatio?: number}} current
 * @param {{baseline_neck_y: number, baseline_shoulder_tilt: number, baseline_neck_ratio?: number}} baseline
 * @returns {{
 *   rawStatus: 'good' | 'warning' | 'poor',
 *   score: number,
 *   reason: string,
 *   neckShrinkPct: number,
 *   tiltDelta: number
 * }}
 */
export function evaluatePostureFrame(current, baseline) {
  if (!current || !baseline) {
    return {
      rawStatus: POSTURE_STATUS.GOOD,
      score: 100,
      reason: 'Menunggu kalibrasi',
      neckShrinkPct: 0,
      tiltDelta: 0,
    };
  }

  const baseNeck = Math.max(baseline.baseline_neck_y, 0.05);
  const neckDrop = (baseNeck - current.neckY) / baseNeck;

  // Also check ratio drop to catch forward head leaning toward camera
  const baseRatio = baseline.baseline_neck_ratio || 0;
  const ratioDrop =
    baseRatio > 0 && current.neckRatio !== undefined
      ? (baseRatio - current.neckRatio) / baseRatio
      : neckDrop;

  const effectiveNeckDrop = Math.max(neckDrop, ratioDrop * 0.9);
  const tiltDelta = Math.max(
    0,
    current.shoulderTilt - baseline.baseline_shoulder_tilt
  );

  let rawStatus = POSTURE_STATUS.GOOD;
  let reason = 'Postur duduk tegak dan seimbang';

  if (effectiveNeckDrop >= 0.24 || tiltDelta >= 0.06) {
    rawStatus = POSTURE_STATUS.POOR;
    reason =
      effectiveNeckDrop >= 0.24 && tiltDelta >= 0.06
        ? 'Kepala menunduk dan bahu tampak miring'
        : effectiveNeckDrop >= 0.24
          ? 'Leher & kepala terlalu menunduk ke depan'
          : 'Posisi bahu kiri dan kanan tidak seimbang';
  } else if (effectiveNeckDrop >= 0.13 || tiltDelta >= 0.032) {
    rawStatus = POSTURE_STATUS.WARNING;
    reason =
      effectiveNeckDrop >= 0.13
        ? 'Kepala mulai menunduk, tarik dagu sedikit ke belakang'
        : 'Bahu mulai miring, sejajarkan kembali bahu Anda';
  }

  // Compute smooth 0-100 posture score
  const neckPenalty = Math.max(0, effectiveNeckDrop) * 200;
  const tiltPenalty = Math.max(0, tiltDelta) * 850;
  const score = Math.round(Math.max(0, Math.min(100, 100 - neckPenalty - tiltPenalty)));

  return {
    rawStatus,
    score,
    reason,
    neckShrinkPct: Math.round(Math.max(0, effectiveNeckDrop) * 100),
    tiltDelta: Number(tiltDelta.toFixed(4)),
  };
}

/**
 * Creates the initial state for the debounce & recovery state machine.
 */
export function createInitialMonitorState(now = Date.now()) {
  return {
    status: POSTURE_STATUS.GOOD,
    statusSince: now,
    poorStartedAt: null,
    recoveryStartedAt: null,
    hadPoorEpisode: false,
    lastAlertAt: null,
    episodeAlertCount: 0,
    consecutiveAlerts: 0,
  };
}

/**
 * Advances the posture state machine with debounce (anti-false-alarm),
 * repeating alerts while still slouched, distinct stretch notifications
 * after frequent slouching, and 2-second upright recovery verification.
 *
 * @param {ReturnType<typeof createInitialMonitorState>} prevState
 * @param {'good' | 'warning' | 'poor'} rawStatus
 * @param {number} now
 * @param {number} toleranceSeconds
 * @returns {{
 *   nextState: ReturnType<typeof createInitialMonitorState>,
 *   shouldAlert: boolean,
 *   alertType: 'none' | 'initial' | 'repeat' | 'stretch',
 *   episodeAlertCount: number,
 *   shouldSuggestStretch: boolean,
 *   didRecover: boolean,
 *   poorElapsedMs: number
 * }}
 */
export function stepPostureState(
  prevState,
  rawStatus,
  now,
  toleranceSeconds = DEFAULT_TOLERANCE_SECONDS
) {
  const toleranceMs = toleranceSeconds * 1000;
  const next = { ...prevState };
  let shouldAlert = false;
  let alertType = ALERT_TYPE.NONE;
  let shouldSuggestStretch = false;
  let didRecover = false;

  if (rawStatus === POSTURE_STATUS.POOR) {
    next.recoveryStartedAt = null;
    if (next.poorStartedAt === null) {
      next.poorStartedAt = now;
    }

    if (next.status !== POSTURE_STATUS.POOR) {
      next.status = POSTURE_STATUS.POOR;
      next.statusSince = now;
    }

    const poorElapsedMs = now - next.poorStartedAt;
    if (poorElapsedMs >= toleranceMs) {
      next.hadPoorEpisode = true;
      const repeatInterval = Math.min(toleranceMs, REPEAT_ALERT_INTERVAL_MS);
      if (
        next.lastAlertAt === null ||
        now - next.lastAlertAt >= repeatInterval
      ) {
        shouldAlert = true;
        next.lastAlertAt = now;
        next.episodeAlertCount += 1;
        next.consecutiveAlerts += 1;

        if (next.consecutiveAlerts >= STRETCH_ALERT_THRESHOLD) {
          shouldSuggestStretch = true;
          alertType = ALERT_TYPE.STRETCH;
          next.consecutiveAlerts = 0;
        } else if (next.episodeAlertCount > 1) {
          alertType = ALERT_TYPE.REPEAT;
        } else {
          alertType = ALERT_TYPE.INITIAL;
        }
      }
    }

    return {
      nextState: next,
      shouldAlert,
      alertType,
      episodeAlertCount: next.episodeAlertCount,
      shouldSuggestStretch,
      didRecover,
      poorElapsedMs,
    };
  }

  if (rawStatus === POSTURE_STATUS.WARNING) {
    next.recoveryStartedAt = null;
    if (next.status !== POSTURE_STATUS.WARNING) {
      next.status = POSTURE_STATUS.WARNING;
      next.statusSince = now;
    }
    return {
      nextState: next,
      shouldAlert: false,
      alertType: ALERT_TYPE.NONE,
      episodeAlertCount: next.episodeAlertCount,
      shouldSuggestStretch: false,
      didRecover: false,
      poorElapsedMs: next.poorStartedAt ? now - next.poorStartedAt : 0,
    };
  }

  // rawStatus === GOOD
  if (next.status === POSTURE_STATUS.GOOD) {
    next.poorStartedAt = null;
    next.recoveryStartedAt = null;
    next.episodeAlertCount = 0;
    return {
      nextState: next,
      shouldAlert: false,
      alertType: ALERT_TYPE.NONE,
      episodeAlertCount: 0,
      shouldSuggestStretch: false,
      didRecover: false,
      poorElapsedMs: 0,
    };
  }

  // Currently in WARNING or POOR, waiting for 2-second upright recovery
  if (next.recoveryStartedAt === null) {
    next.recoveryStartedAt = now;
  }

  const recoveryElapsed = now - next.recoveryStartedAt;
  if (recoveryElapsed >= RECOVERY_HOLD_MS) {
    if (next.hadPoorEpisode || next.status === POSTURE_STATUS.POOR) {
      didRecover = true;
    }
    next.status = POSTURE_STATUS.GOOD;
    next.statusSince = now;
    next.poorStartedAt = null;
    next.recoveryStartedAt = null;
    next.hadPoorEpisode = false;
    next.episodeAlertCount = 0;
  }

  return {
    nextState: next,
    shouldAlert: false,
    alertType: ALERT_TYPE.NONE,
    episodeAlertCount: next.episodeAlertCount,
    shouldSuggestStretch: false,
    didRecover,
    poorElapsedMs: 0,
  };
}
