import React from 'react';
import { Download, Loader2, Plus, SlidersHorizontal } from 'lucide-react';
import { CompetencePicker } from '../../../../components/CompetencePicker';
import { GlobalHeader } from '../../../../components/GlobalHeader';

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
  // Sub-toolbar contextual da competência
  competence?: string;
  onCompetenceChange?: (competence: string) => void;
  totalAssetsCount?: number;
  isGenerating?: boolean;
  canExport?: boolean;
  onExportCsv?: () => void;
  onOpenCsvLayout?: () => void;
  onOpenNewAsset?: () => void;
}

const SECONDARY_BUTTON_CLASS =
  'inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 text-[11.5px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] disabled:pointer-events-none disabled:opacity-40 cursor-pointer shrink-0';

const PRIMARY_BUTTON_CLASS =
  'inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-500 px-3 text-[11.5px] font-semibold text-[#052e22] transition-all hover:bg-emerald-400 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 cursor-pointer shrink-0';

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
  competence,
  onCompetenceChange,
  totalAssetsCount = 0,
  isGenerating = false,
  canExport = false,
  onExportCsv,
  onOpenCsvLayout,
  onOpenNewAsset,
}: DepreciationTopBarProps) {
  const currentTheme = isLight ? 'light' : 'dark';
  const formattedCompetence =
    competence && competence.includes('-')
      ? `${competence.split('-')[1]}/${competence.split('-')[0]}`
      : '--/----';

  const companyOptions = (companies || []).map((company) => ({
    id: company.id,
    name: company.name,
    document: company.cnpj || company.document || null,
  }));
  const effectiveSelectedCompanyId = selectedCompanyId ?? selectedCompany?.id ?? null;

  return (
    <>
      <GlobalHeader
        activeModule="depreciation"
        onBackToHome={onBackToHome}
        onNavigateNfView={onNavigateNfView}
        onNavigateBuscador={onNavigateBuscador}
        companies={companyOptions}
        selectedCompanyId={effectiveSelectedCompanyId}
        onSelectCompany={onSelectCompany}
        currentTheme={currentTheme}
        onUpdateTheme={onUpdateTheme}
        onOpenSettings={onOpenSettings}
      />

      {/* Sub-toolbar contextual da Depreciação */}
      <div
        data-testid="depreciation-subtoolbar"
        className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-header)] px-4 select-none"
      >
        <div className="flex min-w-0 items-center gap-3">
          {competence && onCompetenceChange ? (
            <CompetencePicker
              value={competence}
              onChange={onCompetenceChange}
              isLight={isLight}
              label={`Competência: ${formattedCompetence}`}
            />
          ) : (
            <span className="flex h-8 items-center rounded-lg border border-[var(--border-default)] bg-[var(--surface-card)] px-3 text-xs font-semibold text-[var(--text-primary)]">
              Competência: {formattedCompetence}
            </span>
          )}

          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[11.5px] text-[var(--text-secondary)]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--primary)]" />
            <span className="mono-num font-semibold text-[var(--text-primary)]">
              {totalAssetsCount}
            </span>
            <span>Ativos calculados</span>
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onExportCsv}
            disabled={!canExport || isGenerating || !onExportCsv}
            className={SECONDARY_BUTTON_CLASS}
            title="Exportar depreciação da competência em CSV"
          >
            {isGenerating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>{isGenerating ? 'Gerando...' : 'Exportar CSV'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCsvLayout}
            disabled={!canExport || !onOpenCsvLayout}
            className={SECONDARY_BUTTON_CLASS}
            title="Personalizar colunas e posições do CSV exportado"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Layout CSV</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewAsset}
            disabled={!selectedCompany || !onOpenNewAsset}
            className={PRIMARY_BUTTON_CLASS}
            title="Cadastrar novo ativo imobilizado"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Novo Ativo</span>
          </button>
        </div>
      </div>
    </>
  );
}
