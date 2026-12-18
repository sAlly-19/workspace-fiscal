import { DocSection } from '../shared/DocSection';
import { CARD_CLASS, NUMERIC_CLASS } from '../shared/document-styles';
import { formatNumberBr, formatPercentBr, formatQuantityBr } from '../shared/document-formatters';

export interface DanfeItemsTableProps {
  items?: any[];
}

const TH_CLASS =
  'whitespace-nowrap border-r border-zinc-200 px-2 py-1.5 text-[6.5px] font-bold uppercase tracking-[0.05em] text-zinc-600 last:border-r-0';
const TD_CLASS = 'whitespace-nowrap border-r border-zinc-100 px-2 py-1.5 text-[7.5px] text-zinc-800 last:border-r-0';

export function DanfeItemsTable({ items }: DanfeItemsTableProps) {
  const rows = Array.isArray(items) ? items : [];

  return (
    <DocSection title="Dados dos produtos / serviços">
      <div className={CARD_CLASS}>
        <div className="overflow-x-auto print:overflow-visible">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="border-b border-zinc-200 bg-zinc-50">
              <tr>
                <th className={`${TH_CLASS} w-[68px]`}>Código</th>
                <th className={`${TH_CLASS} min-w-[170px] text-left`}>Descrição do produto / serviço</th>
                <th className={`${TH_CLASS} text-center`}>NCM/SH</th>
                <th className={`${TH_CLASS} text-center`}>CST</th>
                <th className={`${TH_CLASS} text-center`}>CFOP</th>
                <th className={`${TH_CLASS} text-center`}>Un</th>
                <th className={`${TH_CLASS} text-right`}>Qtd</th>
                <th className={`${TH_CLASS} text-right`}>Valor unit.</th>
                <th className={`${TH_CLASS} text-right`}>Valor total</th>
                <th className={`${TH_CLASS} text-right`}>Desconto</th>
                <th className={`${TH_CLASS} text-right`}>Base ICMS</th>
                <th className={`${TH_CLASS} text-right`}>Valor ICMS</th>
                <th className={`${TH_CLASS} text-right`}>Valor IPI</th>
                <th className={`${TH_CLASS} text-right`}>Alíq. ICMS</th>
                <th className={`${TH_CLASS} text-right`}>Alíq. IPI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {rows.length > 0 ? (
                rows.map((item: any, idx: number) => (
                  <tr key={item.id || idx} className="align-top odd:bg-white even:bg-zinc-50/30">
                    <td className={`${TD_CLASS} font-mono text-[7px] font-semibold text-zinc-900`}>
                      {item.code || '-'}
                    </td>
                    <td className={`${TD_CLASS} whitespace-normal font-medium uppercase leading-snug text-zinc-900`}>
                      {item.description || '-'}
                    </td>
                    <td className={`${TD_CLASS} text-center font-mono`}>{item.ncm || '-'}</td>
                    <td className={`${TD_CLASS} text-center font-mono`}>{item.cst || '0/00'}</td>
                    <td className={`${TD_CLASS} text-center font-mono font-semibold`}>{item.cfop || '-'}</td>
                    <td className={`${TD_CLASS} text-center font-mono uppercase`}>{item.unit || 'UN'}</td>
                    <td className={`${TD_CLASS} text-right ${NUMERIC_CLASS}`}>
                      {formatQuantityBr(item.quantity ?? 1)}
                    </td>
                    <td className={`${TD_CLASS} text-right ${NUMERIC_CLASS}`}>
                      {formatNumberBr(item.unitPrice ?? 0, 2, 4)}
                    </td>
                    <td className={`${TD_CLASS} text-right font-bold text-zinc-900 ${NUMERIC_CLASS}`}>
                      {formatNumberBr(item.totalPrice ?? 0, 2, 2)}
                    </td>
                    <td className={`${TD_CLASS} text-right ${NUMERIC_CLASS}`}>
                      {formatNumberBr(item.discount ?? 0, 2, 2)}
                    </td>
                    <td className={`${TD_CLASS} text-right ${NUMERIC_CLASS}`}>
                      {formatNumberBr(item.icmsBase ?? 0, 2, 2)}
                    </td>
                    <td className={`${TD_CLASS} text-right ${NUMERIC_CLASS}`}>
                      {formatNumberBr(item.icmsValue ?? 0, 2, 2)}
                    </td>
                    <td className={`${TD_CLASS} text-right ${NUMERIC_CLASS}`}>
                      {item.ipiValue !== undefined && item.ipiValue !== null
                        ? formatNumberBr(item.ipiValue, 2, 2)
                        : '-'}
                    </td>
                    <td className={`${TD_CLASS} text-right ${NUMERIC_CLASS}`}>
                      {item.icmsAliq !== undefined && item.icmsAliq !== null
                        ? formatPercentBr(item.icmsAliq)
                        : '-'}
                    </td>
                    <td className={`${TD_CLASS} text-right ${NUMERIC_CLASS}`}>
                      {item.ipiAliq !== undefined && item.ipiAliq !== null
                        ? formatPercentBr(item.ipiAliq)
                        : '-'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={15} className="px-3 py-4 text-center text-[8px] italic text-zinc-500">
                    Nenhum item detalhado encontrado no XML.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DocSection>
  );
}
