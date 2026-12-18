import { formatUnit } from './dacte.helpers';
import {
  CARD_CLASS,
  CARD_HEADER_CLASS,
  FIELD_LABEL_CLASS,
  NUMERIC_CLASS,
} from '../preview/shared/document-styles';
import { formatBrl, formatNumberBr } from '../preview/shared/document-formatters';

export interface DacteCargoAndFreightProps {
  proPred: string;
  outCat: string;
  vCarga: number;
  quantities: any[];
  components: any[];
  totalPrestacao: number;
  valorReceber: number;
}

export function DacteCargoAndFreight({
  proPred,
  outCat,
  vCarga,
  quantities,
  components,
  totalPrestacao,
  valorReceber,
}: DacteCargoAndFreightProps) {
  const quantityList = Array.isArray(quantities) ? quantities : [];
  const componentList = Array.isArray(components) ? components : [];

  return (
    <>
      {/* INFORMAÇÕES DA CARGA */}
      <section className="mb-3 last:mb-0">
        <div className={CARD_CLASS}>
          <div className={CARD_HEADER_CLASS}>
            <span>Informações da carga</span>
          </div>
          <div className="grid gap-x-4 gap-y-2 px-3 py-2.5 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <div className={FIELD_LABEL_CLASS}>Produto predominante</div>
              <div className="mt-0.5 text-[9px] font-semibold uppercase leading-snug text-zinc-900">
                {proPred || '-'}
              </div>
            </div>
            <div>
              <div className={FIELD_LABEL_CLASS}>Outras características</div>
              <div className="mt-0.5 break-words text-[8.5px] font-semibold leading-snug text-zinc-900">
                {outCat || '-'}
              </div>
            </div>
            <div>
              <div className={FIELD_LABEL_CLASS}>Valor total da carga</div>
              <div className={`mt-0.5 text-[9px] font-bold leading-snug text-zinc-900 ${NUMERIC_CLASS}`}>
                {formatBrl(vCarga)}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-zinc-200 bg-zinc-50/60 px-3 py-2 text-[7.5px]">
            <span className={FIELD_LABEL_CLASS}>Quantidades e medidas</span>
            {quantityList.length > 0 ? (
              quantityList.map((q: any, idx: number) => {
                const digits = String(q?.measureType || '').toUpperCase().includes('VOLUME') ? 0 : 3;
                return (
                  <div key={idx} className="flex items-baseline gap-1.5">
                    <span className="text-[6.5px] font-semibold uppercase tracking-[0.06em] text-zinc-600">
                      {q?.measureType || 'Quantidade'}:
                    </span>
                    <span className={`font-mono text-[8px] font-semibold text-zinc-900 ${NUMERIC_CLASS}`}>
                      {formatNumberBr(q?.quantity ?? 0, digits, digits)} {formatUnit(q?.unit || '')}
                    </span>
                  </div>
                );
              })
            ) : (
              <span className="text-[7.5px] italic text-zinc-500">
                Pesos e volumes não discriminados no XML
              </span>
            )}
          </div>
        </div>
      </section>

      {/* COMPONENTES DO VALOR DA PRESTAÇÃO / VALOR A RECEBER */}
      <section className="mb-3 last:mb-0">
        <div className={CARD_CLASS}>
          <div className={CARD_HEADER_CLASS}>
            <span>Componentes do valor da prestação do serviço</span>
          </div>
          {componentList.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5">
              {componentList.map((comp: any, idx: number) => (
                <div
                  key={idx}
                  className="border-b border-r border-zinc-200 px-3 py-2 last:border-r-0"
                >
                  <div className={FIELD_LABEL_CLASS}>{comp?.name || 'Componente'}</div>
                  <div className={`mt-0.5 text-[9px] font-semibold leading-snug text-zinc-900 ${NUMERIC_CLASS}`}>
                    {formatBrl(comp?.amount ?? 0)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-3 py-2.5 text-[8px] italic text-zinc-500">
              Componentes do valor não discriminados no XML.
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 bg-zinc-50 px-3 py-2.5">
            <div>
              <div className={FIELD_LABEL_CLASS}>Valor total do serviço</div>
              <div className={`mt-0.5 text-[10px] font-bold leading-snug text-zinc-900 ${NUMERIC_CLASS}`}>
                {formatBrl(totalPrestacao)}
              </div>
            </div>
            <div className="text-right">
              <div className={FIELD_LABEL_CLASS}>Valor a receber</div>
              <div className={`mt-0.5 text-[12px] font-bold leading-none text-zinc-900 ${NUMERIC_CLASS}`}>
                {formatBrl(valorReceber)}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
