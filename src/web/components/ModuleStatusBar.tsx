import type { ReactNode } from 'react';
import type { CertificateHealthResult } from '@/core/buscador/domain/types';
import { CURRENT_APP_VERSION } from './whats-new/whatsNewData';

export interface ModuleStatusBarProps {
  certHealth?: Pick<CertificateHealthResult, 'status' | 'message'> | null;
  children?: ReactNode;
  rightExtra?: ReactNode;
  className?: string;
}

function certIndicator(certHealth?: Pick<CertificateHealthResult, 'status' | 'message'> | null) {
  const status = certHealth?.status;
  if (status === 'READY') {
    return { dot: 'bg-emerald-400', label: 'Certificado A1' };
  }
  if (status === 'EXPIRED') {
    return { dot: 'bg-red-400', label: 'Certificado A1 expirado' };
  }
  if (status === 'NOT_FOUND_IN_STORE' || status === 'NO_CERT' || status === 'NO_PRIVATE_KEY') {
    return { dot: 'bg-amber-400', label: 'Certificado A1 pendente' };
  }
  return { dot: 'bg-zinc-500 dark:bg-zinc-600', label: 'Certificado A1' };
}

export function ModuleStatusBar({
  certHealth,
  children,
  rightExtra,
  className = '',
}: ModuleStatusBarProps) {
  const cert = certIndicator(certHealth);

  return (
    <footer
      data-testid="module-status-bar"
      className={`h-6 shrink-0 select-none items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--surface-header)] px-3.5 text-[10.5px] text-[var(--text-muted)] flex print:hidden ${className}`}
    >
      <div className="flex min-w-0 items-center gap-3">{children}</div>

      <div className="flex shrink-0 items-center gap-2.5">
        <span
          className="flex items-center gap-1.5 shrink-0"
          title={certHealth?.message || 'Status do certificado digital A1'}
        >
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${cert.dot}`} />
          <span>{cert.label}</span>
        </span>
        <span className="opacity-40">|</span>
        <span className="hidden shrink-0 sm:inline">SQLite WAL ativo</span>
        <span className="hidden opacity-40 sm:inline">|</span>
        {rightExtra ? (
          <>
            <span className="flex items-center gap-2.5 shrink-0">{rightExtra}</span>
            <span className="opacity-40">|</span>
          </>
        ) : null}
        <span className="mono-num shrink-0">v{CURRENT_APP_VERSION}</span>
      </div>
    </footer>
  );
}

export default ModuleStatusBar;
