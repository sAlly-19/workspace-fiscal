import { formatDate } from '../../../../../core/danfe';
import { formatBrl } from '../shared/document-formatters';
import { CARD_CLASS, NUMERIC_CLASS } from '../shared/document-styles';

export interface DanfeBillingProps {
  billing?: any;
  defaultDocNumber?: string;
}

export function DanfeBilling({ billing, defaultDocNumber }: DanfeBillingProps) {
  if (
    !billing ||
    ((!billing.duplicates || billing.duplicates.length === 0) &&
      (!billing.invoice || (!billing.invoice.number && !billing.invoice.originalAmount)))
  ) {
    return null;
  }

  return (
    <section className="mb-3 last:mb-0">
      <h3 className="mb-1.5 text-[9px] font-bold uppercase leading-none tracking-[0.09em] text-zinc-900">
        Fatura / Duplicata
      </h3>
      <div className={CARD_CLASS}>
        {billing.invoice && (billing.invoice.number || billing.invoice.originalAmount) && (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-zinc-200 bg-zinc-50/60 px-3 py-2 text-[8px]">
            <div>
              <span className="font-semibold uppercase tracking-wide text-zinc-600">Nº Fatura:</span>{' '}
              <span className="font-bold text-zinc-900">{billing.invoice.number || defaultDocNumber || '-'}</span>
            </div>
            <div>
              <span className="font-semibold uppercase tracking-wide text-zinc-600">Valor orig.:</span>{' '}
              <span className={`font-bold text-zinc-900 ${NUMERIC_CLASS}`}>
                {formatBrl(billing.invoice.originalAmount)}
              </span>
            </div>
            <div>
              <span className="font-semibold uppercase tracking-wide text-zinc-600">Desc.:</span>{' '}
              <span className={`font-bold text-zinc-900 ${NUMERIC_CLASS}`}>
                {formatBrl(billing.invoice.discountAmount)}
              </span>
            </div>
            <div>
              <span className="font-semibold uppercase tracking-wide text-zinc-600">Valor líq.:</span>{' '}
              <span className={`font-bold text-zinc-900 ${NUMERIC_CLASS}`}>
                {formatBrl(billing.invoice.netAmount || billing.invoice.originalAmount)}
              </span>
            </div>
          </div>
        )}

        {billing.duplicates && billing.duplicates.length > 0 && (
          <div className="grid gap-1.5 p-2.5 [grid-template-columns:repeat(auto-fit,minmax(150px,1fr))]">
            {billing.duplicates.map((dup: any, idx: number) => (
              <div key={idx} className="rounded-md border border-zinc-200 bg-zinc-50/40 px-2.5 py-1.5 text-[8px]">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[6.5px] font-semibold uppercase tracking-wide text-zinc-600">Parcela</span>
                  <span className="font-mono text-[8px] font-bold text-zinc-900">
                    {String(dup.number).padStart(3, '0')}
                  </span>
                </div>
                <div className="mt-0.5 flex items-baseline justify-between gap-2">
                  <span className="text-[6.5px] font-semibold uppercase tracking-wide text-zinc-600">Vencimento</span>
                  <span className="font-semibold text-zinc-900">
                    {dup.dueDate ? formatDate(dup.dueDate) : '-'}
                  </span>
                </div>
                <div className="mt-0.5 flex items-baseline justify-between gap-2">
                  <span className="text-[6.5px] font-semibold uppercase tracking-wide text-zinc-600">Valor</span>
                  <span className={`font-bold text-zinc-900 ${NUMERIC_CLASS}`}>{formatBrl(dup.amount)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
