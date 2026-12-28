import { AlertCircle, CalendarDays, Info, X } from 'lucide-react';
import type {
  AssetValueAtDateBounds,
  AssetValueAtDateResult,
} from '@/core/depreciation/value-at-date';
import { competenceLabel, formatCentsBRL, formatDateBR } from '../../utils/formatters';

export interface AssetHistoryDateQueryProps {
  isLight: boolean;
  acquisitionDate: string | Date;
  schedule: Array<{ competence: string }>;
  disposedAt?: string | Date | null;
  selectedDate: string;
  onSelectedDateChange: (date: string) => void;
  bounds: AssetValueAtDateBounds;
  result: AssetValueAtDateResult | null;
}

const DATE_INPUT_ID = 'asset-history-date-query';

function competenceShortLabel(competence: string): string {
  const [year, month] = competence.split('-');
  return year && month ? `${month}/${year}` : competence;
}

function getErrorMessage(
  result: AssetValueAtDateResult,
  acquisitionDate: string | Date,
  disposedAt: string | Date | null | undefined,
  lastCompetence: string | undefined
): string | null {
  switch (result.status) {
    case 'before_acquisition':
      return `Data anterior à aquisição (${formatDateBR(acquisitionDate)}).`;
    case 'after_disposal':
      return disposedAt
        ? `Data posterior à baixa registrada (${formatDateBR(disposedAt)}).`
        : 'Data posterior à baixa registrada.';
    case 'after_schedule':
      return `Data posterior ao fim do cronograma (${lastCompetence ? competenceShortLabel(lastCompetence) : '—'}).`;
    case 'invalid_date':
      return 'Data inválida. Informe uma data válida.';
    default:
      return null;
  }
}

function getInfoMessage(
  result: AssetValueAtDateResult,
  schedule: Array<{ competence: string }>
): string | null {
  if (result.status !== 'ok' || result.hasScheduleRow) return null;

  const firstCompetence = schedule[0]?.competence;
  const lastCompetence = schedule[schedule.length - 1]?.competence;

  if (firstCompetence && result.competence < firstCompetence) {
    return `Sem depreciação nesta competência — início em ${competenceShortLabel(firstCompetence)}.`;
  }
  if (lastCompetence && result.competence > lastCompetence) {
    return 'Sem depreciação nesta competência — bem totalmente depreciado.';
  }
  return 'Sem depreciação nesta competência.';
}

interface ResultMetric {
  label: string;
  value: string;
  sub?: string;
  valueClass: string;
}

export function AssetHistoryDateQuery({
  isLight,
  acquisitionDate,
  schedule,
  disposedAt,
  selectedDate,
  onSelectedDateChange,
  bounds,
  result,
}: AssetHistoryDateQueryProps) {
  const lastCompetence = schedule[schedule.length - 1]?.competence;
  const errorMessage = result ? getErrorMessage(result, acquisitionDate, disposedAt, lastCompetence) : null;
  const infoMessage = result ? getInfoMessage(result, schedule) : null;
  const okResult = result?.status === 'ok' ? result : null;

  const metrics: ResultMetric[] = okResult
    ? [
        {
          label: 'Valor de aquisição',
          value: formatCentsBRL(okResult.acquisitionValue),
          valueClass: isLight ? 'text-[#09090b]' : 'text-white',
        },
        {
          label: 'Depreciação da competência',
          value: formatCentsBRL(okResult.monthAccruedValue),
          sub: `Mês cheio: ${formatCentsBRL(okResult.monthFullValue)}`,
          valueClass: isLight ? 'text-emerald-700' : 'text-emerald-400',
        },
        {
          label: 'Depreciação acumulada',
          value: formatCentsBRL(okResult.accumulatedValue),
          valueClass: isLight ? 'text-emerald-700' : 'text-emerald-400',
        },
        {
          label: 'Valor do bem na data',
          value: formatCentsBRL(okResult.currentValue),
          valueClass: isLight ? 'text-emerald-700' : 'text-emerald-400',
        },
        {
          label: 'Valor a baixar (venda/baixa)',
          value: formatCentsBRL(okResult.writeOffValue),
          valueClass: isLight ? 'text-amber-700' : 'text-amber-400',
        },
      ]
    : [];

  const hasFeedback = Boolean(errorMessage || infoMessage || okResult);

  return (
    <section
      aria-label="Consulta de valor por data"
      className={`shrink-0 border-b ${isLight ? 'bg-[#fafafa] border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <label
            htmlFor={DATE_INPUT_ID}
            className={`whitespace-nowrap text-[11px] font-semibold ${isLight ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}
          >
            Consultar valor em
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id={DATE_INPUT_ID}
              type="date"
              value={selectedDate}
              min={bounds.min || undefined}
              max={bounds.max || undefined}
              onChange={(event) => onSelectedDateChange(event.target.value)}
              aria-describedby={`${DATE_INPUT_ID}-hint`}
              className={`h-8 rounded-lg border px-2.5 text-xs font-medium ${
                isLight ? 'bg-white border-[#d4d4d8] text-[#09090b]' : 'bg-[#09090b] border-[#3f3f46] text-white'
              }`}
              style={{ colorScheme: isLight ? 'light' : 'dark' }}
            />
            {selectedDate && (
              <button
                type="button"
                onClick={() => onSelectedDateChange('')}
                className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                  isLight
                    ? 'border-[#e4e4e7] bg-white text-[#52525b] hover:bg-[#f4f4f5] hover:text-[#09090b]'
                    : 'border-[#27272a] bg-[#18181b] text-[#a1a1aa] hover:bg-[#27272a] hover:text-white'
                }`}
                title="Limpar data"
                aria-label="Limpar data"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
        <p
          id={`${DATE_INPUT_ID}-hint`}
          className={`text-[11px] leading-snug ${isLight ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}
        >
          Cálculo proporcional por dia, apenas para consulta. Disponível de {formatDateBR(bounds.min)} até{' '}
          {formatDateBR(bounds.max)}.
        </p>
      </div>

      <div aria-live="polite" className={hasFeedback ? 'space-y-1.5 px-4 pb-2.5' : 'sr-only'}>
        {errorMessage && (
          <div
            role="alert"
            className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-[11px] font-medium ${
              isLight
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-amber-500/25 bg-amber-500/10 text-amber-300'
            }`}
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {infoMessage && (
          <div
            role="status"
            className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-[11px] font-medium ${
              isLight
                ? 'border-emerald-600/20 bg-emerald-500/10 text-emerald-800'
                : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300'
            }`}
          >
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{infoMessage}</span>
          </div>
        )}

        {okResult && (
          <div
            className={`rounded-xl border p-2.5 ${
              isLight ? 'bg-white border-[#e4e4e7]' : 'bg-[#18181b] border-[#27272a]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <CalendarDays
                  className={`h-3.5 w-3.5 ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}
                />
                <span className={`text-[11px] font-bold ${isLight ? 'text-[#09090b]' : 'text-white'}`}>
                  Posição em {formatDateBR(okResult.selectedDate)}
                </span>
                <span
                  className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${
                    isLight
                      ? 'border-emerald-600/20 bg-emerald-500/10 text-emerald-800'
                      : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                  }`}
                >
                  {competenceLabel(okResult.competence)}
                </span>
              </div>
              <span className={`text-[10px] font-medium ${isLight ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}>
                Proporcional por dia
              </span>
            </div>

            <div
              className={`mt-2 grid grid-cols-2 gap-px overflow-hidden rounded-lg border md:grid-cols-5 ${
                isLight ? 'border-[#e4e4e7] bg-[#e4e4e7]' : 'border-[#27272a] bg-[#27272a]'
              }`}
            >
              {metrics.map((metric, index) => (
                <div
                  key={metric.label}
                  className={`px-2.5 py-1.5 ${index === metrics.length - 1 ? 'col-span-2 md:col-span-1' : ''} ${
                    isLight ? 'bg-[#fafafa]' : 'bg-[#141417]'
                  }`}
                >
                  <div
                    className={`min-h-[25px] text-[10px] font-medium leading-tight ${
                      isLight ? 'text-[#52525b]' : 'text-[#a1a1aa]'
                    }`}
                  >
                    {metric.label}
                  </div>
                  <div className={`mt-0.5 text-xs font-black tabular-nums md:text-[13px] ${metric.valueClass}`}>
                    {metric.value}
                  </div>
                  {metric.sub && (
                    <div
                      className={`mt-0.5 text-[10px] ${
                        isLight ? 'text-[#52525b]' : 'text-[#a1a1aa]'
                      }`}
                    >
                      {metric.sub}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
