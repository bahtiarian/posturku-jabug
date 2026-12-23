import { createPortal } from 'react-dom';
import { ALERT_TYPE, POSTURE_STATUS } from '../utils/postureLogic';

const LABELS = {
  [POSTURE_STATUS.IDLE]: 'Menunggu Mulai',
  [POSTURE_STATUS.GOOD]: 'Postur Bagus',
  [POSTURE_STATUS.WARNING]: 'Mulai Membungkuk',
  [POSTURE_STATUS.POOR]: 'Terlalu Membungkuk!',
};

const BAR_COLORS = {
  [POSTURE_STATUS.IDLE]: '#94A3B8',
  [POSTURE_STATUS.GOOD]: '#10B981',
  [POSTURE_STATUS.WARNING]: '#F59E0B',
  [POSTURE_STATUS.POOR]: '#EF4444',
};

export function FloatingPostureCard({
  container,
  status,
  score,
  reason,
  isMonitoring,
  hasBaseline,
  activeAlert,
  onDismissAlert,
  onOpenStretch,
}) {
  if (!container) return null;

  const activeStatus = isMonitoring ? status : POSTURE_STATUS.IDLE;
  const isAlerting = Boolean(activeAlert);
  const isStretch = activeAlert?.type === ALERT_TYPE.STRETCH;

  return createPortal(
    <div className={`pip-wrap ${isStretch ? 'stretch' : isAlerting ? 'alert' : ''}`}>
      <div className="pip-top">
        <span className="pip-brand">PosturKu • Selalu di Atas</span>
        <span className="pip-score">{hasBaseline ? `${score}%` : '--'}</span>
      </div>

      {isAlerting ? (
        <>
          <div className={isStretch ? 'pip-stretch-title' : 'pip-alert-title'}>
            {isStretch ? activeAlert.title : `⚠️ ${activeAlert.title}`}
          </div>
          <p className="pip-msg">{activeAlert.message}</p>
          <div className="pip-actions">
            <button
              type="button"
              className={`pip-btn ${isStretch ? 'amber' : 'primary'}`}
              onClick={() => {
                window.focus();
                onDismissAlert();
                onOpenStretch();
              }}
            >
              {isStretch ? 'Mulai Stretching 30d' : 'Peregangan 30d'}
            </button>
            <button
              type="button"
              className="pip-btn secondary"
              onClick={onDismissAlert}
            >
              {isStretch ? 'Nanti Dulu' : 'Sudah Tegak'}
            </button>
          </div>
        </>
      ) : (
        <>
          <div>
            <span className={`pip-badge ${activeStatus}`}>
              <span className={`pip-dot ${activeStatus}`} />
              {LABELS[activeStatus] || LABELS[POSTURE_STATUS.IDLE]}
            </span>
          </div>

          <p className="pip-msg">
            {!hasBaseline
              ? 'Klik "Set Postur Ideal" di halaman utama PosturKu.'
              : !isMonitoring
                ? 'Pemantauan dijeda.'
                : reason}
          </p>

          <div className="pip-bar">
            <div
              className="pip-bar-fill"
              style={{
                width: `${hasBaseline ? score : 0}%`,
                backgroundColor: BAR_COLORS[activeStatus] || '#94A3B8',
              }}
            />
          </div>
        </>
      )}
    </div>,
    container
  );
}
