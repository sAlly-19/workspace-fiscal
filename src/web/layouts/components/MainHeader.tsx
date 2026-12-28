import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  X,
  Plus,
  FolderOpen,
  AlertCircle,
  ChevronDown,
  Hash,
  Layers,
  Building2,
  Calendar,
  DollarSign,
  Check,
  Loader2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SearchType } from '../../stores/workspace/workspace.types';
import { GlobalHeader, type GlobalCompanyOption } from '../../components/GlobalHeader';

export interface MainHeaderProps {
  onBackToHome?: () => void;
  onNavigateDepreciation?: () => void;
  onNavigateBuscador?: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchType?: SearchType;
  setSearchType?: (type: SearchType) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  currentTheme: string;
  onUpdateTheme: (theme: 'light' | 'dark') => void;
  selectedFolderId: string | null;
  selectedFolderName: string;
  isUploading: boolean;
  onTriggerUploadXml: () => void;
  onImportDirectory: () => void;
  onOpenSettings: () => void;
  uploadError: string | null;
  onDismissUploadError: () => void;
  companies?: GlobalCompanyOption[];
  selectedCompanyId?: string | null;
  onSelectCompany?: (id: string | null) => void;
}

interface SearchOption {
  id: SearchType;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  placeholder: string;
}

const SEARCH_OPTIONS: SearchOption[] = [
  { id: 'all', label: 'Todos os campos', shortLabel: 'Todos', icon: Search, placeholder: 'Buscar notas fiscais... (Ctrl+K)' },
  { id: 'number', label: 'Nº da Nota', shortLabel: 'Nº Nota', icon: Hash, placeholder: 'Buscar por número da nota...' },
  { id: 'type', label: 'Tipo de Documento', shortLabel: 'Tipo', icon: Layers, placeholder: 'Selecione o tipo...' },
  { id: 'issuer', label: 'Fornecedor / Emitente', shortLabel: 'Fornecedor', icon: Building2, placeholder: 'Buscar por fornecedor...' },
  { id: 'date', label: 'Data de Emissão', shortLabel: 'Data', icon: Calendar, placeholder: 'DD/MM/AAAA ou MM/AAAA...' },
  { id: 'value', label: 'Valor da Nota', shortLabel: 'Valor', icon: DollarSign, placeholder: 'Ex: 150,00 ou 1500' },
];

const DOC_TYPES = [
  { id: 'NFE', label: 'NF-e' },
  { id: 'NFCE', label: 'NFC-e' },
  { id: 'NFSE', label: 'NFS-e' },
  { id: 'CTE', label: 'CT-e' },
];

const SECONDARY_BUTTON_CLASS =
  'inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 text-[11.5px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer shrink-0';

const PRIMARY_BUTTON_CLASS =
  'inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-500 px-3 text-[11.5px] font-semibold text-[#052e22] transition-all hover:bg-emerald-400 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 cursor-pointer shrink-0';

export function MainHeader({
  onBackToHome,
  onNavigateDepreciation,
  onNavigateBuscador,
  searchQuery,
  setSearchQuery,
  searchType = 'all',
  setSearchType,
  searchInputRef,
  currentTheme,
  onUpdateTheme,
  selectedFolderId,
  selectedFolderName,
  isUploading,
  onTriggerUploadXml,
  onImportDirectory,
  onOpenSettings,
  uploadError,
  onDismissUploadError,
  companies = [],
  selectedCompanyId = null,
  onSelectCompany,
}: MainHeaderProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownContainerRef = useRef<HTMLDivElement>(null);
  const datePickerRef = useRef<HTMLInputElement>(null);

  const activeOption = SEARCH_OPTIONS.find((opt) => opt.id === searchType) || SEARCH_OPTIONS[0];
  const ActiveIcon = activeOption.icon;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownContainerRef.current && !dropdownContainerRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSelectSearchType = (type: SearchType) => {
    if (type !== searchType) {
      setSearchQuery('');
      setSearchType?.(type);
    }
    setIsDropdownOpen(false);
  };

  const handleDateChange = (val: string) => {
    if (!val) {
      setSearchQuery('');
      return;
    }
    const clean = val.replace(/[^\d/]/g, '');
    const digitsOnly = val.replace(/\D/g, '');
    if (clean.length > val.length || (clean.indexOf('/') === -1 && digitsOnly.length > 2)) {
      if (digitsOnly.length <= 2) {
        setSearchQuery(digitsOnly);
      } else if (digitsOnly.length <= 4) {
        setSearchQuery(`${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2)}`);
      } else {
        setSearchQuery(`${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2, 4)}/${digitsOnly.slice(4, 8)}`);
      }
      return;
    }
    setSearchQuery(clean.slice(0, 10));
  };

  const handleOpenDatePicker = () => {
    try {
      if (datePickerRef.current) {
        if (typeof datePickerRef.current.showPicker === 'function') {
          datePickerRef.current.showPicker();
        } else {
          datePickerRef.current.focus();
        }
      }
    } catch {
      // Ignore unsupported browser environments
    }
  };

  const handleValueChange = (val: string) => {
    const clean = val.replace(/[^\d,\.]/g, '');
    setSearchQuery(clean);
  };

  return (
    <>
      <GlobalHeader
        activeModule="nfview"
        onBackToHome={onBackToHome}
        onNavigateDepreciation={onNavigateDepreciation}
        onNavigateBuscador={onNavigateBuscador}
        companies={companies}
        selectedCompanyId={selectedCompanyId}
        onSelectCompany={onSelectCompany}
        currentTheme={currentTheme}
        onUpdateTheme={onUpdateTheme}
        onOpenSettings={onOpenSettings}
      />

      {/* Sub-toolbar contextual do NF View */}
      <div
        data-testid="nfview-subtoolbar"
        className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-header)] px-4 select-none print:hidden"
      >
        {/* Esquerda: filtro de tipo + busca */}
        <div ref={dropdownContainerRef} className="flex min-w-0 flex-1 items-center gap-2">
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 text-[11.5px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-hover)] cursor-pointer select-none shrink-0"
              title="Filtrar por tipo de busca"
              aria-label="Filtrar por tipo de busca"
              aria-haspopup="true"
              aria-expanded={isDropdownOpen}
            >
              <ActiveIcon className="h-3.5 w-3.5 shrink-0 text-[var(--primary)]" />
              <span>{activeOption.shortLabel}</span>
              <motion.span
                animate={{ rotate: isDropdownOpen ? 180 : 0 }}
                transition={{ duration: 0.15 }}
                className="flex items-center text-[var(--text-muted)]"
              >
                <ChevronDown className="h-3 w-3" />
              </motion.span>
            </button>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.14, ease: 'easeOut' }}
                  className="absolute left-0 top-[calc(100%+6px)] z-50 w-60 rounded-xl border border-[var(--border-default)] bg-[var(--surface-card)] p-1.5 shadow-2xl shadow-black/40"
                  role="menu"
                  aria-label="Filtrar busca por tipo"
                >
                  <div className="px-2.5 py-1.5 text-[10.5px] font-medium text-[var(--text-muted)] select-none">
                    Filtrar busca por
                  </div>
                  <div className="space-y-0.5">
                    {SEARCH_OPTIONS.map((opt) => {
                      const isSelected = searchType === opt.id;
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="menuitem"
                          onClick={() => handleSelectSearchType(opt.id)}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-500/12 text-[var(--primary)]'
                              : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon
                              className={`h-3.5 w-3.5 ${
                                isSelected ? 'text-[var(--primary)]' : 'text-[var(--text-muted)]'
                              }`}
                            />
                            <span>{opt.label}</span>
                          </span>
                          {isSelected && <Check className="h-3.5 w-3.5 text-[var(--primary)]" />}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative flex h-8 w-full min-w-0 max-w-md items-center rounded-lg border border-[var(--border-default)] bg-[var(--surface-input)] transition-all focus-within:border-emerald-500/70 focus-within:ring-2 focus-within:ring-emerald-500/15">
            {searchType === 'type' ? (
              <div className="no-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto px-2.5">
                <span className="hidden shrink-0 text-[11px] text-[var(--text-muted)] md:inline">Tipo:</span>
                {DOC_TYPES.map((t) => {
                  const isSelected = searchQuery.toUpperCase() === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSearchQuery(isSelected ? '' : t.id)}
                      className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-500 text-[#052e22]'
                          : 'border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            ) : searchType === 'date' ? (
              <div className="relative flex h-full flex-1 items-center">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="pd-search-input h-full w-full bg-transparent pl-2.5 pr-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  placeholder={activeOption.placeholder}
                  maxLength={10}
                />
                <input
                  ref={datePickerRef}
                  type="date"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="sr-only"
                  onChange={(e) => {
                    if (e.target.value) {
                      const [y, m, d] = e.target.value.split('-');
                      setSearchQuery(`${d}/${m}/${y}`);
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleOpenDatePicker}
                  className="mr-1 rounded p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--primary)] cursor-pointer"
                  title="Abrir calendário"
                  aria-label="Abrir calendário"
                >
                  <Calendar className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : searchType === 'value' ? (
              <div className="relative flex h-full flex-1 items-center">
                <span className="select-none pl-2.5 text-xs font-semibold text-[var(--text-muted)]">R$</span>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleValueChange(e.target.value)}
                  className="pd-search-input h-full w-full bg-transparent pl-1.5 pr-8 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  placeholder={activeOption.placeholder}
                />
              </div>
            ) : (
              <div className="relative flex h-full flex-1 items-center">
                <Search className="ml-2.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pd-search-input h-full w-full bg-transparent pl-2 pr-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  placeholder={activeOption.placeholder}
                />
              </div>
            )}

            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mr-2 shrink-0 rounded-md p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                title="Limpar busca (Esc)"
                aria-label="Limpar busca"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : searchType !== 'type' ? (
              <div className="pointer-events-none mr-2.5 flex shrink-0 items-center gap-1 select-none">
                <kbd className="pd-kbd">Ctrl K</kbd>
                <kbd className="pd-kbd">/</kbd>
              </div>
            ) : null}
          </div>
        </div>

        {/* Direita: importações */}
        <div className="flex shrink-0 items-center gap-2">
          {typeof window !== 'undefined' && (window as any).api?.openDirectory && (
            <button
              type="button"
              onClick={onImportDirectory}
              disabled={isUploading}
              className={SECONDARY_BUTTON_CLASS}
              title="Importar todos os XMLs de uma pasta"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span>Importar pasta</span>
            </button>
          )}

          <button
            type="button"
            onClick={onTriggerUploadXml}
            disabled={isUploading}
            className={PRIMARY_BUTTON_CLASS}
            title={selectedFolderId ? `Importar XML na pasta "${selectedFolderName}"` : 'Importar arquivos XML'}
          >
            {isUploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            <span>{isUploading ? 'Importando...' : 'Importar XML'}</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-red-500/20 bg-red-500/10 px-4 py-2 text-xs text-[var(--danger)]">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
          <button
            type="button"
            onClick={onDismissUploadError}
            className="shrink-0 transition-opacity hover:opacity-70 cursor-pointer"
            aria-label="Fechar aviso"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </>
  );
}
