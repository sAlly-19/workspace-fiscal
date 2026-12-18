import { formatBrl } from '../shared/document-formatters';
import { CARD_CLASS, FIELD_LABEL_CLASS } from '../shared/document-styles';

export interface DanfeCanhotoProps {
  issuerName: string;
  issueDateStr: string;
  valorTotalNota: number;
  recipientName: string;
  recipientStreet: string;
  recipientBairro: string;
  recipientCity: string;
  recipientState: string;
  docNumber?: string;
  docSeries?: string;
}

export function DanfeCanhoto({
  issuerName,
  issueDateStr,
  valorTotalNota,
  recipientName,
  recipientStreet,
  recipientBairro,
  recipientCity,
  recipientState,
  docNumber,
  docSeries,
}: DanfeCanhotoProps) {
  const recipientAddress = [recipientStreet, recipientBairro, recipientCity ? `${recipientCity}-${recipientState}` : '']
    .map((part) => (part || '').trim())
    .filter((part) => part && part !== '-')
    .join(' ');

  return (
    <section className="mb-3 last:mb-0">
      <div className={`${CARD_CLASS} border-dashed`}>
        <div className="flex border-b border-zinc-200">
          <div className="flex-1 border-r border-zinc-200 px-3 py-2 text-[7.5px] leading-relaxed text-zinc-700">
            RECEBEMOS DE <span className="font-bold uppercase text-zinc-900">{issuerName}</span> OS PRODUTOS E/OU
            SERVIÇOS CONSTANTES DA NOTA FISCAL ELETRÔNICA INDICADA ABAIXO. EMISSÃO:{' '}
            <span className="font-semibold text-zinc-900">{issueDateStr}</span> · VALOR TOTAL:{' '}
            <span className="font-bold text-zinc-900">{formatBrl(valorTotalNota)}</span> · DESTINATÁRIO:{' '}
            <span className="font-semibold uppercase text-zinc-900">{recipientName}</span>
            {recipientAddress ? ` — ${recipientAddress}` : ''}
          </div>
          <div className="w-28 shrink-0 px-3 py-2 text-center">
            <div className="text-[6.5px] font-bold uppercase tracking-[0.09em] text-zinc-600">NF-e</div>
            <div className="text-[10px] font-bold leading-tight text-zinc-900">Nº {docNumber || '000.000'}</div>
            <div className="text-[7.5px] font-medium text-zinc-700">Série {docSeries || '001'}</div>
          </div>
        </div>
        <div className="flex min-h-[34px] text-[7px] uppercase">
          <div className="w-32 shrink-0 border-r border-zinc-200 px-3 py-2">
            <div className={FIELD_LABEL_CLASS}>Data de recebimento</div>
          </div>
          <div className="flex-1 px-3 py-2">
            <div className={FIELD_LABEL_CLASS}>Identificação e assinatura do recebedor</div>
          </div>
        </div>
      </div>
    </section>
  );
}
