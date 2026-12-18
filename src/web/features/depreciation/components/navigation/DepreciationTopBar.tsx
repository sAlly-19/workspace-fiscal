import React from 'react';
import {
  ArrowLeft,
  TrendingDown,
  Building2,
  Sun,
  Moon,
  Settings,
} from 'lucide-react';
import { cnpjMask } from '../../utils/formatters';
import { ModuleNav } from '../../../../components/ModuleNav';

export interface DepreciationTopBarProps {
  onBackToHome?: () => void;
  onNavigateNfView?: () => void;
  onNavigateBuscador?: () => void;
  selectedCompany: any;
  companies: any[];
  selectedCompanyId: string | null;
  onSelectCompany: (id: string | null) => void;
  isLight: boolean;
  onUpdateTheme: (theme: 'light' | 'dark') => void;
  onOpenSettings: () => void;
}

export function DepreciationTopBar({
  onBackToHome,
  onNavigateNfView,
  onNavigateBuscador,
  selectedCompany,
  companies,
  selectedCompanyId,
  onSelectCompany,
  isLight,
  onUpdateTheme,
  onOpenSettings,
}: DepreciationTopBarProps) {
  return (
    <header className="h-14 border-b border-[var(--border-subtle)] bg-[var(--surface-header)] flex items-center px-4 justify-between shrink-0 select-none gap-3">
      <div className="flex items-center gap-3 shrink-0 select-none min-w-0">
        {onBackToHome && (
          <button
            type="button"
            onClick={onBackToHome}
            className="p-1.5 rounded-lg border border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer shrink-0"
            title="Voltar ao Hub"
            aria-label="Voltar ao Hub Fiscal"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
        )}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-emerald-500/12 border border-emerald-500/25 text-emerald-400 shrink-0">
            <TrendingDown className="w-4 h-4" />
          </div>
          <div className="leading-tight">
            <div className="text-[13px] font-semibold tracking-tight text-[var(--text-primary)]">Workspace Fiscal</div>
            <div className="text-[10px] text-[var(--text-muted)]">Depreciação fiscal</div>
          </div>
        </div>

        <span className="h-5 w-px bg-[var(--border-default)] mx-1 hidden md:block" />

        <div className="min-w-0 hidden md:flex items-center gap-2">
          <Building2 className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
          {selectedCompany ? (
            <>
              <span className="text-xs font-medium text-[var(--text-primary)] truncate max-w-[180px]">
                {selectedCompany.name}
              </span>
              <span className="mono-num text-[10.5px] text-[var(--text-muted)] shrink-0">
                {selectedCompany.cnpj ? cnpjMask(selectedCompany.cnpj) : selectedCompany.document || '—'}
              </span>
            </>
          ) : (
            <span className="text-xs text-[var(--text-muted)]">Nenhuma empresa selecionada</span>
          )}
        </div>
      </div>

      <ModuleNav
        active="depreciation"
        onNavigateNfView={onNavigateNfView}
        onNavigateBuscador={onNavigateBuscador}
        className="hidden lg:flex"
      />

      <div className="flex items-center gap-2 shrink-0">
        {selectedCompany && companies.length > 0 && (
          <select
            value={selectedCompanyId || ''}
            onChange={(e) => onSelectCompany(e.target.value || null)}
            aria-label="Selecionar empresa"
            className="hidden xl:block text-[11px] rounded-lg px-2 py-1.5 border border-[var(--border-default)] bg-[var(--surface-input)] text-[var(--text-primary)] cursor-pointer max-w-[150px]"
          >
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}

        {/* Quick Theme Switcher Pill */}
        <div className="flex items-center p-0.5 rounded-lg border border-[var(--border-default)] bg-[var(--surface-inset)] shrink-0">
          <button
            type="button"
            onClick={() => onUpdateTheme('light')}
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              isLight
                ? 'bg-[#18181b] text-amber-400'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
            title="Tema claro"
            aria-label="Ativar tema claro"
          >
            <Sun className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onUpdateTheme('dark')}
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              !isLight
                ? 'bg-[#27272a] text-emerald-400'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
            title="Tema escuro"
            aria-label="Ativar tema escuro"
          >
            <Moon className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className="p-2 rounded-lg border border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer shrink-0"
          title="Configurações do sistema"
          aria-label="Configurações do Sistema"
        >
          <Settings className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
}
