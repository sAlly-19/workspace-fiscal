import {
  FileText,
  Table,
  Code2,
  ChevronLeft,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Copy,
  Check,
  Download,
  Printer,
  Search,
  ChevronUp,
  ChevronDown,
  X,
  PackagePlus,
  MoreVertical,
} from 'lucide-react';
import React from 'react';
import { motion } from 'motion/react';
import { resolveFiscalStatus } from './fiscal-status.utils';

export type PreviewMode = 'visualizar' | 'dados' | 'xml';

interface TabItem {
  id: PreviewMode;
  label: string;
  shortLabel?: string;
  icon: typeof FileText;
}

const TABS: TabItem[] = [
  { id: 'visualizar', label: 'DANFE', shortLabel: 'DANFE', icon: FileText },
  { id: 'dados', label: 'Auditoria Tributária', shortLabel: 'Auditoria', icon: Table },
  { id: 'xml', label: 'XML Bruto', shortLabel: 'XML', icon: Code2 },
];

export interface MoreActionsDropdownProps {
  currentTheme: string;
  accessKey?: string;
  copiedKey: boolean;
  handleCopyKey: () => void;
  mode: PreviewMode;
  copiedXml: boolean;
  handleCopyXml: () => void;
  handleDownloadXml: () => void;
  onDepreciate?: () => void;
  isOpen?: boolean;
}

export function MoreActionsDropdown({
  currentTheme,
  accessKey,
  copiedKey,
  handleCopyKey,
  mode,
  copiedXml,
  handleCopyXml,
  handleDownloadXml,
  onDepreciate,
  isOpen,
}: MoreActionsDropdownProps) {
  const itemClass = `w-full flex items-center gap-2 px-2.5 py-2 text-xs rounded-lg transition-colors cursor-pointer text-left ${
    currentTheme === 'light'
      ? 'hover:bg-[#f4f4f5] text-[#3f3f46]'
      : 'hover:bg-[#27272a] text-[#d4d4d8]'
  }`;

  return (
    <details
      className="relative shrink-0 group"
      open={isOpen}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          e.currentTarget.removeAttribute('open');
        }
      }}
    >
      <summary
        title="Mais ações do documento"
        aria-label="Mais ações"
        className={`list-none [&::-webkit-details-marker]:hidden p-1.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-center select-none ${
          currentTheme === 'light'
            ? 'bg-white hover:bg-[#f4f4f5] text-[#52525b] hover:text-[#09090b] border-[#d4d4d8] group-open:bg-[#e4e4e7] group-open:border-[#a1a1aa] group-open:text-[#09090b]'
            : 'bg-[#18181b] hover:bg-[#27272a] text-[#a1a1aa] hover:text-white border-[#27272a] group-open:bg-[#27272a] group-open:border-[#3f3f46] group-open:text-white'
        }`}
      >
        <MoreVertical className="w-4 h-4" />
      </summary>

      <div
        role="menu"
        className={`absolute right-0 top-full mt-1.5 w-56 rounded-xl border p-1 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-100 ${
          currentTheme === 'light'
            ? 'bg-white border-[#e4e4e7] text-[#09090b] shadow-black/10'
            : 'bg-[#18181b] border-[#27272a] text-[#fafafa] shadow-black/60'
        }`}
      >
        {accessKey && (
          <button type="button" role="menuitem" onClick={handleCopyKey} className={itemClass}>
            {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedKey ? 'Chave copiada!' : 'Copiar Chave de Acesso'}</span>
          </button>
        )}

        <button
          type="button"
          role="menuitem"
          onClick={(e) => {
            handleDownloadXml();
            e.currentTarget.closest('details')?.removeAttribute('open');
          }}
          className={itemClass}
        >
          <Download className="w-3.5 h-3.5" />
          <span>Baixar Arquivo XML</span>
        </button>

        {mode === 'xml' && (
          <button type="button" role="menuitem" onClick={handleCopyXml} className={itemClass}>
            {copiedXml ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedXml ? 'XML copiado!' : 'Copiar Conteúdo XML'}</span>
          </button>
        )}

        {onDepreciate && (
          <>
            <div className={`my-1 border-t ${currentTheme === 'light' ? 'border-[#e4e4e7]' : 'border-[#27272a]'}`} />
            <button
              type="button"
              role="menuitem"
              onClick={(e) => {
                onDepreciate();
                e.currentTarget.closest('details')?.removeAttribute('open');
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer text-left ${
                currentTheme === 'light'
                  ? 'hover:bg-emerald-50 text-emerald-700'
                  : 'hover:bg-emerald-500/10 text-emerald-400'
              }`}
            >
              <PackagePlus className="w-3.5 h-3.5" />
              <span>Depreciar Nota (Imobilizado)</span>
            </button>
          </>
        )}
      </div>
    </details>
  );
}

export interface PreviewToolbarProps {
  currentTheme: string;
  mode: PreviewMode;
  setMode: (mode: PreviewMode) => void;
  onBackToList?: () => void;
  // Zoom
  zoomLevel: number;
  handleZoomIn: () => void;
  handleZoomOut: () => void;
  handleZoomReset: () => void;
  handleFitWidth: () => void;
  // Ações
  accessKey?: string;
  copiedKey: boolean;
  handleCopyKey: () => void;
  copiedXml: boolean;
  handleCopyXml: () => void;
  handleDownloadXml: () => void;
  handlePrint: () => void;
  onDepreciate?: () => void;
  // Status Fiscal (IMP-019)
  protocolStatus?: string;
  hasAuthorizationProtocol?: boolean;
  documentStatus?: string;
  // Busca Local na Nota
  searchTerm?: string;
  setSearchTerm?: (term: string) => void;
  searchCurrentIndex?: number;
  searchTotalCount?: number;
  onSearchNext?: () => void;
  onSearchPrev?: () => void;
  onSearchClear?: () => void;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
}

export function PreviewToolbar({
  currentTheme,
  mode,
  setMode,
  onBackToList,
  zoomLevel,
  handleZoomIn,
  handleZoomOut,
  handleZoomReset,
  handleFitWidth,
  accessKey,
  copiedKey,
  handleCopyKey,
  copiedXml,
  handleCopyXml,
  handleDownloadXml,
  handlePrint,
  onDepreciate,
  protocolStatus,
  hasAuthorizationProtocol,
  documentStatus,
  searchTerm,
  setSearchTerm,
  searchCurrentIndex,
  searchTotalCount,
  onSearchNext,
  onSearchPrev,
  onSearchClear,
  searchInputRef,
}: PreviewToolbarProps) {
  const isLight = currentTheme === 'light';
  const statusInfo = resolveFiscalStatus({
    protocolStatus,
    hasAuthorizationProtocol,
    documentStatus,
  });

  return (
    <div
      className={`min-h-[48px] py-1.5 border-b flex items-center px-3 md:px-4 justify-between shrink-0 print:hidden gap-2 ${
        isLight ? 'bg-white border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'
      }`}
    >
      <div className="flex items-center gap-2 shrink-0">
        {/* Mobile Back Button */}
        {onBackToList && (
          <button
            onClick={onBackToList}
            className={`lg:hidden flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              isLight
                ? 'bg-[#f4f4f5] hover:bg-[#e4e4e7] text-[#09090b] border-[#d4d4d8]'
                : 'bg-[#18181b] hover:bg-[#27272a] text-white border-[#3f3f46]'
            }`}
            title="Voltar à lista de documentos"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Lista</span>
          </button>
        )}

        {/* Mode Switcher — Segmented Control */}
        <div
          className={`flex items-center gap-0.5 p-0.5 rounded-[10px] border relative ${
            isLight ? 'bg-[#f4f4f5] border-[#e4e4e7]' : 'bg-[#09090b] border-[#27272a]'
          }`}
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = mode === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setMode(tab.id)}
                className={`relative flex items-center gap-1.5 px-2.5 md:px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer select-none z-10 ${
                  isActive
                    ? isLight
                      ? 'text-[#09090b]'
                      : 'text-[#fafafa]'
                    : isLight
                    ? 'text-[#71717a] hover:text-[#09090b]'
                    : 'text-[#a1a1aa] hover:text-[#fafafa]'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="previewActiveTabPill"
                    className={`absolute inset-0 rounded-lg border ${
                      isLight
                        ? 'bg-white border-[#d4d4d8] shadow-xs'
                        : 'bg-[#27272a] border-[#3f3f46]'
                    }`}
                    transition={{
                      type: 'spring',
                      stiffness: 450,
                      damping: 32,
                    }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'opacity-70'}`} />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel || tab.label}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Zoom Controls (Active in Visualizar mode) */}
        {mode === 'visualizar' && (
          <div
            className={`hidden md:flex items-center gap-0.5 px-1 py-0.5 rounded-[10px] border select-none ${
              isLight
                ? 'bg-[#f4f4f5] border-[#e4e4e7] text-[#3f3f46]'
                : 'bg-[#09090b] border-[#27272a] text-[#fafafa]'
            }`}
          >
            <button
              onClick={handleZoomOut}
              disabled={zoomLevel <= 50}
              title="Diminuir Zoom (Ctrl -)"
              className={`p-1.5 rounded-md transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                isLight
                  ? 'hover:bg-white text-[#52525b]'
                  : 'hover:bg-[#18181b] text-[#a1a1aa] hover:text-white'
              }`}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleZoomReset}
              title="Resetar Zoom para 100% (Ctrl 0)"
              className={`px-1.5 py-1 text-[11px] font-mono font-medium rounded-md transition-colors cursor-pointer min-w-[48px] text-center tabular-nums ${
                isLight ? 'hover:bg-white text-[#3f3f46]' : 'hover:bg-[#18181b] text-[#d4d4d8]'
              }`}
            >
              {zoomLevel}%
            </button>
            <button
              onClick={handleZoomIn}
              disabled={zoomLevel >= 250}
              title="Aumentar Zoom (Ctrl +)"
              className={`p-1.5 rounded-md transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                isLight
                  ? 'hover:bg-white text-[#52525b]'
                  : 'hover:bg-[#18181b] text-[#a1a1aa] hover:text-white'
              }`}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <div className={`w-px h-3.5 mx-0.5 ${isLight ? 'bg-[#d4d4d8]' : 'bg-[#27272a]'}`} />
            <button
              onClick={handleFitWidth}
              title="Ajustar à largura da janela"
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                isLight
                  ? 'hover:bg-white text-[#52525b]'
                  : 'hover:bg-[#18181b] text-[#a1a1aa] hover:text-white'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Right Controls: Search, Status, Print, More Actions Dropdown */}
      <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
        {/* In-Document Search Input */}
        {setSearchTerm && (
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs transition-all ${
              isLight
                ? 'bg-[#f4f4f5] border-[#d4d4d8] text-[#09090b] focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-500/15'
                : 'bg-[#09090b] border-[#27272a] text-[#fafafa] focus-within:border-emerald-500/70 focus-within:bg-[#18181b] focus-within:ring-2 focus-within:ring-emerald-500/15'
            }`}
          >
            <Search className="w-3.5 h-3.5 opacity-50 shrink-0" />
            <input
              ref={searchInputRef as any}
              type="text"
              value={searchTerm || ''}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (e.shiftKey) {
                    onSearchPrev?.();
                  } else {
                    onSearchNext?.();
                  }
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  onSearchClear?.();
                  if (searchInputRef && 'current' in searchInputRef && searchInputRef.current) {
                    searchInputRef.current.blur();
                  }
                }
              }}
              placeholder="Buscar na nota... (Ctrl+F)"
              className="bg-transparent border-none outline-none text-xs w-24 sm:w-32 md:w-36 focus:w-40 transition-all duration-200 placeholder:opacity-50"
            />
            {searchTerm && (
              <div className="flex items-center gap-0.5 shrink-0 ml-1">
                <span
                  className={`text-[10px] font-mono px-1 py-0.5 rounded font-semibold tabular-nums ${
                    searchTotalCount && searchTotalCount > 0
                      ? isLight
                        ? 'bg-emerald-500/15 text-emerald-700'
                        : 'bg-emerald-500/15 text-emerald-300'
                      : isLight
                      ? 'bg-[#e4e4e7] text-[#71717a]'
                      : 'bg-[#27272a] text-[#a1a1aa]'
                  }`}
                >
                  {searchTotalCount && searchTotalCount > 0
                    ? `${(searchCurrentIndex ?? 0) + 1}/${searchTotalCount}`
                    : '0/0'}
                </span>
                <button
                  type="button"
                  onClick={onSearchPrev}
                  disabled={!searchTotalCount || searchTotalCount === 0}
                  className="p-1 rounded hover:bg-black/10 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  title="Ocorrência Anterior (Shift+Enter / ↑)"
                >
                  <ChevronUp className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={onSearchNext}
                  disabled={!searchTotalCount || searchTotalCount === 0}
                  className="p-1 rounded hover:bg-black/10 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  title="Próxima Ocorrência (Enter / ↓)"
                >
                  <ChevronDown className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={onSearchClear}
                  className="p-1 rounded hover:bg-black/10 cursor-pointer text-[#71717a] hover:text-[#a1a1aa]"
                  title="Limpar busca (Esc)"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Status Fiscal Pill (IMP-019) */}
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border ${statusInfo.badgeClass}`}
          title={statusInfo.description}
        >
          {statusInfo.category === 'AUTHORIZED' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
          {statusInfo.category === 'CANCELLED_DENIED' && <span className="w-1.5 h-1.5 rounded-full bg-red-400" />}
          {statusInfo.category === 'UNAUTHORIZED_OR_DRAFT' && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
          <span>{statusInfo.badgeText}</span>
        </div>

        <div className={`w-px h-4 mx-0.5 ${isLight ? 'bg-[#d4d4d8]' : 'bg-[#27272a]'}`} />

        {/* Primary Action Button: Print / PDF */}
        <button
          onClick={handlePrint}
          className="flex items-center justify-center p-2 bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-[#022c22] rounded-lg transition-all cursor-pointer shrink-0"
          title="Imprimir ou Salvar em PDF"
          aria-label="Imprimir ou Salvar em PDF"
        >
          <Printer className="w-4 h-4" />
        </button>

        {/* Secondary Actions Dropdown */}
        <MoreActionsDropdown
          currentTheme={currentTheme}
          accessKey={accessKey}
          copiedKey={copiedKey}
          handleCopyKey={handleCopyKey}
          mode={mode}
          copiedXml={copiedXml}
          handleCopyXml={handleCopyXml}
          handleDownloadXml={handleDownloadXml}
          onDepreciate={onDepreciate}
        />
      </div>
    </div>
  );
}
