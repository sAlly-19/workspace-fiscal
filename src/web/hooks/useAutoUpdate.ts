import { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../lib/api';
import { CURRENT_APP_VERSION, isNewerVersion } from '../components/whats-new/whatsNewData';

export interface UpdateProgressData {
  percent: number;
  transferred: number;
  total: number;
  bytesPerSecond: number;
}

export interface UpdateInfo {
  version?: string;
  currentVersion: string;
  latestVersion: string;
  hasUpdate: boolean;
  releaseName: string;
  releaseNotes: string;
  publishedAt?: string;
  releaseDate?: string;
  releaseUrl: string;
  downloadUrl: string | null;
  isPortable?: boolean;
  isDev?: boolean;
}

export type UpdateStatus =
  | 'idle'
  | 'checking'
  | 'available'
  | 'not-available'
  | 'downloading'
  | 'downloaded'
  | 'installing'
  | 'error';

export interface UpdaterState {
  status: UpdateStatus;
  updateInfo: UpdateInfo | null;
  progress: UpdateProgressData | null;
  errorMessage: string | null;
  isPortable: boolean;
  isDev: boolean;
}

const LAST_CHECK_KEY = 'workspace_fiscal_last_update_check';

export function useAutoUpdate() {
  const [updaterState, setUpdaterState] = useState<UpdaterState>({
    status: 'idle',
    updateInfo: null,
    progress: null,
    errorMessage: null,
    isPortable: false,
    isDev: false,
  });

  const [isOpen, setIsOpen] = useState(false);
  const [lastCheck, setLastCheck] = useState<number | null>(() => {
    try {
      const stored = localStorage.getItem(LAST_CHECK_KEY);
      return stored ? Number(stored) : null;
    } catch {
      return null;
    }
  });

  // Conexão com listeners do Electron Updater
  useEffect(() => {
    if (typeof window !== 'undefined' && window.api?.updater) {
      window.api.updater
        .getState()
        .then((state) => {
          if (state) {
            setUpdaterState(state);
            if (state.status === 'available' || state.status === 'downloaded') {
              setIsOpen(true);
            }
          }
        })
        .catch(() => {});

      const unsubStatus = window.api.updater.onStatusChange((state) => {
        if (state) {
          setUpdaterState(state);
          if (state.status === 'available' || state.status === 'downloaded') {
            setIsOpen(true);
          }
        }
      });

      const unsubProgress = window.api.updater.onProgress((progress) => {
        if (progress) {
          setUpdaterState((prev) => ({
            ...prev,
            status: 'downloading',
            progress,
          }));
        }
      });

      return () => {
        unsubStatus();
        unsubProgress();
      };
    }
  }, []);

  const checkNow = useCallback(async (force = false) => {
    try {
      if (typeof window !== 'undefined' && window.api?.updater) {
        const state = await window.api.updater.check();
        if (state) {
          setUpdaterState(state);
          if (state.status === 'available' || force) {
            setIsOpen(true);
          }
          const now = Date.now();
          try {
            localStorage.setItem(LAST_CHECK_KEY, String(now));
          } catch {}
          setLastCheck(now);
          return state;
        }
      } else {
        // Fallback web
        const res = await apiFetch('/api/updates/check');
        if (res.ok) {
          const info: UpdateInfo = await res.json();
          const hasActualUpdate = Boolean(info.hasUpdate && isNewerVersion(info.latestVersion || (info as any).version, CURRENT_APP_VERSION));
          const state: UpdaterState = {
            status: hasActualUpdate ? 'available' : 'not-available',
            updateInfo: info,
            progress: null,
            errorMessage: null,
            isPortable: false,
            isDev: true,
          };
          setUpdaterState(state);
          if (hasActualUpdate || force) setIsOpen(true);
          return state;
        }
      }
    } catch (err) {
      console.warn('[useAutoUpdate] Falha ao verificar atualizações:', err);
    }
    return null;
  }, []);

  const startDownload = useCallback(async () => {
    if (typeof window !== 'undefined' && window.api?.updater) {
      await window.api.updater.download();
    }
  }, []);

  const cancelDownload = useCallback(async () => {
    if (typeof window !== 'undefined' && window.api?.updater) {
      await window.api.updater.cancel();
    }
  }, []);

  const installAndRestart = useCallback(async () => {
    if (typeof window !== 'undefined' && window.api?.updater) {
      await window.api.updater.install();
    }
  }, []);

  const dismissUpdate = useCallback(() => {
    setIsOpen(false);
  }, []);

  // No desktop, o processo principal mantém uma única agenda.
  useEffect(() => {
    if (window.api?.updater) return;
    let interval: ReturnType<typeof setInterval> | undefined;
    const startup = setTimeout(() => {
      void checkNow();
      interval = setInterval(() => void checkNow(), 30 * 60 * 1000);
    }, 10_000);
    return () => {
      clearTimeout(startup);
      if (interval !== undefined) clearInterval(interval);
    };
  }, [checkNow]);
  return {
    isOpen,
    updaterState,
    updateInfo: updaterState.updateInfo,
    isChecking: updaterState.status === 'checking',
    lastCheck,
    checkNow,
    startDownload,
    cancelDownload,
    installAndRestart,
    dismissUpdate,
    openModal: () => setIsOpen(true),
  };
}
