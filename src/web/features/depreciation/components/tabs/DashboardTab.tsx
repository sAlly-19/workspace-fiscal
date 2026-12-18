import { Calendar, SlidersHorizontal, Download, Check } from 'lucide-react';
import { CompetencePicker } from '../../../../components/CompetencePicker';
import { formatCentsBRL, competenceLabel, MONTHS_PT_FULL } from '../../utils/formatters';

export interface DashboardTabProps {
  isLight: boolean;
  competence: string;
  setCompetence: (comp: string) => void;
  dashboard: any;
  monthly: any;
  totalAssetsCount: number;
  isGenerating: boolean;
  onOpenCsvLayout: () => void;
  onExportDirectly: () => void;
}

export function DashboardTab({
  isLight,
  competence,
  setCompetence,
  dashboard,
  monthly,
  totalAssetsCount,
  isGenerating,
  onOpenCsvLayout,
  onExportDirectly,
}: DashboardTabProps) {
  const totalAssets = dashboard?.totalAssets ?? totalAssetsCount;
  const fullyDepreciated = dashboard?.fullyDepreciated ?? 0;
  const totalAcquisition = dashboard?.totalAcquisition ?? 0;
  const totalCurrent = dashboard?.totalCurrent ?? 0;
  const accumulated = Math.max(0, totalAcquisition - totalCurrent);
  const monthLabel = MONTHS_PT_FULL[parseInt(competence.split('-')[1], 10) - 1];

  return (
    <div className="p-5 md:p-6 max-w-6xl mx-auto space-y-4">
      {/* Competência */}
      <div className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border ${isLight ? 'bg-white border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
            <Calendar className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className={`text-[11px] ${isLight ? 'text-[#71717a]' : 'text-[#a1a1aa]'}`}>Competência</div>
            <div className={`text-sm font-semibold tracking-tight truncate ${isLight ? 'text-[#09090b]' : 'text-[#fafafa]'}`}>
              {competenceLabel(competence)}
            </div>
          </div>
        </div>
        <CompetencePicker
          value={competence}
          onChange={setCompetence}
          isLight={isLight}
          label={`${monthLabel} / ${competence.split('-')[0]}`}
        />
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className={`p-4 rounded-xl border ${isLight ? 'bg-white border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
          <div className={`text-[11.5px] ${isLight ? 'text-[#71717a]' : 'text-[#a1a1aa]'}`}>Bens cadastrados</div>
          <div className={`mono-num text-2xl font-semibold tracking-tight mt-1 ${isLight ? 'text-[#09090b]' : 'text-[#fafafa]'}`}>
            {totalAssets}
          </div>
          <div className={`text-[11px] mt-1.5 flex items-center gap-1.5 ${isLight ? 'text-[#71717a]' : 'text-[#a1a1aa]'}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            {fullyDepreciated} totalmente depreciados · {Math.max(0, totalAssets - fullyDepreciated)} em depreciação
          </div>
        </div>

        <div className={`p-4 rounded-xl border ${isLight ? 'bg-white border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
          <div className="flex items-center justify-between gap-2">
            <div className={`text-[11.5px] ${isLight ? 'text-[#71717a]' : 'text-[#a1a1aa]'}`}>Depreciação do mês</div>
            {monthly?.isExported && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                Exportado
              </span>
            )}
          </div>
          <div className={`mono-num text-2xl font-semibold tracking-tight mt-1 ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
            {formatCentsBRL(monthly?.total ?? 0)}
          </div>
          <div className={`text-[11px] mt-1.5 ${isLight ? 'text-[#71717a]' : 'text-[#a1a1aa]'}`}>
            {monthly?.count ?? 0} {monthly?.count === 1 ? 'bem' : 'bens'} nesta competência
          </div>
        </div>

        <div className={`p-4 rounded-xl border ${isLight ? 'bg-white border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
          <div className={`text-[11.5px] ${isLight ? 'text-[#71717a]' : 'text-[#a1a1aa]'}`}>Valor contábil líquido</div>
          <div className={`mono-num text-2xl font-semibold tracking-tight mt-1 ${isLight ? 'text-[#09090b]' : 'text-[#fafafa]'}`}>
            {formatCentsBRL(totalCurrent)}
          </div>
          <div className={`text-[11px] mt-1.5 ${isLight ? 'text-[#71717a]' : 'text-[#a1a1aa]'}`}>
            Custo histórico {formatCentsBRL(totalAcquisition)} · Acumulado {formatCentsBRL(accumulated)}
          </div>
        </div>
      </div>

      {/* Tabela */}
      <div className={`rounded-xl border overflow-hidden ${isLight ? 'bg-white border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
        <div className={`px-4 py-3 border-b flex flex-wrap items-center justify-between gap-2 ${isLight ? 'bg-[#fafafa] border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
          <span className={`text-xs font-semibold ${isLight ? 'text-[#09090b]' : 'text-[#fafafa]'}`}>
            Depreciação · {competenceLabel(competence)}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenCsvLayout}
              disabled={!monthly || monthly.count === 0}
              title="Personalizar colunas e posições do CSV exportado"
              className={`px-3 py-1.5 rounded-lg text-[11.5px] font-medium border flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
                isLight
                  ? 'bg-white hover:bg-[#f4f4f5] border-[#d4d4d8] text-[#3f3f46]'
                  : 'bg-[#18181b] hover:bg-[#27272a] border-[#3f3f46] text-[#e4e4e7]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-500" />
              <span>Colunas do CSV</span>
            </button>
            <button
              onClick={onExportDirectly}
              disabled={isGenerating || !monthly || monthly.count === 0}
              className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-[#022c22] rounded-lg text-[11.5px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> {isGenerating ? 'Gerando...' : 'Exportar CSV'}
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className={`${isLight ? 'bg-[#fafafa] text-[#71717a]' : 'bg-[#141417] text-[#a1a1aa]'} border-b ${isLight ? 'border-[#e4e4e7]' : 'border-[#27272a]'}`}>
              <tr>
                <th className="text-left px-3 py-2 font-medium">Fornecedor</th>
                <th className="text-left px-3 py-2 font-medium">NF</th>
                <th className="text-left px-3 py-2 font-medium">Categoria</th>
                <th className="text-right px-3 py-2 font-medium">Depreciação</th>
                <th className="text-center px-3 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isLight ? 'divide-[#e4e4e7]' : 'divide-[#27272a]'}`}>
              {monthly?.rows?.length ? monthly.rows.map((r: any) => (
                <tr key={r.assetId} className={`${r.exported ? (isLight ? 'bg-emerald-50/60' : 'bg-emerald-500/[0.04]') : ''} ${isLight ? 'hover:bg-[#fafafa]' : 'hover:bg-white/[0.02]'} ${isLight ? 'text-[#09090b]' : 'text-[#e4e4e7]'}`}>
                  <td className="px-3 py-2 font-medium">{r.supplier}</td>
                  <td className="px-3 py-2 mono-num text-[11px] text-[#71717a]">{r.documentNumber}</td>
                  <td className="px-3 py-2">{r.categoryName || '—'}</td>
                  <td className="px-3 py-2 text-right mono-num font-semibold">{formatCentsBRL(r.depreciationValue)}</td>
                  <td className="px-3 py-2 text-center">
                    {r.exported ? (
                      <span className="inline-flex items-center gap-1 text-emerald-500 font-medium">
                        <Check className="w-3 h-3" /> Lançado
                      </span>
                    ) : r.status === 'current' ? (
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium border ${isLight ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700' : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400'}`}>
                        Atual
                      </span>
                    ) : r.status === 'not_issued' ? (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/10 text-amber-500 border border-amber-500/25">
                        Não lançado
                      </span>
                    ) : (
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${isLight ? 'bg-[#f4f4f5] text-[#71717a] border border-[#e4e4e7]' : 'bg-[#18181b] text-[#a1a1aa] border border-[#27272a]'}`}>
                        Futuro
                      </span>
                    )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#71717a]">Nenhum bem para esta competência</td>
                </tr>
              )}
            </tbody>
            {monthly?.rows?.length ? (
              <tfoot className={`${isLight ? 'bg-[#fafafa] border-t border-[#e4e4e7]' : 'bg-[#141417] border-t border-[#27272a]'} font-semibold`}>
                <tr>
                  <td colSpan={3} className="px-3 py-2 text-right text-[#71717a]">Total do mês:</td>
                  <td className={`px-3 py-2 text-right mono-num ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>{formatCentsBRL(monthly.total)}</td>
                  <td></td>
                </tr>
              </tfoot>
            ) : null}
          </table>
        </div>
      </div>
    </div>
  );
}
