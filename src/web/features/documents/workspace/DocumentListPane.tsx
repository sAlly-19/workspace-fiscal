import React from 'react';
import {
  CheckSquare,
  Square,
  FolderOpen,
  Printer,
  MoveRight,
  Trash2,
  X,
  UploadCloud,
  PackagePlus,
} from 'lucide-react';
import { EmptyState } from '../../../components/EmptyState';
import { DocumentCardSkeleton } from '../../../components/Skeleton';

export interface DocumentListPaneProps {
  listWidth: number;
  currentTheme: string;
  filteredDocuments: any[];
  selectedDocumentId: string | null;
  selectedDocIds: string[];
  selectedFolderName: string;
  allFilteredSelected: boolean;
  isDocsLoading: boolean;
  searchQuery: string;
  hiddenCount?: number;
  onSelectAllDocs: (checked: boolean) => void;
  onSelectDocument: (id: string, label?: string) => void;
  onToggleDocSelection: (id: string) => void;
  onBatchPrint: (docIdsToPrint?: string[]) => void;
  onOpenBulkMove: () => void;
  onTriggerBulkDelete: () => void;
  onClearDocSelection: () => void;
  onSetMovingDocId: (id: string) => void;
  onTriggerSingleDelete: (id: string, docLabel: string) => void;
  onTriggerUploadXml: () => void;
  onDepreciateDoc?: (docId: string) => void;
  immobilizedDocNumbers?: Set<string>;
}

export const INITIAL_BATCH_SIZE = 50;
export const BATCH_INCREMENT = 30;

function normalizeDocType(type?: string): { label: string; badgeClass: string } {
  const t = (type || 'NFE').toUpperCase().replace(/[^A-Z]/g, '');
  if (t.includes('CTE')) return { label: 'CT-e', badgeClass: 'pd-badge pd-badge-cte' };
  if (t.includes('NFSE')) return { label: 'NFS-e', badgeClass: 'pd-badge pd-badge-nfse' };
  if (t.includes('NFCE')) return { label: 'NFC-e', badgeClass: 'pd-badge pd-badge-nfe' };
  return { label: 'NF-e', badgeClass: 'pd-badge pd-badge-nfe' };
}

function formatAmount(value?: number): string {
  return (Number(value) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatDateTimeParts(value?: string): { date: string; time: string } {
  if (!value) return { date: '—', time: '' };
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return { date: '—', time: '' };
  return {
    date: d.toLocaleDateString('pt-BR'),
    time: d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
  };
}

interface DocumentCardItemProps {
  doc: any;
  isSelected: boolean;
  isChecked: boolean;
  currentTheme: string;
  onSelectDocument: (id: string, label?: string) => void;
  onToggleDocSelection: (id: string) => void;
  onSetMovingDocId: (id: string) => void;
  onTriggerSingleDelete: (id: string, docLabel: string) => void;
  onDepreciateDoc?: (docId: string) => void;
  isImmobilized?: boolean;
}

const DocumentCardItem = React.memo(function DocumentCardItem({
  doc,
  isSelected,
  isChecked,
  currentTheme,
  onSelectDocument,
  onToggleDocSelection,
  onSetMovingDocId,
  onTriggerSingleDelete,
  onDepreciateDoc,
  isImmobilized,
}: DocumentCardItemProps) {
  const isLight = currentTheme === 'light';
  const typeInfo = normalizeDocType(doc.type);
  const { date, time } = formatDateTimeParts(doc.issueDate);

  const actionBtnClass = `p-1 rounded-md transition-colors cursor-pointer ${
    isLight
      ? 'text-[#71717a] hover:bg-emerald-500/10 hover:text-emerald-700'
      : 'text-[#a1a1aa] hover:bg-emerald-500/15 hover:text-emerald-300'
  }`;

  return (
    <div
      data-doc-id={doc.id}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('application/fiscal-document-id', doc.id);
      }}
      onClick={() => onSelectDocument(doc.id, `${doc.type} ${doc.number || ''}`)}
      className={`group relative pl-7 pr-3 py-2.5 border-b transition-colors cursor-pointer ${
        isLight ? 'border-[#e4e4e7]' : 'border-[#27272a]'
      } ${
        isSelected
          ? isLight
            ? 'bg-emerald-500/8 ring-1 ring-inset ring-emerald-500/40'
            : 'bg-[#142626] ring-1 ring-inset ring-emerald-500/40'
          : isChecked
          ? isLight
            ? 'bg-emerald-500/5'
            : 'bg-emerald-500/[0.04]'
          : isLight
          ? 'bg-white hover:bg-[#fafafa]'
          : 'bg-[#111114] hover:bg-[#18181b]'
      }`}
      title="Clique para visualizar o DANFE ou arraste para uma pasta do workspace"
    >
      {/* Multi-select checkbox */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleDocSelection(doc.id);
        }}
        aria-label={isChecked ? 'Desmarcar documento' : 'Selecionar documento'}
        aria-pressed={isChecked}
        className={`absolute left-1.5 top-2.5 p-0.5 rounded transition-opacity cursor-pointer ${
          isChecked || isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
        } ${isLight ? 'text-[#a1a1aa] hover:text-[#09090b]' : 'text-[#71717a] hover:text-white'}`}
      >
        {isChecked ? (
          <CheckSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Square className="w-3.5 h-3.5" />
        )}
      </button>

      {/* Line 1: number + series + type badge */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span className={`mono-num text-[11.5px] font-semibold truncate ${isLight ? 'text-[#09090b]' : 'text-[#fafafa]'}`}>
            {typeInfo.label} {doc.number || 'S/N'}
          </span>
          {doc.series && (
            <span className="mono-num text-[10px] text-[#71717a] shrink-0">{doc.series}</span>
          )}
        </div>
        <span className={`${typeInfo.badgeClass} shrink-0`}>
          {typeInfo.label}
          {doc.series ? ` ${doc.series}` : ''}
        </span>
      </div>

      {/* Line 2: issuer */}
      <div
        className={`mt-1 text-[12px] font-medium truncate ${isLight ? 'text-[#18181b]' : 'text-[#e4e4e7]'}`}
        title={doc.issuerName || 'Não informado'}
      >
        {doc.issuerName || 'Não informado'}
      </div>

      {/* Line 3: date + total */}
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <span className="mono-num text-[10.5px] text-[#71717a] truncate">
          {date}
          {time ? ` · ${time}` : ''}
        </span>
        <span
          className={`mono-num text-[12px] font-semibold whitespace-nowrap ${
            isLight ? 'text-emerald-700' : 'text-emerald-400'
          }`}
        >
          {formatAmount(doc.totalAmount)}
        </span>
      </div>

      {/* Hover actions */}
      <div
        className={`absolute top-2 right-2 hidden group-hover:flex group-focus-within:flex items-center gap-0.5 rounded-lg border px-0.5 py-0.5 ${
          isSelected
            ? isLight
              ? 'bg-white border-emerald-500/25'
              : 'bg-[#0f1f1c] border-emerald-500/25'
            : isLight
            ? 'bg-white border-[#d4d4d8]'
            : 'bg-[#18181b] border-[#3f3f46]'
        }`}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDepreciateDoc?.(doc.id);
          }}
          className={`p-1 rounded-md transition-colors cursor-pointer ${
            isImmobilized
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
              : isLight
              ? 'text-[#71717a] hover:bg-emerald-500/10 hover:text-emerald-700'
              : 'text-[#a1a1aa] hover:bg-emerald-500/15 hover:text-emerald-300'
          }`}
          title={
            isImmobilized
              ? 'Nota já possui item imobilizado (clique para adicionar outro)'
              : 'Depreciar nota (Imobilizado)'
          }
          aria-label="Depreciar nota"
        >
          <PackagePlus className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSetMovingDocId(doc.id);
          }}
          className={actionBtnClass}
          title="Mover para outra pasta"
          aria-label="Mover para outra pasta"
        >
          <MoveRight className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelectDocument(doc.id);
            setTimeout(() => window.print(), 150);
          }}
          className={actionBtnClass}
          title="Imprimir DANFE"
          aria-label="Imprimir DANFE"
        >
          <Printer className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onTriggerSingleDelete(doc.id, `Nº ${doc.number || 'S/N'}`);
          }}
          className={`p-1 rounded-md transition-colors cursor-pointer ${
            isLight
              ? 'text-[#71717a] hover:bg-red-500/10 hover:text-red-600'
              : 'text-[#a1a1aa] hover:bg-red-500/15 hover:text-red-400'
          }`}
          title="Remover documento"
          aria-label="Remover documento"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
});

export function DocumentListPane({
  listWidth,
  currentTheme,
  filteredDocuments,
  selectedDocumentId,
  selectedDocIds,
  selectedFolderName,
  allFilteredSelected,
  isDocsLoading,
  searchQuery,
  hiddenCount,
  onSelectAllDocs,
  onSelectDocument,
  onToggleDocSelection,
  onBatchPrint,
  onOpenBulkMove,
  onTriggerBulkDelete,
  onClearDocSelection,
  onSetMovingDocId,
  onTriggerSingleDelete,
  onTriggerUploadXml,
  onDepreciateDoc,
  immobilizedDocNumbers,
}: DocumentListPaneProps) {
  const isLight = currentTheme === 'light';
  const [renderedCount, setRenderedCount] = React.useState(INITIAL_BATCH_SIZE);

  React.useEffect(() => {
    setRenderedCount(INITIAL_BATCH_SIZE);
  }, [selectedFolderName, searchQuery, filteredDocuments]);

  const selectedIndex = selectedDocumentId
    ? filteredDocuments.findIndex((d) => d.id === selectedDocumentId)
    : -1;
  const effectiveRenderedCount =
    selectedIndex >= renderedCount
      ? Math.min(filteredDocuments.length, selectedIndex + 1)
      : renderedCount;

  const visibleDocuments = filteredDocuments.slice(0, effectiveRenderedCount);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    if (target.scrollHeight - target.scrollTop - target.clientHeight < 300) {
      if (effectiveRenderedCount < filteredDocuments.length) {
        setRenderedCount((prev) =>
          Math.min(
            filteredDocuments.length,
            Math.max(prev, effectiveRenderedCount) + BATCH_INCREMENT
          )
        );
      }
    }
  };

  return (
    <div
      style={{ width: `${listWidth}px` }}
      className={`h-full flex flex-col shrink-0 print:hidden overflow-hidden relative border-r ${
        isLight ? 'bg-white border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'
      }`}
    >
      {/* List Header */}
      <div
        className={`h-11 px-3 border-b flex items-center justify-between shrink-0 gap-2 ${
          isLight ? 'bg-white border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 pr-1">
          {filteredDocuments.length > 0 && (
            <button
              onClick={() => onSelectAllDocs(!allFilteredSelected)}
              className={`transition-colors cursor-pointer shrink-0 ${
                isLight ? 'text-[#a1a1aa] hover:text-[#09090b]' : 'text-[#71717a] hover:text-white'
              }`}
              title={allFilteredSelected ? 'Desmarcar todos' : 'Selecionar todos os documentos'}
              aria-label={allFilteredSelected ? 'Desmarcar todos' : 'Selecionar todos os documentos'}
            >
              {allFilteredSelected ? (
                <CheckSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Square className="w-3.5 h-3.5" />
              )}
            </button>
          )}
          <span
            className={`text-[12.5px] font-semibold truncate ${isLight ? 'text-[#09090b]' : 'text-[#fafafa]'}`}
            title={selectedFolderName}
          >
            Documentos
          </span>
          <span
            className={`mono-num text-[10.5px] px-1.5 py-0.5 rounded shrink-0 ${
              isLight ? 'bg-[#f4f4f5] text-[#71717a]' : 'bg-[#18181b] text-[#a1a1aa] border border-[#27272a]'
            }`}
            title={`${filteredDocuments.length} documentos em ${selectedFolderName}`}
          >
            {filteredDocuments.length}
          </span>
          {Boolean(hiddenCount && hiddenCount > 0) && (
            <span
              title={`${hiddenCount} notas sem número/identificação estão ocultas pelas configurações`}
              className="mono-num px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20 shrink-0"
            >
              {hiddenCount} ocultas
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {filteredDocuments.length > 0 && (
            <button
              onClick={() => onBatchPrint()}
              className={`p-1.5 rounded-md text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                isLight
                  ? 'text-[#52525b] hover:text-emerald-700 hover:bg-emerald-500/8'
                  : 'text-[#a1a1aa] hover:text-emerald-300 hover:bg-emerald-500/10'
              }`}
              title="Exportar todas as notas em PDF / Imprimir em lote"
              aria-label="Exportar lote em PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Exportar lote</span>
            </button>
          )}
          {selectedDocIds.length > 0 && (
            <span className="mono-num text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
              {selectedDocIds.length} sel.
            </span>
          )}
        </div>
      </div>

      {/* Bulk Actions Toolbar */}
      {selectedDocIds.length > 0 && (
        <div
          className={`px-2.5 py-1.5 border-b flex items-center justify-between gap-1.5 text-xs animate-in fade-in slide-in-from-top-1 ${
            isLight ? 'bg-[#fafafa] border-[#e4e4e7]' : 'bg-[#0d0d10] border-[#27272a]'
          }`}
        >
          <div className="flex items-center gap-1.5 shrink-0 select-none">
            <span className="mono-num px-1.5 py-0.5 rounded text-[10.5px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
              {selectedDocIds.length}
            </span>
            <span className={`text-[10.5px] font-medium whitespace-nowrap ${isLight ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}>
              {selectedDocIds.length === 1 ? 'selecionado' : 'selecionados'}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => onBatchPrint(selectedDocIds)}
              className="h-7 px-2 bg-emerald-500 hover:bg-emerald-400 text-[#022c22] rounded-md text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Exportar e imprimir notas fiscais selecionadas em PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>PDF</span>
            </button>

            <button
              onClick={onOpenBulkMove}
              className={`h-7 px-2 rounded-md text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                isLight
                  ? 'bg-white hover:bg-[#f4f4f5] text-[#3f3f46] border-[#d4d4d8]'
                  : 'bg-[#18181b] hover:bg-[#27272a] text-[#d4d4d8] border-[#3f3f46]'
              }`}
              title="Mover selecionados para outra pasta"
            >
              <MoveRight className="w-3 h-3" />
              <span>Mover</span>
            </button>

            <button
              onClick={onTriggerBulkDelete}
              className={`h-7 px-2 rounded-md text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                isLight
                  ? 'bg-red-50 hover:bg-red-100/80 text-red-600 border-red-200'
                  : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/20'
              }`}
              title="Excluir documentos selecionados"
            >
              <Trash2 className="w-3 h-3" />
              <span>Excluir</span>
            </button>

            <button
              onClick={onClearDocSelection}
              className={`h-7 w-7 flex items-center justify-center rounded-md transition-colors cursor-pointer shrink-0 ${
                isLight
                  ? 'text-[#a1a1aa] hover:text-[#09090b] hover:bg-[#e4e4e7]'
                  : 'text-[#a1a1aa] hover:text-white hover:bg-[#27272a]'
              }`}
              title="Limpar seleção"
              aria-label="Limpar seleção"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Dense Document List */}
      <div onScroll={handleScroll} className="flex-1 overflow-y-auto">
        {isDocsLoading && filteredDocuments.length === 0 ? (
          <div className="p-2 space-y-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <DocumentCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          visibleDocuments.map((doc) => (
            <DocumentCardItem
              key={doc.id}
              doc={doc}
              isSelected={selectedDocumentId === doc.id}
              isChecked={selectedDocIds.includes(doc.id)}
              currentTheme={currentTheme}
              onSelectDocument={onSelectDocument}
              onToggleDocSelection={onToggleDocSelection}
              onSetMovingDocId={onSetMovingDocId}
              onTriggerSingleDelete={onTriggerSingleDelete}
              onDepreciateDoc={onDepreciateDoc}
              isImmobilized={Boolean(doc.number && immobilizedDocNumbers?.has(doc.number.trim()))}
            />
          ))
        )}

        {filteredDocuments.length === 0 && !isDocsLoading && (
          <div className="p-3">
            <EmptyState
              icon="file"
              title="Nenhum XML nesta pasta"
              description={
                searchQuery
                  ? 'Tente outra busca ou remova os filtros.'
                  : 'Solte arquivos XML ou pastas ZIP aqui para importar.'
              }
              ctaLabel="Importar XML"
              ctaIcon={<UploadCloud className="w-3.5 h-3.5" />}
              onCta={onTriggerUploadXml}
            />
          </div>
        )}
      </div>
    </div>
  );
}
