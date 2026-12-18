import React from 'react';
import type { BuscadorWorkspaceMode } from '../features/workspace/workspace-controller';

export interface NfseWorkspaceSelectorProps {
  mode: BuscadorWorkspaceMode;
  onChange: (mode: BuscadorWorkspaceMode) => void;
  disabled?: boolean;
}

export const NfseWorkspaceSelector: React.FC<NfseWorkspaceSelectorProps> = ({
  mode,
  onChange,
  disabled = false,
}) => {
  const tabBaseClass =
    'inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-[11.5px] font-semibold transition-colors cursor-pointer select-none disabled:cursor-not-allowed disabled:opacity-50';

  return (
    <div
      role="tablist"
      aria-label="Seletor de Workspace Fiscal"
      className="inline-flex shrink-0 items-center gap-0.5 rounded-lg border border-[var(--border-default)] bg-[var(--surface-inset)] p-0.5"
    >
      <button
        type="button"
        role="tab"
        aria-selected={mode === 'SEFAZ'}
        disabled={disabled}
        onClick={() => onChange('SEFAZ')}
        className={`${tabBaseClass} ${
          mode === 'SEFAZ'
            ? 'border-emerald-500/40 bg-emerald-500 text-[#052e22] shadow-xs'
            : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
        }`}
      >
        <span>SEFAZ · NF-e / CT-e</span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={mode === 'NFSE'}
        disabled={disabled}
        onClick={() => onChange('NFSE')}
        className={`${tabBaseClass} ${
          mode === 'NFSE'
            ? 'border-emerald-500/40 bg-emerald-500 text-[#052e22] shadow-xs'
            : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
        }`}
      >
        <span>NFS-e Nacional</span>
      </button>
    </div>
  );
};
