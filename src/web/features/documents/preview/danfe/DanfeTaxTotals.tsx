import { DocSection } from '../shared/DocSection';
import { RtcTaxesSection, buildRtcTaxAmounts, type RtcTaxAmounts } from '../shared/RtcTaxesSection';
import { CARD_CLASS, NUMERIC_CLASS } from '../shared/document-styles';
import { formatNumberBr } from '../shared/document-formatters';

export interface DanfeTaxTotalsProps {
  baseIcms: number;
  valorIcms: number;
  baseIcmsSt: number;
  valorIcmsSt: number;
  impImportacao: number;
  icmsUfRemet: number;
  fcpUfDest: number;
  pis: number;
  valorProdutos: number;
  valorFrete: number;
  valorSeguro: number;
  valorDesconto: number;
  outrasDespesas: number;
  valorIpi: number;
  icmsUfDest: number;
  totalTrib: number;
  cofins: number;
  valorTotalNota: number;
  valorIbs?: number;
  baseIbs?: number;
  aliqIbs?: number;
  valorCbs?: number;
  baseCbs?: number;
  aliqCbs?: number;
  valorIs?: number;
  baseIs?: number;
  aliqIs?: number;
  items?: any[];
}

interface TaxCellConfig {
  label: string;
  value: unknown;
  emphasis?: boolean;
}

function TaxCell({ label, value, emphasis = false }: TaxCellConfig) {
  return (
    <div
      className={`min-w-0 border-r border-zinc-200 px-2 py-1.5 last:border-r-0 ${
        emphasis ? 'bg-zinc-50' : ''
      }`}
    >
      <div className="text-[6px] font-semibold uppercase leading-tight tracking-[0.05em] text-zinc-600">
        {label}
      </div>
      <div
        className={`mt-0.5 break-words text-right text-[8px] leading-snug text-zinc-900 ${NUMERIC_CLASS} ${
          emphasis ? 'font-bold' : 'font-semibold'
        }`}
      >
        {formatNumberBr(value, 2, 2)}
      </div>
    </div>
  );
}

export function DanfeTaxTotals({
  baseIcms,
  valorIcms,
  baseIcmsSt,
  valorIcmsSt,
  impImportacao,
  icmsUfRemet,
  fcpUfDest,
  pis,
  valorProdutos,
  valorFrete,
  valorSeguro,
  valorDesconto,
  outrasDespesas,
  valorIpi,
  icmsUfDest,
  totalTrib,
  cofins,
  valorTotalNota,
  valorIbs,
  baseIbs,
  aliqIbs,
  valorCbs,
  baseCbs,
  aliqCbs,
  valorIs,
  baseIs,
  aliqIs,
  items,
}: DanfeTaxTotalsProps) {
  const rowOne: TaxCellConfig[] = [
    { label: 'Base de cálculo ICMS', value: baseIcms },
    { label: 'Valor do ICMS', value: valorIcms },
    { label: 'Base de cálculo ICMS ST', value: baseIcmsSt },
    { label: 'Valor do ICMS ST', value: valorIcmsSt },
    { label: 'V. imp. importação', value: impImportacao },
    { label: 'V. ICMS UF remet.', value: icmsUfRemet },
    { label: 'V. FCP UF dest.', value: fcpUfDest },
    { label: 'Valor do PIS', value: pis },
    { label: 'V. total produtos', value: valorProdutos, emphasis: true },
  ];

  const rowTwo: TaxCellConfig[] = [
    { label: 'Valor do frete', value: valorFrete },
    { label: 'Valor do seguro', value: valorSeguro },
    { label: 'Desconto', value: valorDesconto },
    { label: 'Outras despesas', value: outrasDespesas },
    { label: 'Valor total IPI', value: valorIpi },
    { label: 'V. ICMS UF dest.', value: icmsUfDest },
    { label: 'V. tot. trib.', value: totalTrib },
    { label: 'Valor da COFINS', value: cofins },
    { label: 'V. total da nota', value: valorTotalNota, emphasis: true },
  ];

  // Totais RTC vêm das props (DANFE os deriva do documento); se ausentes, deriva dos itens.
  const itemsRtc: RtcTaxAmounts =
    Array.isArray(items) && items.length > 0 ? buildRtcTaxAmounts({ items }) : {};

  const rtcAmounts: RtcTaxAmounts = {
    ibs:
      valorIbs !== undefined || baseIbs !== undefined || aliqIbs !== undefined
        ? { value: valorIbs, base: baseIbs, aliq: aliqIbs }
        : itemsRtc.ibs,
    cbs:
      valorCbs !== undefined || baseCbs !== undefined || aliqCbs !== undefined
        ? { value: valorCbs, base: baseCbs, aliq: aliqCbs }
        : itemsRtc.cbs,
    is:
      valorIs !== undefined || baseIs !== undefined || aliqIs !== undefined
        ? { value: valorIs, base: baseIs, aliq: aliqIs }
        : itemsRtc.is,
  };

  return (
    <>
      <DocSection title="Cálculo do imposto">
        <div className={`${CARD_CLASS} text-[8px]`}>
          <div className="grid grid-cols-9 border-b border-zinc-200">
            {rowOne.map((cell) => (
              <TaxCell key={cell.label} {...cell} />
            ))}
          </div>
          <div className="grid grid-cols-9">
            {rowTwo.map((cell) => (
              <TaxCell key={cell.label} {...cell} />
            ))}
          </div>
        </div>
      </DocSection>
      <RtcTaxesSection amounts={rtcAmounts} items={items} showItems={Boolean(items && items.length > 0)} />
    </>
  );
}
