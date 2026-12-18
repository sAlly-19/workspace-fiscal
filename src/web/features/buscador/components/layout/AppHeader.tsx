import React from 'react';
import { History, Loader2, ShieldCheck, Zap } from 'lucide-react';
import type { CertificateHealthResult, Company, SefazEnvironment } from '@/core/buscador/domain/types';
import type { NfseEnvironment } from '@/core/buscador/nfse/domain/types';
import { NfseWorkspaceSelector } from '../NfseWorkspaceSelector';
import type { BuscadorWorkspaceMode } from '../../features/workspace/workspace-controller';
import { GlobalHeader, type GlobalCompanyOption } from '@/web/components/GlobalHeader';

export interface AppHeaderProps {
  activeCompany: Pick<Company, 'name'> | null;
  certHealth?: CertificateHealthResult | null;
  environment: SefazEnvironment | NfseEnvironment;
  workspaceMode?: BuscadorWorkspaceMode;
  onWorkspaceModeChange?: (mode: BuscadorWorkspaceMode) => void;
  theme: 'dark' | 'light';
  onBackToHome?: () => void;
  onNavigateNfView?: (folderId: string | null, folderName: string) => void;
  onNavigateDepreciation?: () => void;
  onToggleTheme?: () => void;
  onThemeChange?: (theme: 'dark' | 'light') => void;
  onOpenSettings: () => void;
  onSynchronize?: () => void;
  isSynchronizing?: boolean;
  companies?: GlobalCompanyOption[];
  selectedCompanyId?: string | null;
  onSelectCompany?: (id: string | null) => void;
  onOpenCertModal?: () => void;
  onOpenHistory?: () => void;
  lastNsu?: string;
}

const SECONDARY_BUTTON_CLASS =
  'inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 text-[11.5px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer shrink-0';

const PRIMARY_BUTTON_CLASS =
  'inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-500 px-3 text-[11.5px] font-semibold text-[#052e22] transition-all hover:bg-emerald-400 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 cursor-pointer shrink-0';

function certHealthDotClass(certHealth?: CertificateHealthResult | null): string {
  if (!certHealth) return 'bg-[var(--text-muted)]';
  if (certHealth.status === 'READY') return 'bg-emerald-400';
  if (certHealth.status === 'NOT_FOUND_IN_STORE') return 'bg-amber-400';
  if (certHealth.status === 'EXPIRED') return 'bg-red-400';
  return 'bg-[var(--text-muted)]';
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  activeCompany,
  certHealth,
  workspaceMode = 'SEFAZ',
  onWorkspaceModeChange,
  theme,
  onBackToHome,
  onNavigateNfView,
  onNavigateDepreciation,
  onToggleTheme,
  onThemeChange,
  onOpenSettings,
  onSynchronize,
  isSynchronizing = false,
  companies,
  selectedCompanyId,
  onSelectCompany,
  onOpenCertModal,
  onOpenHistory,
  lastNsu,
}) => {
  const hasUnifiedCompanies = Boolean(companies && companies.length > 0);
  const fallbackCompanyId = activeCompany ? (selectedCompanyId ?? String(activeCompany.name)) : null;
  const effectiveCompanies: GlobalCompanyOption[] = hasUnifiedCompanies
    ? companies || []
    : activeCompany
    ? [{ id: fallbackCompanyId as string, name: activeCompany.name }]
    : [];
  const effectiveSelectedCompanyId = hasUnifiedCompanies
    ? selectedCompanyId ?? null
    : fallbackCompanyId;

  const handleUpdateTheme = (nextTheme: 'light' | 'dark') => {
    if (onThemeChange) {
      onThemeChange(nextTheme);
    } else if (theme !== nextTheme) {
      onToggleTheme?.();
    }
  };

  return (
    <>
      <GlobalHeader
        activeModule="buscador"
        onBackToHome={onBackToHome}
        onNavigateNfView={onNavigateNfView ? () => onNavigateNfView(null, '') : undefined}
        onNavigateDepreciation={onNavigateDepreciation}
        companies={effectiveCompanies}
        selectedCompanyId={effectiveSelectedCompanyId}
        onSelectCompany={onSelectCompany}
        currentTheme={theme}
        onUpdateTheme={handleUpdateTheme}
        onOpenSettings={onOpenSettings}
      />

      {/* Sub-toolbar contextual do Buscador NF */}
      <div
        data-testid="buscador-subtoolbar"
        className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-header)] px-4 select-none"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {onWorkspaceModeChange && (
            <NfseWorkspaceSelector
              mode={workspaceMode}
              onChange={onWorkspaceModeChange}
              disabled={isSynchronizing}
            />
          )}

          <span
            data-testid="last-nsu-badge"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 text-[11px] text-[var(--text-secondary)]"
            title={workspaceMode === 'NFSE' ? 'Último NSU sincronizado (NFS-e)' : 'Último NSU sincronizado (SEFAZ)'}
          >
            <span className="text-[10.5px] font-medium text-[var(--text-muted)]">Último NSU</span>
            <span className="mono-num font-semibold text-[var(--text-primary)]">
              {lastNsu || '0'}
            </span>
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenCertModal}
            disabled={!onOpenCertModal || !activeCompany}
            className={SECONDARY_BUTTON_CLASS}
            title={certHealth?.message || 'Configurar certificado digital da empresa ativa'}
          >
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${certHealthDotClass(certHealth)}`} />
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Configurar Certificado</span>
          </button>

          <button
            type="button"
            onClick={onOpenHistory}
            disabled={!onOpenHistory}
            className={SECONDARY_BUTTON_CLASS}
            title="Abrir histórico de atividades"
          >
            <History className="h-3.5 w-3.5" />
            <span>Histórico</span>
          </button>

          <button
            type="button"
            onClick={onSynchronize}
            disabled={isSynchronizing || !onSynchronize}
            className={PRIMARY_BUTTON_CLASS}
            title="Sincronizar documentos fiscais agora"
          >
            {isSynchronizing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Zap className="h-3.5 w-3.5" />
            )}
            <span>{isSynchronizing ? 'Sincronizando...' : 'Sincronizar Agora'}</span>
          </button>
        </div>
      </div>
    </>
  );
};
