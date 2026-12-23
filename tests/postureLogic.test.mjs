import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALERT_TYPE,
  extractPostureMetrics,
  computeCalibrationBaseline,
  evaluatePostureFrame,
  createInitialMonitorState,
  stepPostureState,
  POSTURE_STATUS,
} from '../src/utils/postureLogic.js';

function makeLandmarks({ noseY = 0.25, earY = 0.24, leftShoulderY = 0.55, rightShoulderY = 0.55 } = {}) {
  const pts = Array.from({ length: 13 }, () => ({ x: 0.5, y: 0.5, visibility: 0.99 }));
  pts[0] = { x: 0.5, y: noseY, visibility: 0.99 };
  pts[7] = { x: 0.42, y: earY, visibility: 0.99 };
  pts[8] = { x: 0.58, y: earY, visibility: 0.99 };
  pts[11] = { x: 0.35, y: leftShoulderY, visibility: 0.99 };
  pts[12] = { x: 0.65, y: rightShoulderY, visibility: 0.99 };
  return pts;
}

test('extractPostureMetrics computes vertical neck distance and shoulder tilt', () => {
  const landmarks = makeLandmarks({ noseY: 0.25, earY: 0.25, leftShoulderY: 0.55, rightShoulderY: 0.57 });
  const metrics = extractPostureMetrics(landmarks);
  assert.ok(metrics);
  assert.ok(Math.abs(metrics.neckY - 0.31) < 0.001);
  assert.ok(Math.abs(metrics.shoulderTilt - 0.02) < 0.001);
});

test('evaluatePostureFrame transitions from good to warning to poor when slouching', () => {
  const uprightSamples = [
    extractPostureMetrics(makeLandmarks({ noseY: 0.25, earY: 0.25 })),
    extractPostureMetrics(makeLandmarks({ noseY: 0.26, earY: 0.25 })),
  ];
  const baseline = computeCalibrationBaseline(uprightSamples);
  assert.ok(baseline);

  const goodEval = evaluatePostureFrame(
    extractPostureMetrics(makeLandmarks({ noseY: 0.255, earY: 0.25 })),
    baseline
  );
  assert.equal(goodEval.rawStatus, POSTURE_STATUS.GOOD);

  const warningEval = evaluatePostureFrame(
    extractPostureMetrics(makeLandmarks({ noseY: 0.31, earY: 0.30 })),
    baseline
  );
  assert.equal(warningEval.rawStatus, POSTURE_STATUS.WARNING);

  const poorEval = evaluatePostureFrame(
    extractPostureMetrics(makeLandmarks({ noseY: 0.38, earY: 0.37 })),
    baseline
  );
  assert.equal(poorEval.rawStatus, POSTURE_STATUS.POOR);
});

test('stepPostureState debounces alerts until tolerance duration and recovers after 2s upright', () => {
  let state = createInitialMonitorState(0);

  // Poor for 5 seconds -> no alert yet (default tolerance 12s)
  let res = stepPostureState(state, POSTURE_STATUS.POOR, 1000, 12);
  assert.equal(res.shouldAlert, false);
  state = res.nextState;

  res = stepPostureState(state, POSTURE_STATUS.POOR, 10000, 12);
  assert.equal(res.shouldAlert, false);
  state = res.nextState;

  // Poor reaches 12.5 seconds -> alert fires once
  res = stepPostureState(state, POSTURE_STATUS.POOR, 13500, 12);
  assert.equal(res.shouldAlert, true);
  state = res.nextState;

  // Immediate next frame does not re-trigger due to cooldown
  res = stepPostureState(state, POSTURE_STATUS.POOR, 14000, 12);
  assert.equal(res.shouldAlert, false);
  state = res.nextState;

  // Upright for 1 second -> still recovering
  res = stepPostureState(state, POSTURE_STATUS.GOOD, 15000, 12);
  assert.equal(res.didRecover, false);
  assert.equal(res.nextState.status, POSTURE_STATUS.POOR);
  state = res.nextState;

  // Upright for 2+ seconds -> recovers to GOOD and counts correction
  res = stepPostureState(state, POSTURE_STATUS.GOOD, 17100, 12);
  assert.equal(res.didRecover, true);
  assert.equal(res.nextState.status, POSTURE_STATUS.GOOD);
});

test('stepPostureState repeats alert while still slouched and triggers distinct stretch alert on 3rd alert', () => {
  let state = createInitialMonitorState(0);

  // Start slouching at t = 1000
  let res = stepPostureState(state, POSTURE_STATUS.POOR, 1000, 12);
  assert.equal(res.shouldAlert, false);
  state = res.nextState;

  // Alert #1 after 12s tolerance -> initial alert
  res = stepPostureState(state, POSTURE_STATUS.POOR, 13000, 12);
  assert.equal(res.shouldAlert, true);
  assert.equal(res.alertType, ALERT_TYPE.INITIAL);
  assert.equal(res.shouldSuggestStretch, false);
  state = res.nextState;

  // Still slouched 10s later -> Alert #2 repeats
  res = stepPostureState(state, POSTURE_STATUS.POOR, 23000, 12);
  assert.equal(res.shouldAlert, true);
  assert.equal(res.alertType, ALERT_TYPE.REPEAT);
  assert.equal(res.episodeAlertCount, 2);
  assert.equal(res.shouldSuggestStretch, false);
  state = res.nextState;

  // Still slouched another 10s later -> Alert #3 triggers distinct stretch notification
  res = stepPostureState(state, POSTURE_STATUS.POOR, 33000, 12);
  assert.equal(res.shouldAlert, true);
  assert.equal(res.alertType, ALERT_TYPE.STRETCH);
  assert.equal(res.shouldSuggestStretch, true);
});
