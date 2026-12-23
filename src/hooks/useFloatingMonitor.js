import { useCallback, useEffect, useRef, useState } from 'react';

const PIP_STYLES = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif;
    background: #FAF7F5;
    color: #23191B;
    overflow: hidden;
    user-select: none;
  }
  .pip-wrap {
    min-height: 100vh;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 8px;
    transition: background-color 0.2s ease;
  }
  .pip-wrap.alert {
    background: #FEF2F2;
    border: 3px solid #EF4444;
  }
  .pip-wrap.stretch {
    background: #FFFBEB;
    border: 3px solid #F59E0B;
  }
  .pip-stretch-title {
    font-size: 13px;
    font-weight: 800;
    color: #B45309;
  }
  .pip-btn.amber {
    background: #D97706;
    color: #FFFFFF;
  }
  .pip-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .pip-brand {
    font-size: 12px;
    font-weight: 800;
    color: #7F1D2C;
    letter-spacing: 0.01em;
  }
  .pip-score {
    font-size: 16px;
    font-weight: 800;
    color: #1E293B;
  }
  .pip-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
  }
  .pip-badge.good { background: #DCFCE7; color: #166534; }
  .pip-badge.warning { background: #FEF3C7; color: #92400E; }
  .pip-badge.poor { background: #FEE2E2; color: #991B1B; }
  .pip-badge.idle { background: #E2E8F0; color: #334155; }
  .pip-dot {
    width: 8px;
    height: 8px;
    border-radius: 999px;
    display: inline-block;
  }
  .pip-dot.good { background: #10B981; }
  .pip-dot.warning { background: #F59E0B; }
  .pip-dot.poor { background: #EF4444; }
  .pip-dot.idle { background: #64748B; }
  .pip-msg {
    font-size: 12px;
    line-height: 1.4;
    color: #334155;
  }
  .pip-alert-title {
    font-size: 13px;
    font-weight: 800;
    color: #B91C1C;
  }
  .pip-actions {
    display: flex;
    gap: 6px;
    margin-top: 2px;
  }
  .pip-btn {
    flex: 1;
    border: none;
    border-radius: 8px;
    padding: 6px 8px;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
  }
  .pip-btn.primary {
    background: #7F1D2C;
    color: #FFFFFF;
  }
  .pip-btn.secondary {
    background: #FFFFFF;
    color: #334155;
    border: 1px solid #CBD5E1;
  }
  .pip-bar {
    height: 6px;
    width: 100%;
    border-radius: 999px;
    background: #E2E8F0;
    overflow: hidden;
  }
  .pip-bar-fill {
    height: 100%;
    border-radius: 999px;
    transition: width 0.25s ease;
  }
`;

export function useFloatingMonitor() {
  const pipWindowRef = useRef(null);
  const [pipContainer, setPipContainer] = useState(null);
  const [pipError, setPipError] = useState('');

  const isSupported =
    typeof window !== 'undefined' && 'documentPictureInPicture' in window;

  const closeFloatingWindow = useCallback(() => {
    if (pipWindowRef.current && !pipWindowRef.current.closed) {
      pipWindowRef.current.close();
    }
    pipWindowRef.current = null;
    setPipContainer(null);
  }, []);

  const toggleFloatingWindow = useCallback(async () => {
    setPipError('');
    if (pipWindowRef.current && !pipWindowRef.current.closed) {
      closeFloatingWindow();
      return;
    }

    if (!isSupported) {
      setPipError(
        'Browser ini belum mendukung Jendela Melayang (gunakan Google Chrome atau Microsoft Edge terbaru).'
      );
      return;
    }

    try {
      const win = await window.documentPictureInPicture.requestWindow({
        width: 340,
        height: 185,
      });

      win.document.title = 'PosturKu — Monitor Melayang';
      const styleEl = win.document.createElement('style');
      styleEl.textContent = PIP_STYLES;
      win.document.head.appendChild(styleEl);

      const container = win.document.createElement('div');
      container.id = 'posturku-pip-root';
      win.document.body.appendChild(container);

      win.addEventListener('pagehide', () => {
        pipWindowRef.current = null;
        setPipContainer(null);
      });

      pipWindowRef.current = win;
      setPipContainer(container);
    } catch {
      setPipError(
        'Gagal membuka Jendela Melayang. Pastikan dibuka di tab Chrome/Edge (bukan preview VS Code).'
      );
    }
  }, [closeFloatingWindow, isSupported]);

  useEffect(() => {
    return () => {
      if (pipWindowRef.current && !pipWindowRef.current.closed) {
        pipWindowRef.current.close();
      }
    };
  }, []);

  return {
    isSupported,
    isFloatingOpen: Boolean(pipContainer),
    pipContainer,
    pipError,
    toggleFloatingWindow,
    closeFloatingWindow,
  };
}
