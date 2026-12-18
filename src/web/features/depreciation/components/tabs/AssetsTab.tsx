import React from 'react';
import {
  Calendar, Plus, Search, X, RotateCcw,
  ArchiveRestore, Archive, Edit2, Trash2, Eye,
} from 'lucide-react';
import { formatCentsBRL, formatDateBR } from '../../utils/formatters';

export type AssetSortField = 'supplier' | 'documentNumber' | 'category' | 'acquisitionValue' | 'annualRate' | 'acquisitionDate';
export type SortDirection = 'asc' | 'desc';

export interface AssetsTabProps {
  isLight: boolean;
  totalAssetsCount: number;
  filteredAssets: any[];
  filteredTotalValue: number;
  selectedAssetIds: Set<string>;
  setSelectedAssetIds: (ids: Set<string>) => void;
  searchAssets: string;
  setSearchAssets: (s: string) => void;
  categoryFilter: string;
  setCategoryFilter: (c: string) => void;
  statusFilter: 'ALL' | 'ACTIVE' | 'DISPOSED';
  setStatusFilter: (s: 'ALL' | 'ACTIVE' | 'DISPOSED') => void;
  yearFilter: string;
  setYearFilter: (y: string) => void;
  availableYears: string[];
  categories: any[];
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onToggleSort: (field: AssetSortField) => void;
  renderSortIndicator: (field: AssetSortField) => React.ReactNode;
  onOpenNewAsset: () => void;
  onOpenRetroBatch: () => void;
  onOpenAssetHistory: (asset: any) => void;
  onOpenEditAsset: (asset: any) => void;
  onOpenDispose: (asset: any) => void;
  onOpenReactivate: (asset: any) => void;
  onConfirmDelete: (asset: any) => void;
}

/** Percentual visual da vida útil decorrida com base na taxa anual e data de aquisição (apenas exibição). */
function usefulLifeProgress(asset: any): { elapsedMonths: number; lifeMonths: number; percent: number } {
  const annualRate = Number(asset?.annualRate) || 0;
  if (annualRate <= 0) return { elapsedMonths: 0, lifeMonths: 0, percent: 0 };
  const lifeMonths = Math.max(1, Math.round(1200 / annualRate));
  const acquired = asset?.acquisitionDate ? new Date(asset.acquisitionDate) : null;
  if (!acquired || Number.isNaN(acquired.getTime())) return { elapsedMonths: 0, lifeMonths, percent: 0 };
  const now = new Date();
  const months =
    (now.getFullYear() - acquired.getFullYear()) * 12 +
    (now.getMonth() - acquired.getMonth()) -
    (now.getDate() < acquired.getDate() ? 1 : 0);
  const elapsedMonths = Math.max(0, Math.min(lifeMonths, months));
  const percent = Math.min(100, Math.round((elapsedMonths / lifeMonths) * 100));
  return { elapsedMonths, lifeMonths, percent };
}

export function AssetsTab({
  isLight,
  totalAssetsCount,
  filteredAssets,
  filteredTotalValue,
  selectedAssetIds,
  setSelectedAssetIds,
  searchAssets,
  setSearchAssets,
  categoryFilter,
  setCategoryFilter,
  statusFilter,
  setStatusFilter,
  yearFilter,
  setYearFilter,
  availableYears,
  categories,
  hasActiveFilters,
  onResetFilters,
  onToggleSort,
  renderSortIndicator,
  onOpenNewAsset,
  onOpenRetroBatch,
  onOpenAssetHistory,
  onOpenEditAsset,
  onOpenDispose,
  onOpenReactivate,
  onConfirmDelete,
}: AssetsTabProps) {
  const selectClass = `px-2.5 py-1.5 rounded-lg border text-[11.5px] cursor-pointer outline-none focus:border-emerald-500/60 ${
    isLight
      ? 'bg-white border-[#d4d4d8] text-[#3f3f46]'
      : 'bg-[#18181b] border-[#3f3f46] text-[#d4d4d8]'
  }`;
  const headBtnClass = `px-3 py-2.5 text-[11px] font-medium cursor-pointer transition-colors select-none whitespace-nowrap ${
    isLight ? 'text-[#71717a] hover:text-emerald-700' : 'text-[#a1a1aa] hover:text-emerald-400'
  }`;

  return (
    <div className="p-5 md:p-6 max-w-[1400px] mx-auto space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h2 className={`text-[15px] font-semibold tracking-tight ${isLight ? 'text-[#09090b]' : 'text-[#fafafa]'}`}>
            Bens e notas fiscais
          </h2>
          <span className={`mono-num text-[10.5px] px-2 py-0.5 rounded-full border ${isLight ? 'bg-[#f4f4f5] text-[#52525b] border-[#e4e4e7]' : 'bg-[#18181b] text-[#a1a1aa] border-[#27272a]'}`}>
            {filteredAssets.length} de {totalAssetsCount} {totalAssetsCount === 1 ? 'bem' : 'bens'}
          </span>
          <span className={`mono-num text-[10.5px] px-2 py-0.5 rounded-full border ${isLight ? 'bg-emerald-500/8 text-emerald-700 border-emerald-500/25' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
            Total {formatCentsBRL(filteredTotalValue)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {selectedAssetIds.size > 0 && (
            <button
              onClick={onOpenRetroBatch}
              className="px-3 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-500 border border-amber-500/25 rounded-lg text-[11.5px] font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Calendar className="w-3.5 h-3.5" /> Depreciar retroativa ({selectedAssetIds.size})
            </button>
          )}
          <button
            onClick={onOpenNewAsset}
            className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-[#022c22] rounded-lg text-[11.5px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Novo bem
          </button>
        </div>
      </div>

      {/* Barra de filtros e ordenação */}
      <div className={`p-2.5 rounded-xl border flex flex-wrap items-center gap-2 ${isLight ? 'bg-white border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
        <div className="relative min-w-[220px] flex-1">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#71717a]" />
          <input
            value={searchAssets}
            onChange={(e) => setSearchAssets(e.target.value)}
            placeholder="Buscar por fornecedor, NF, descrição..."
            className={`w-full pl-8 pr-7 py-1.5 rounded-lg border text-[11.5px] outline-none focus:border-emerald-500/60 ${
              isLight
                ? 'bg-[#fafafa] border-[#d4d4d8] text-[#09090b]'
                : 'bg-[#18181b] border-[#27272a] text-[#fafafa]'
            }`}
          />
          {searchAssets && (
            <button
              onClick={() => setSearchAssets('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#71717a] hover:text-[#fafafa] cursor-pointer"
              aria-label="Limpar busca"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className={selectClass}
          aria-label="Filtrar por status"
        >
          <option value="ALL">Todos os status</option>
          <option value="ACTIVE">Ativos</option>
          <option value="DISPOSED">Baixados</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className={selectClass}
          aria-label="Filtrar por categoria"
        >
          <option value="ALL">Todas as categorias</option>
          {categories.map((c: any) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
          <option value="NONE">Sem categoria</option>
        </select>

        {availableYears.length > 0 && (
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className={selectClass}
            aria-label="Filtrar por ano de aquisição"
          >
            <option value="ALL">Todos os anos</option>
            {availableYears.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        )}

        {hasActiveFilters && (
          <button
            onClick={onResetFilters}
            className={`px-2.5 py-1.5 rounded-lg border text-[11.5px] font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
              isLight
                ? 'bg-[#f4f4f5] hover:bg-[#e4e4e7] border-[#d4d4d8] text-[#3f3f46]'
                : 'bg-[#18181b] hover:bg-[#27272a] border-[#3f3f46] text-[#d4d4d8]'
            }`}
            title="Limpar todos os filtros"
          >
            <RotateCcw className="w-3 h-3" /> Limpar filtros
          </button>
        )}
      </div>

      <div className={`rounded-xl border overflow-hidden ${isLight ? 'bg-white border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className={`${isLight ? 'bg-[#fafafa] text-[#71717a] border-b border-[#e4e4e7]' : 'bg-[#141417] text-[#a1a1aa] border-b border-[#27272a]'}`}>
              <tr>
                <th className="px-3 py-2.5 w-8">
                  <input
                    type="checkbox"
                    checked={filteredAssets.length > 0 && filteredAssets.every((a: any) => selectedAssetIds.has(a.id))}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedAssetIds(new Set(filteredAssets.map((a: any) => a.id)));
                      } else {
                        setSelectedAssetIds(new Set());
                      }
                    }}
                    className="w-3.5 h-3.5 cursor-pointer accent-emerald-500"
                    aria-label="Selecionar todos os bens"
                  />
                </th>
                <th onClick={() => onToggleSort('supplier')} className={`${headBtnClass} text-left`} title="Ordenar por fornecedor">
                  <span className="inline-flex items-center gap-1">Fornecedor {renderSortIndicator('supplier')}</span>
                </th>
                <th onClick={() => onToggleSort('documentNumber')} className={`${headBtnClass} text-left`} title="Ordenar por NF / descrição">
                  <span className="inline-flex items-center gap-1">NF / Descrição {renderSortIndicator('documentNumber')}</span>
                </th>
                <th onClick={() => onToggleSort('acquisitionDate')} className={`${headBtnClass} text-left`} title="Ordenar por data de aquisição">
                  <span className="inline-flex items-center gap-1">Aquisição {renderSortIndicator('acquisitionDate')}</span>
                </th>
                <th onClick={() => onToggleSort('category')} className={`${headBtnClass} text-left`} title="Ordenar por categoria">
                  <span className="inline-flex items-center gap-1">Categoria {renderSortIndicator('category')}</span>
                </th>
                <th onClick={() => onToggleSort('acquisitionValue')} className={`${headBtnClass} text-right`} title="Ordenar por valor">
                  <span className="inline-flex items-center justify-end gap-1">Valor {renderSortIndicator('acquisitionValue')}</span>
                </th>
                <th onClick={() => onToggleSort('annualRate')} className={`${headBtnClass} text-center`} title="Ordenar por taxa anual">
                  <span className="inline-flex items-center justify-center gap-1">Taxa {renderSortIndicator('annualRate')}</span>
                </th>
                <th className={`px-3 py-2.5 text-left text-[11px] font-medium ${isLight ? 'text-[#71717a]' : 'text-[#a1a1aa]'}`}>
                  Vida útil
                </th>
                <th className={`px-3 py-2.5 text-right text-[11px] font-medium ${isLight ? 'text-[#71717a]' : 'text-[#a1a1aa]'}`}>
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isLight ? 'divide-[#e4e4e7]' : 'divide-[#27272a]'}`}>
              {filteredAssets.map((a: any) => {
                const progress = usefulLifeProgress(a);
                const isDisposed = a.status === 'DISPOSED';
                return (
                  <tr
                    key={a.id}
                    onClick={() => {
                      setSelectedAssetIds(new Set(
                        selectedAssetIds.has(a.id)
                          ? Array.from(selectedAssetIds).filter((id) => id !== a.id)
                          : [...Array.from(selectedAssetIds), a.id]
                      ));
                    }}
                    className={`cursor-pointer transition-colors ${isLight ? 'text-[#09090b]' : 'text-[#e4e4e7]'} ${
                      selectedAssetIds.has(a.id)
                        ? isLight
                          ? 'bg-emerald-500/8 hover:bg-emerald-500/12'
                          : 'bg-emerald-500/10 hover:bg-emerald-500/15'
                        : isLight
                        ? 'hover:bg-[#fafafa]'
                        : 'hover:bg-white/[0.025]'
                    }`}
                  >
                    <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedAssetIds.has(a.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedAssetIds(new Set([...Array.from(selectedAssetIds), a.id]));
                          } else {
                            setSelectedAssetIds(new Set(Array.from(selectedAssetIds).filter((id) => id !== a.id)));
                          }
                        }}
                        className="w-3.5 h-3.5 cursor-pointer accent-emerald-500"
                        aria-label={`Selecionar bem ${a.description || a.documentNumber}`}
                      />
                    </td>
                    <td className="px-3 py-2.5 font-medium whitespace-nowrap">{a.supplier}</td>
                    <td className="px-3 py-2.5 max-w-[240px]">
                      <div className="mono-num text-[11px] font-semibold text-[#a1a1aa]">NF {a.documentNumber}</div>
                      <div className="text-[11.5px] truncate" title={a.description}>{a.description}</div>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap mono-num text-[11px] text-[#71717a]">
                      {a.acquisitionDate ? formatDateBR(a.acquisitionDate) : '—'}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{a.categoryName || '—'}</td>
                    <td className="px-3 py-2.5 text-right mono-num font-semibold whitespace-nowrap">{formatCentsBRL(a.acquisitionValue)}</td>
                    <td className="px-3 py-2.5 text-center mono-num text-[11px]">{a.annualRate}%</td>
                    <td className="px-3 py-2.5 min-w-[150px]">
                      {isDisposed ? (
                        <span className={`text-[10.5px] font-medium px-1.5 py-0.5 rounded border ${isLight ? 'bg-amber-500/10 border-amber-500/25 text-amber-700' : 'bg-amber-500/10 border-amber-500/20 text-amber-400'}`}>
                          Baixado
                        </span>
                      ) : progress.lifeMonths > 0 ? (
                        <>
                          <div className="mono-num text-[10.5px] text-[#a1a1aa] mb-1">
                            {progress.elapsedMonths} / {progress.lifeMonths}m ({progress.percent}%)
                          </div>
                          <div
                            className="pd-progress"
                            role="progressbar"
                            aria-valuenow={progress.percent}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label="Vida útil decorrida"
                          >
                            <span style={{ width: `${progress.percent}%` }} />
                          </div>
                        </>
                      ) : (
                        <span className="text-[11px] text-[#71717a]">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        {isDisposed ? (
                          <button
                            onClick={() => onOpenReactivate(a)}
                            className={`p-1.5 rounded-md border cursor-pointer transition-colors ${isLight ? 'bg-white border-[#e4e4e7] hover:bg-emerald-500/10' : 'bg-[#18181b] border-[#3f3f46] hover:bg-emerald-500/15'} text-emerald-500`}
                            title="Reativar bem"
                            aria-label="Reativar bem"
                          >
                            <ArchiveRestore className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => onOpenDispose(a)}
                            className={`p-1.5 rounded-md border cursor-pointer transition-colors ${isLight ? 'bg-white border-[#e4e4e7] hover:bg-amber-500/10' : 'bg-[#18181b] border-[#3f3f46] hover:bg-amber-500/15'} text-amber-500`}
                            title="Dar baixa"
                            aria-label="Dar baixa"
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => onOpenEditAsset(a)}
                          className={`p-1.5 rounded-md border cursor-pointer transition-colors ${isLight ? 'bg-white border-[#e4e4e7] hover:bg-[#f4f4f5] text-[#52525b]' : 'bg-[#18181b] border-[#3f3f46] hover:bg-[#27272a] text-[#d4d4d8]'}`}
                          title="Editar bem"
                          aria-label="Editar bem"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onConfirmDelete(a)}
                          className="p-1.5 rounded-md bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer transition-colors"
                          title="Excluir bem"
                          aria-label="Excluir bem"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onOpenAssetHistory(a)}
                          className={`p-1.5 rounded-md border cursor-pointer transition-colors ${isLight ? 'bg-white border-[#e4e4e7] hover:bg-[#f4f4f5] text-[#52525b]' : 'bg-[#18181b] border-[#3f3f46] hover:bg-[#27272a] text-[#d4d4d8]'}`}
                          title="Ver histórico"
                          aria-label="Ver histórico"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredAssets.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-[#71717a]">
                    {hasActiveFilters ? (
                      <span>
                        Nenhum bem encontrado para os filtros selecionados.{' '}
                        <button onClick={onResetFilters} className="text-emerald-500 hover:text-emerald-400 underline ml-1 cursor-pointer font-medium">
                          Limpar filtros
                        </button>
                      </span>
                    ) : (
                      'Nenhum bem cadastrado'
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
