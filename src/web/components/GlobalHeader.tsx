import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Check,
  ChevronDown,
  Moon,
  Pencil,
  Plus,
  Settings,
  Sun,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandLogo } from './BrandLogo';
import { ModuleNav, type ModuleNavKey } from './ModuleNav';
import { CompanyManagementModals } from './company-management/CompanyManagementModals';
import { useDepreciationStore, type Company } from '../stores/depreciation.store';

export interface GlobalCompanyOption {
  id: string;
  name: string;
  document?: string | null;
}

export interface GlobalHeaderProps {
  activeModule: ModuleNavKey;
  onBackToHome?: () => void;
  onNavigateNfView?: () => void;
  onNavigateDepreciation?: () => void;
  onNavigateBuscador?: () => void;
  companies?: GlobalCompanyOption[];
  selectedCompanyId?: string | null;
  onSelectCompany?: (id: string | null) => void;
  currentTheme: string;
  onUpdateTheme: (theme: 'light' | 'dark') => void;
  onOpenSettings: () => void;
}

function formatDocument(value?: string | null): string {
  const digits = (value || '').replace(/\D/g, '');
  if (digits.length === 14) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
  }
  return digits;
}

export interface CompanyDropdownPanelProps {
  companies: GlobalCompanyOption[];
  selectedCompanyId: string | null;
  onSelectCompany: (companyId: string) => void;
  onEditCompany: (company: GlobalCompanyOption) => void;
  onDeleteCompany: (company: GlobalCompanyOption) => void;
}

export function CompanyDropdownPanel({
  companies,
  selectedCompanyId,
  onSelectCompany,
  onEditCompany,
  onDeleteCompany,
}: CompanyDropdownPanelProps) {
  return (
    <>
      <div className="px-2.5 py-1.5 text-[10.5px] font-medium text-[var(--text-muted)] select-none">
        Empresa ativa
      </div>
      {companies.length === 0 ? (
        <div className="px-2.5 py-2 text-xs text-[var(--text-muted)]">
          Nenhuma empresa cadastrada
        </div>
      ) : (
        <div className="max-h-64 space-y-0.5 overflow-y-auto">
          {companies.map((company) => {
            const isSelected = company.id === selectedCompanyId;
            const doc = formatDocument(company.document);
            return (
              <div
                key={company.id}
                role="presentation"
                className={`flex items-center gap-1 rounded-lg pr-1 transition-colors ${
                  isSelected ? 'bg-emerald-500/12' : 'hover:bg-[var(--surface-hover)]'
                }`}
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => onSelectCompany(company.id)}
                  className={`flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 ${
                    isSelected
                      ? 'text-[var(--primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-medium">
                      {company.name}
                    </span>
                    {doc && (
                      <span className="mono-num block truncate text-[10px] text-[var(--text-muted)]">
                        {doc}
                      </span>
                    )}
                  </span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onEditCompany(company);
                  }}
                  title="Editar empresa"
                  aria-label="Editar empresa"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-card)] hover:text-[var(--text-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onDeleteCompany(company);
                  }}
                  title="Excluir empresa"
                  aria-label="Excluir empresa"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-red-500/10 hover:text-red-500 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

function resolveCompanyForModal(option: GlobalCompanyOption): Company {
  const storeCompany = useDepreciationStore
    .getState()
    .companies.find((company) => company.id === option.id);
  if (storeCompany) return storeCompany;
  return {
    id: option.id,
    name: option.name,
    document: option.document ?? null,
    cnpj: option.document ?? null,
    createdAt: '',
  };
}

export function GlobalHeader({
  activeModule,
  onBackToHome,
  onNavigateNfView,
  onNavigateDepreciation,
  onNavigateBuscador,
  companies = [],
  selectedCompanyId = null,
  onSelectCompany,
  currentTheme,
  onUpdateTheme,
  onOpenSettings,
}: GlobalHeaderProps) {
  const [isCompanyMenuOpen, setIsCompanyMenuOpen] = useState(false);
  const companyMenuRef = useRef<HTMLDivElement>(null);
  const openCreateCompanyModal = useDepreciationStore((state) => state.openCreateCompanyModal);
  const openEditCompanyModal = useDepreciationStore((state) => state.openEditCompanyModal);
  const requestDeleteCompany = useDepreciationStore((state) => state.requestDeleteCompany);

  const selectedCompany = companies.find((company) => company.id === selectedCompanyId) || null;

  useEffect(() => {
    if (!isCompanyMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (companyMenuRef.current && !companyMenuRef.current.contains(event.target as Node)) {
        setIsCompanyMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsCompanyMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCompanyMenuOpen]);

  const handleSelectCompany = (companyId: string) => {
    onSelectCompany?.(companyId);
    setIsCompanyMenuOpen(false);
  };

  const handleOpenCreateCompany = () => {
    setIsCompanyMenuOpen(false);
    openCreateCompanyModal();
  };

  const handleEditCompany = (company: GlobalCompanyOption) => {
    setIsCompanyMenuOpen(false);
    openEditCompanyModal(resolveCompanyForModal(company));
  };

  const handleDeleteCompany = (company: GlobalCompanyOption) => {
    setIsCompanyMenuOpen(false);
    requestDeleteCompany(resolveCompanyForModal(company));
  };

  return (
    <>
    <header
      data-testid="global-header"
      className="relative z-20 grid h-14 shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 border-b border-[var(--border-subtle)] bg-[var(--surface-header)] px-4 select-none print:hidden"
    >
      {/* Zona esquerda: voltar + marca + empresa ativa */}
      <div className="flex min-w-0 items-center gap-2">
        {onBackToHome && (
          <button
            type="button"
            onClick={onBackToHome}
            title="Voltar ao Hub Fiscal"
            aria-label="Voltar ao Hub Fiscal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
        )}

        <BrandLogo size="sm" showText withBadge className="shrink-0" />

        <span className="hidden h-5 w-px shrink-0 bg-[var(--border-default)] sm:block" />

        <div
          ref={companyMenuRef}
          className="relative flex min-w-0 max-w-[320px] flex-1 items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => setIsCompanyMenuOpen((prev) => !prev)}
            disabled={!onSelectCompany}
            aria-label="Empresa ativa"
            aria-haspopup="listbox"
            aria-expanded={isCompanyMenuOpen}
            title={selectedCompany ? selectedCompany.name : 'Selecionar empresa'}
            className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-lg border border-[var(--border-default)] bg-[var(--surface-input)] px-2.5 text-xs transition-colors hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            <Building2 className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
            <span
              className={`min-w-0 flex-1 truncate text-left ${
                selectedCompany
                  ? 'font-medium text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              {selectedCompany ? selectedCompany.name : 'Selecionar empresa...'}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-transform duration-150 ${
                isCompanyMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            type="button"
            onClick={handleOpenCreateCompany}
            title="Cadastrar empresa"
            aria-label="Cadastrar empresa"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>

          <AnimatePresence>
            {isCompanyMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.14, ease: 'easeOut' }}
                role="listbox"
                aria-label="Selecionar empresa ativa"
                className="absolute left-0 top-[calc(100%+6px)] z-50 w-[320px] max-w-[min(340px,calc(100vw-32px))] rounded-xl border border-[var(--border-default)] bg-[var(--surface-card)] p-1.5 shadow-2xl shadow-black/40"
              >
                <CompanyDropdownPanel
                  companies={companies}
                  selectedCompanyId={selectedCompanyId}
                  onSelectCompany={handleSelectCompany}
                  onEditCompany={handleEditCompany}
                  onDeleteCompany={handleDeleteCompany}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Zona central: navegação fixa entre módulos */}
      <ModuleNav
        active={activeModule}
        onNavigateNfView={onNavigateNfView}
        onNavigateDepreciation={onNavigateDepreciation}
        onNavigateBuscador={onNavigateBuscador}
      />

      {/* Zona direita: tema + configurações */}
      <div className="flex items-center justify-end gap-2">
        <div className="flex h-8 shrink-0 items-center gap-0.5 rounded-lg border border-[var(--border-default)] bg-[var(--surface-inset)] p-0.5">
          <button
            type="button"
            onClick={() => onUpdateTheme('light')}
            title="Tema claro"
            aria-label="Ativar tema claro"
            aria-pressed={currentTheme === 'light'}
            className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
              currentTheme === 'light'
                ? 'bg-white text-amber-600 shadow-xs'
                : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onUpdateTheme('dark')}
            title="Tema escuro"
            aria-label="Ativar tema escuro"
            aria-pressed={currentTheme === 'dark'}
            className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
              currentTheme === 'dark'
                ? 'bg-[#27272a] text-emerald-400 shadow-xs'
                : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          title="Configurações do sistema"
          aria-label="Configurações do Sistema"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>
    <CompanyManagementModals />
    </>
  );
}
