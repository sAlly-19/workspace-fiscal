import React from 'react';
import { ArrowLeft, Building2, Moon, Settings, Sun } from 'lucide-react';
import type { CertificateHealthResult, Company, SefazEnvironment } from '@/core/buscador/domain/types';
import type { NfseEnvironment } from '@/core/buscador/nfse/domain/types';
import { NfseWorkspaceSelector } from '../NfseWorkspaceSelector';
import type { BuscadorWorkspaceMode } from '../../features/workspace/workspace-controller';
import { ModuleNav } from '@/web/components/ModuleNav';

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
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  activeCompany,
  certHealth,
  environment,
  workspaceMode = 'SEFAZ',
  onWorkspaceModeChange,
  theme,
  onBackToHome,
  onNavigateNfView,
  onNavigateDepreciation,
  onToggleTheme,
  onThemeChange,
  onOpenSettings,
  isSynchronizing = false,
}) => (
  <header className="flex h-14 shrink-0 items-center gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-header)] px-4 select-none">
    {onBackToHome && (
      <button
        type="button"
        onClick={onBackToHome}
        title="Voltar ao Hub Fiscal"
        aria-label="Voltar ao Hub Fiscal"
        className="p-1.5 rounded-lg border border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] active:scale-95 transition cursor-pointer shrink-0"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
      </button>
    )}

    <div className="flex min-w-0 items-center gap-2.5 shrink-0 select-none">
      <div className="w-7 h-7 rounded-lg bg-emerald-500/12 border border-emerald-500/25 text-emerald-400 flex items-center justify-center shrink-0">
        <Building2 className="h-4 w-4" />
      </div>
      <div className="leading-tight hidden sm:block">
        <div className="text-[13px] font-semibold tracking-tight text-[var(--text-primary)]">Buscador NF</div>
        <div className="text-[10px] text-[var(--text-muted)]">
          {workspaceMode === 'NFSE' ? 'NFS-e · ADN / SEFIN' : 'NF-e e CT-e · SEFAZ'}
        </div>
      </div>
    </div>

    {onWorkspaceModeChange && (
      <NfseWorkspaceSelector
        mode={workspaceMode}
        onChange={onWorkspaceModeChange}
        disabled={isSynchronizing}
      />
    )}

    <div className="min-w-0 flex-1 border-l border-[var(--border-subtle)] pl-4">
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-[var(--text-muted)]">Empresa ativa</span>
        {activeCompany && certHealth && (
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
              certHealth.status === 'READY'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                : certHealth.status === 'NOT_FOUND_IN_STORE'
                ? 'border-amber-500/35 bg-amber-500/10 text-amber-500'
                : certHealth.status === 'EXPIRED'
                ? 'border-red-500/35 bg-red-500/10 text-red-400'
                : 'border-[var(--border-default)] bg-[var(--surface-inset)] text-[var(--text-muted)]'
            }`}
            title={certHealth.message}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                certHealth.status === 'READY'
                  ? 'bg-emerald-400'
                  : certHealth.status === 'NOT_FOUND_IN_STORE'
                  ? 'bg-amber-400'
                  : certHealth.status === 'EXPIRED'
                  ? 'bg-red-400'
                  : 'bg-[var(--text-muted)]'
              }`}
            />
            <span>
              {certHealth.status === 'READY'
                ? 'Certificado conectado'
                : certHealth.status === 'NOT_FOUND_IN_STORE'
                ? 'Certificado não detectado'
                : certHealth.status === 'EXPIRED'
                ? 'Certificado expirado'
                : 'Sem certificado'}
            </span>
          </span>
        )}
      </div>
      <div className="truncate text-[13px] font-medium text-[var(--text-primary)]" title={activeCompany?.name || undefined}>
        {activeCompany?.name || 'Nenhuma empresa ativa'}
      </div>
    </div>

    <ModuleNav
      active="buscador"
      onNavigateNfView={onNavigateNfView ? () => onNavigateNfView(null, '') : undefined}
      onNavigateDepreciation={onNavigateDepreciation}
      className="hidden xl:flex"
    />

    <span
      className={`rounded-full border px-2.5 py-1 text-[10px] font-medium shrink-0 ${
        environment === 'production'
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
          : 'border-amber-500/35 bg-amber-500/10 text-amber-500'
      }`}
    >
      {environment === 'production'
        ? 'Produção'
        : workspaceMode === 'NFSE'
        ? 'Produção restrita'
        : 'Homologação'}
    </span>

    {/* Quick Theme Switcher Pill */}
    <div className="flex items-center p-0.5 rounded-lg border border-[var(--border-default)] bg-[var(--surface-inset)] shrink-0">
      <button
        type="button"
        onClick={() => (onThemeChange ? onThemeChange('light') : theme !== 'light' && onToggleTheme?.())}
        className={`p-1.5 rounded-md transition-colors cursor-pointer ${
          theme === 'light'
            ? 'bg-white text-amber-600 shadow-xs'
            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
        }`}
        title="Tema claro"
        aria-label="Ativar tema claro"
      >
        <Sun className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => (onThemeChange ? onThemeChange('dark') : theme !== 'dark' && onToggleTheme?.())}
        className={`p-1.5 rounded-md transition-colors cursor-pointer ${
          theme === 'dark'
            ? 'bg-[#27272a] text-emerald-400 shadow-xs'
            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
        }`}
        title="Tema escuro"
        aria-label="Ativar tema escuro"
      >
        <Moon className="h-3.5 w-3.5" />
      </button>
    </div>

    <button
      type="button"
      onClick={onOpenSettings}
      title="Configurações do sistema"
      aria-label="Configurações do sistema"
      className="p-2 rounded-lg border border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] active:scale-95 transition cursor-pointer shrink-0"
    >
      <Settings className="h-3.5 w-3.5" />
    </button>
  </header>
);
