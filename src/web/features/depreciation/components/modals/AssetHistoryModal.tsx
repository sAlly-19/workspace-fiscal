import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CalendarDays, X } from 'lucide-react';
import {
  getAssetValueAtDateBounds,
  resolveAssetValueAtDate,
} from '@/core/depreciation/value-at-date';
import { formatCentsBRL, competenceLabel, formatDateBR } from '../../utils/formatters';
import { AssetHistoryDateQuery } from './AssetHistoryDateQuery';

export interface AssetHistoryModalProps {
  isLight: boolean;
  assetHistory: any;
  asset: any;
  onClose: () => void;
}

export function AssetHistoryModal({ isLight, assetHistory, asset, onClose }: AssetHistoryModalProps) {
  const [queryDate, setQueryDate] = useState('');
  const rowRefs = useRef<Map<string, HTMLTableRowElement>>(new Map());

  const { asset: histAsset, schedule = [], summary } = assetHistory ?? {};
  const displayAsset = histAsset || asset;
  const disposedAt = displayAsset?.status === 'DISPOSED' ? displayAsset?.disposedAt ?? null : null;

  useEffect(() => {
    setQueryDate('');
  }, [displayAsset?.id, assetHistory]);

  const bounds = useMemo(
    () =>
      getAssetValueAtDateBounds({
        acquisitionDate: displayAsset?.acquisitionDate,
        schedule,
        disposedAt,
      }),
    [displayAsset?.acquisitionDate, schedule, disposedAt]
  );

  const queryResult = useMemo(() => {
    if (!queryDate || !assetHistory || !summary) return null;
    return resolveAssetValueAtDate({
      selectedDate: queryDate,
      acquisitionDate: displayAsset?.acquisitionDate,
      acquisitionValue: summary.acquisitionValue,
      schedule,
      disposedAt,
    });
  }, [queryDate, assetHistory, summary, displayAsset?.acquisitionDate, schedule, disposedAt]);

  const highlightCompetence = queryResult?.status === 'ok' ? queryResult.competence : null;

  useEffect(() => {
    if (!highlightCompetence) return;
    const row = rowRefs.current.get(highlightCompetence);
    if (!row || typeof row.scrollIntoView !== 'function') return;
    const reduceMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [highlightCompetence]);

  if (!assetHistory) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div initial={{ scale: 0.97 }} animate={{ scale: 1 }} className={`w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl flex flex-col ${isLight ? 'bg-white border border-[#e4e4e7]' : 'bg-[#18181b] border border-[#3f3f46]'}`}>
          <div className={`px-5 py-4 border-b flex items-center justify-between ${isLight ? 'bg-[#fafafa] border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
            <div>
              <div className={`text-sm font-black ${isLight ? 'text-[#09090b]' : 'text-white'}`}>{asset?.description || 'Carregando...'}</div>
              <div className={`text-xs ${isLight ? 'text-[#71717a]' : 'text-[#71717a]'}`}>NF {asset?.documentNumber || '—'} • {asset?.supplier || ''}</div>
            </div>
            <button onClick={onClose} aria-label="Fechar" title="Fechar" className={`p-1.5 rounded-lg cursor-pointer ${isLight ? 'hover:bg-[#e4e4e7]' : 'hover:bg-white/10'}`}><X className="w-4 h-4" /></button>
          </div>
          <div className="flex-1 flex items-center justify-center p-12">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
              <span className={`text-xs ${isLight ? 'text-[#71717a]' : 'text-[#71717a]'}`}>Carregando depreciação...</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div initial={{ scale: 0.97 }} animate={{ scale: 1 }} className={`w-full max-w-4xl max-h-[90vh] rounded-2xl overflow-hidden shadow-2xl flex flex-col ${isLight ? 'bg-white border border-[#e4e4e7]' : 'bg-[#18181b] border border-[#3f3f46]'}`}>
        <div className={`px-5 py-4 border-b flex items-center justify-between ${isLight ? 'bg-[#fafafa] border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
          <div>
            <div className={`text-sm font-black ${isLight ? 'text-[#09090b]' : 'text-white'}`}>{displayAsset.description}</div>
            <div className={`text-xs ${isLight ? 'text-[#71717a]' : 'text-[#71717a]'}`}>NF {displayAsset.documentNumber} • {displayAsset.supplier} • {formatDateBR(displayAsset.acquisitionDate)}</div>
          </div>
          <button onClick={onClose} aria-label="Fechar" title="Fechar" className={`p-1.5 rounded-lg cursor-pointer ${isLight ? 'hover:bg-[#e4e4e7]' : 'hover:bg-white/10'}`}><X className="w-4 h-4" /></button>
        </div>

        <div className={`grid grid-cols-4 gap-3 p-4 border-b ${isLight ? 'bg-[#fafafa] border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
          <div className={`p-3 rounded-xl border ${isLight ? 'bg-white border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
            <div className={`text-[10px] font-medium ${isLight ? 'text-[#71717a]' : 'text-[#71717a]'}`}>Valor aquisição</div>
            <div className={`text-sm font-black ${isLight ? 'text-[#09090b]' : 'text-white'}`}>{formatCentsBRL(summary.acquisitionValue)}</div>
          </div>
          <div className={`p-3 rounded-xl border ${isLight ? 'bg-white border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
            <div className={`text-[10px] font-medium ${isLight ? 'text-[#71717a]' : 'text-[#71717a]'}`}>Depreciado</div>
            <div className="text-sm font-black text-blue-500">{formatCentsBRL(summary.depreciated)}</div>
          </div>
          <div className={`p-3 rounded-xl border ${isLight ? 'bg-white border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
            <div className={`text-[10px] font-medium ${isLight ? 'text-[#71717a]' : 'text-[#71717a]'}`}>Valor atual</div>
            <div className="text-sm font-black text-emerald-500">{formatCentsBRL(summary.currentValue)}</div>
          </div>
          <div className={`p-3 rounded-xl border ${isLight ? 'bg-white border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
            <div className={`text-[10px] font-medium ${isLight ? 'text-[#71717a]' : 'text-[#71717a]'}`}>Término previsto</div>
            <div className={`text-sm font-bold ${isLight ? 'text-[#09090b]' : 'text-white'}`}>{summary.endCompetence ? competenceLabel(summary.endCompetence) : '—'}</div>
            <div className={`text-xs ${isLight ? 'text-[#a1a1aa]' : 'text-[#52525b]'}`}>{summary.annualRate}% a.a.</div>
          </div>
        </div>

        <AssetHistoryDateQuery
          isLight={isLight}
          acquisitionDate={displayAsset.acquisitionDate}
          schedule={schedule}
          disposedAt={disposedAt}
          selectedDate={queryDate}
          onSelectedDateChange={setQueryDate}
          bounds={bounds}
          result={queryResult}
        />

        <div className="flex-1 min-h-0 overflow-y-auto">
          <table className="w-full text-xs">
            <thead className={`sticky top-0 ${isLight ? 'bg-[#f4f4f5] text-[#52525b]' : 'bg-[#18181b] text-[#a1a1aa]'}`}>
              <tr>
                <th className="text-left px-4 py-2">Mês</th>
                <th className="text-right px-4 py-2">Depreciação</th>
                <th className="text-right px-4 py-2">Acumulado</th>
                <th className="text-right px-4 py-2">Valor atual</th>
                <th className="text-center px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isLight ? 'divide-[#e4e4e7]' : 'divide-[#27272a]'}`}>
              {schedule.map((m: any) => {
                const isHighlighted = highlightCompetence === m.competence;
                const rowBackground = isHighlighted
                  ? isLight
                    ? 'bg-emerald-500/10'
                    : 'bg-emerald-500/15'
                  : m.status === 'exported'
                  ? isLight
                    ? 'bg-emerald-50'
                    : 'bg-emerald-500/10'
                  : m.status === 'current'
                  ? isLight
                    ? 'bg-blue-50'
                    : 'bg-blue-500/10'
                  : m.status === 'not_issued'
                  ? isLight
                    ? 'bg-amber-50'
                    : 'bg-amber-500/10'
                  : '';

                return (
                  <tr
                    key={m.competence}
                    ref={(element) => {
                      if (element) rowRefs.current.set(m.competence, element);
                      else rowRefs.current.delete(m.competence);
                    }}
                    data-query-highlight={isHighlighted ? 'true' : undefined}
                    className={`scroll-mt-10 ${rowBackground}`}
                  >
                    <td className="px-4 py-2 font-mono font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        {isHighlighted && (
                          <CalendarDays
                            className={`h-3 w-3 shrink-0 ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}
                            aria-hidden="true"
                          />
                        )}
                        <span>{m.competence.slice(0, 7).split('-').reverse().join('/')}</span>
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right font-bold">{formatCentsBRL(m.depreciationValue)}{m.isFirstProportional ? ' *' : ''}{m.isLastResidual ? ' †' : ''}</td>
                    <td className="px-4 py-2 text-right">{formatCentsBRL(m.accumulatedValue)}</td>
                    <td className="px-4 py-2 text-right">{formatCentsBRL(m.currentValue)}</td>
                    <td className="px-4 py-2 text-center">
                      {m.status === 'exported' ? <span className="text-emerald-400 font-medium text-[11px]">Exportado</span> : m.status === 'current' ? <span className="bg-[#047857] text-white px-1.5 py-0.5 rounded text-[10px] font-medium">Atual</span> : m.status === 'not_issued' ? <span className="bg-amber-500/10 text-amber-500 border border-amber-500/25 px-1.5 py-0.5 rounded text-[10px] font-medium">Não lançado</span> : <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${isLight ? 'bg-[#f4f4f5] text-[#71717a] border border-[#e4e4e7]' : 'bg-[#18181b] text-[#a1a1aa] border border-[#27272a]'}`}>Futuro</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className={`px-4 py-2 text-[11px] ${isLight ? 'text-[#a1a1aa] bg-[#fafafa] border-t border-[#e4e4e7]' : 'text-[#71717a] bg-[#111114] border-t border-[#27272a]'}`}>
            * proporcional ao 1º mês • † residual final (ajuste de centavos)
          </div>
        </div>

        <div className={`px-4 py-3 border-t flex justify-end ${isLight ? 'bg-[#fafafa] border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
          <button onClick={onClose} className="px-4 py-1.5 bg-[#047857] hover:bg-[#059669] text-white rounded-lg text-xs font-medium cursor-pointer">Fechar</button>
        </div>
      </motion.div>
    </motion.div>
  );
}
