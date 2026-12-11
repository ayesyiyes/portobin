import { useCallback, useEffect, useRef, useState } from 'react';

const TOAST_DURATION_MS = 1200;
const TOAST_MAX_WINDOW_MS = 1800;
const SAME_MESSAGE_COOLDOWN_MS = 1800;

/**
 * Shared toast state with strict anti-spam protection:
 * - Short 1.2s auto-dismiss so it never lingers.
 * - Repeated clicks on the same action do not re-open or extend the timer.
 * - Rapid clicks across different actions cannot keep the toast alive past 1.8s.
 */
export function useToast() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const windowStartRef = useRef<number>(0);
  const lastShownRef = useRef<{ msg: string; at: number } | null>(null);

  const showToast = useCallback((message: string) => {
    const now = Date.now();
    const prev = lastShownRef.current;

    // Ignore rapid duplicate triggers (prevents toast spam when button is clicked repeatedly)
    if (prev && prev.msg === message && now - prev.at < SAME_MESSAGE_COOLDOWN_MS) {
      return;
    }

    lastShownRef.current = { msg: message, at: now };

    if (!windowStartRef.current || now - windowStartRef.current >= TOAST_MAX_WINDOW_MS) {
      windowStartRef.current = now;
    }

    const remainingWindow = Math.max(
      450,
      TOAST_MAX_WINDOW_MS - (now - windowStartRef.current)
    );
    const delay = Math.min(TOAST_DURATION_MS, remainingWindow);

    setToastMessage(message);

    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
    }

    hideTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      windowStartRef.current = 0;
      hideTimerRef.current = null;
    }, delay);
  }, []);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, []);

  return { toastMessage, showToast };
}
