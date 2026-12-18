import { RtcTaxesSection, type RtcTaxAmounts } from '../preview/shared/RtcTaxesSection';
import {
  CARD_CLASS,
  CARD_HEADER_CLASS,
  FIELD_LABEL_CLASS,
  FIELD_VALUE_MONO_CLASS,
  NUMERIC_CLASS,
} from '../preview/shared/document-styles';
import {
  formatAccessKey,
  formatBrl,
  formatPercentBr,
  formatWeightBr,
} from '../preview/shared/document-formatters';

export interface DacteFiscalAndRoadProps {
  icmsCst: string;
  icmsBase: number;
  icmsAliq: number;
  icmsValor: number;
  icmsRed: number;
  docsList: any[];
  rntrc: string;
  ciot: string;
  placa: string;
  ufVeic: string;
  motorista: string;
  motoristaCpf: string;
  additionalInfo?: string;
  fiscoInfo?: string;
  rtcAmounts?: RtcTaxAmounts | null;
  rtcItems?: any[];
}

const TH_CLASS =
  'whitespace-nowrap border-r border-zinc-200 px-2.5 py-1.5 text-[6.5px] font-bold uppercase tracking-[0.06em] text-zinc-600 last:border-r-0';
const TD_CLASS =
  'border-r border-zinc-100 px-2.5 py-1.5 text-[7.5px] text-zinc-800 last:border-r-0';

function docTypeLabel(type: unknown): string {
  const raw = String(type || '').toUpperCase();
  if (raw === 'NFE') return 'NF-e';
  if (raw === 'NF') return 'NF';
  if (raw === 'OUTROS') return 'Outros';
  return raw || '-';
}

function FiscalCell({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="border-b border-r border-zinc-200 px-3 py-2 last:border-r-0">
      <div className={FIELD_LABEL_CLASS}>{label}</div>
      <div
        className={`mt-0.5 break-words text-[9px] font-semibold leading-snug text-zinc-900 ${NUMERIC_CLASS} ${
          mono ? 'font-mono text-[8.5px]' : ''
        }`}
      >
        {value}
      </div>
    </div>
  );
}

export function DacteFiscalAndRoad({
  icmsCst,
  icmsBase,
  icmsAliq,
  icmsValor,
  icmsRed,
  docsList,
  rntrc,
  ciot,
  placa,
  ufVeic,
  motorista,
  motoristaCpf,
  additionalInfo,
  fiscoInfo,
  rtcAmounts,
  rtcItems,
}: DacteFiscalAndRoadProps) {
  const docs = Array.isArray(docsList) ? docsList : [];

  return (
    <>
      {/* INFORMAÇÕES RELATIVAS AO IMPOSTO (ICMS) */}
      <section className="mb-3 last:mb-0">
        <div className={CARD_CLASS}>
          <div className={CARD_HEADER_CLASS}>
            <span>Informações relativas ao imposto (ICMS)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5">
            <FiscalCell label="CST" value={String(icmsCst || '-')} />
            <FiscalCell label="Base de cálculo" value={formatBrl(icmsBase)} />
            <FiscalCell label="Alíquota" value={formatPercentBr(icmsAliq)} />
            <FiscalCell label="Valor do ICMS" value={formatBrl(icmsValor)} />
            <FiscalCell label="Redução da base de cálculo" value={formatPercentBr(icmsRed)} />
          </div>
        </div>
      </section>

      {/* REFORMA TRIBUTÁRIA (IBS / CBS / IS) — condicional */}
      <RtcTaxesSection
        amounts={rtcAmounts}
        items={rtcItems}
        showItems={Boolean(rtcItems && rtcItems.length > 0)}
      />

      {/* DOCUMENTOS ORIGINÁRIOS / NF-E TRANSPORTADAS */}
      <section className="mb-3 last:mb-0">
        <div className={CARD_CLASS}>
          <div className={CARD_HEADER_CLASS}>
            <span>Documentos originários</span>
            <span className="font-medium normal-case tracking-normal text-zinc-600">
              NF-e / notas fiscais transportadas
            </span>
          </div>
          <div className="overflow-x-auto print:overflow-visible">
            <table className="w-full min-w-[620px] border-collapse text-left">
              <thead className="border-b border-zinc-200 bg-zinc-50">
                <tr>
                  <th className={TH_CLASS}>Tipo</th>
                  <th className={TH_CLASS}>Série</th>
                  <th className={TH_CLASS}>Número</th>
                  <th className={TH_CLASS}>Chave de acesso</th>
                  <th className={`${TH_CLASS} text-right`}>Peso</th>
                  <th className={`${TH_CLASS} text-right`}>Valor declarado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {docs.length > 0 ? (
                  docs.map((d: any, idx: number) => {
                    const weight = d?.weight ?? d?.grossWeight;
                    return (
                      <tr key={idx} className="align-top odd:bg-white even:bg-zinc-50/30">
                        <td className={`${TD_CLASS} font-semibold uppercase`}>{docTypeLabel(d?.type)}</td>
                        <td className={`${TD_CLASS} font-mono`}>{d?.series || '-'}</td>
                        <td className={`${TD_CLASS} font-mono`}>{d?.number || '-'}</td>
                        <td className={`${TD_CLASS} break-all font-mono text-[7px]`}>
                          {d?.key ? formatAccessKey(d.key) : '-'}
                        </td>
                        <td className={`${TD_CLASS} whitespace-nowrap text-right ${NUMERIC_CLASS}`}>
                          {weight !== undefined && weight !== null ? `${formatWeightBr(weight)} kg` : '—'}
                        </td>
                        <td className={`${TD_CLASS} whitespace-nowrap text-right font-semibold ${NUMERIC_CLASS}`}>
                          {d?.amount !== undefined && d?.amount !== null ? formatBrl(d.amount) : '—'}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="px-3 py-4 text-center text-[8px] italic text-zinc-500">
                      Nenhum documento originário discriminado no XML.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* DADOS ESPECÍFICOS DO MODAL RODOVIÁRIO */}
      <section className="mb-3 last:mb-0">
        <div className={CARD_CLASS}>
          <div className={CARD_HEADER_CLASS}>
            <span>Dados específicos do modal rodoviário</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5">
            <FiscalCell label="RNTRC" value={String(rntrc || '-')} mono />
            <FiscalCell label="CIOT" value={String(ciot || '-')} mono />
            <FiscalCell label="Placa do veículo" value={String(placa || '-')} mono />
            <FiscalCell label="UF" value={String(ufVeic || '-')} mono />
            <div className="px-3 py-2">
              <div className={FIELD_LABEL_CLASS}>Motorista</div>
              <div className="mt-0.5 break-words text-[8.5px] font-semibold leading-snug text-zinc-900">
                {motorista || '-'}
              </div>
              {motoristaCpf && motoristaCpf !== '-' && (
                <div className={`mt-0.5 font-mono text-[7.5px] text-zinc-700 ${NUMERIC_CLASS}`}>
                  CPF: {motoristaCpf}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* OBSERVAÇÕES E DADOS ADICIONAIS */}
      <section className="mb-3 last:mb-0">
        <div className={CARD_CLASS}>
          <div className={CARD_HEADER_CLASS}>
            <span>Observações / dados adicionais</span>
          </div>
          <div className="space-y-1.5 px-3 py-2.5 text-[8px] leading-relaxed text-zinc-800">
            {additionalInfo ? (
              <div className="whitespace-pre-wrap">{additionalInfo}</div>
            ) : null}
            {fiscoInfo ? (
              <div className="border-t border-zinc-200 pt-1.5">
                <div className="text-[6.5px] font-bold uppercase tracking-[0.06em] text-zinc-600">
                  Reservado ao fisco
                </div>
                <div className="mt-0.5 whitespace-pre-wrap">{fiscoInfo}</div>
              </div>
            ) : null}
            {!additionalInfo && !fiscoInfo ? (
              <div className="italic text-zinc-500">Sem observações adicionais.</div>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
