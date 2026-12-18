import { Landmark } from 'lucide-react';
import { buildNfseViewModel } from '../../../core/danfe/view-models';
import { safeString } from '../../../core/danfe/helpers';
import { RtcTaxesSection, buildRtcTaxAmounts } from './preview/shared/RtcTaxesSection';
import {
  CARD_CLASS,
  CARD_HEADER_CLASS,
  DOC_PAPER_CLASS,
  DOC_WRAPPER_CLASS,
  FIELD_LABEL_CLASS,
  FIELD_VALUE_MONO_CLASS,
  NUMERIC_CLASS,
} from './preview/shared/document-styles';
import {
  formatAccessKey,
  formatBrl,
  formatPercentBr,
} from './preview/shared/document-formatters';

export interface DanfeNFSeProps {
  doc: any;
  theme?: string;
}

function TaxMini({ label, value }: { label: string; value: unknown }) {
  return (
    <div className="px-3 py-2">
      <div className={FIELD_LABEL_CLASS}>{label}</div>
      <div className={`mt-0.5 text-[8.5px] font-semibold leading-snug text-zinc-900 ${NUMERIC_CLASS}`}>
        {formatBrl(value)}
      </div>
    </div>
  );
}

interface NfsePartyCardProps {
  title: string;
  name: string;
  doc: string;
  im: string;
  ie: string;
  street: string;
  bairro: string;
  cep: string;
  city: string;
  state: string;
  phone: string;
  email: string;
}

function NfsePartyCard({
  title,
  name,
  doc,
  im,
  ie,
  street,
  bairro,
  cep,
  city,
  state,
  phone,
  email,
}: NfsePartyCardProps) {
  const hasContact = (phone && phone !== '-') || (email && email !== '-');
  return (
    <div className={CARD_CLASS}>
      <div className={CARD_HEADER_CLASS}>
        <span>{title}</span>
      </div>
      <div className="px-3 py-2.5">
        <div className={FIELD_LABEL_CLASS}>Razão social</div>
        <div className="mt-0.5 break-words text-[9.5px] font-bold uppercase leading-snug text-zinc-900">
          {name}
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <div>
            <div className={FIELD_LABEL_CLASS}>CNPJ / CPF</div>
            <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{doc}</div>
          </div>
          <div>
            <div className={FIELD_LABEL_CLASS}>Inscrição municipal</div>
            <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{im}</div>
          </div>
          <div>
            <div className={FIELD_LABEL_CLASS}>Inscrição estadual</div>
            <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{ie}</div>
          </div>
        </div>
        <div className="mt-2">
          <div className={FIELD_LABEL_CLASS}>Endereço</div>
          <div className="mt-0.5 break-words text-[8.5px] font-semibold leading-snug text-zinc-900">
            {street || '-'}
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            <div>
              <div className={FIELD_LABEL_CLASS}>Bairro</div>
              <div className="mt-0.5 break-words text-[8px] font-semibold leading-snug text-zinc-900">
                {bairro || '-'}
              </div>
            </div>
            <div>
              <div className={FIELD_LABEL_CLASS}>Município / UF</div>
              <div className="mt-0.5 break-words text-[8px] font-semibold leading-snug text-zinc-900">
                {city} / {state}
              </div>
            </div>
            <div>
              <div className={FIELD_LABEL_CLASS}>CEP</div>
              <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{cep}</div>
            </div>
          </div>
        </div>
        {hasContact && (
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-zinc-200 pt-2">
            <div>
              <div className={FIELD_LABEL_CLASS}>Telefone</div>
              <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{phone || '-'}</div>
            </div>
            <div>
              <div className={FIELD_LABEL_CLASS}>E-mail</div>
              <div className="mt-0.5 break-all text-[8px] font-semibold leading-snug text-zinc-900">
                {email || '-'}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function DanfeNFSe({ doc, theme }: DanfeNFSeProps) {
  void theme;
  const vm = buildNfseViewModel(doc);

  const {
    issuerName,
    issuerDoc,
    issuerIM,
    issuerIE,
    issuerStreet,
    issuerBairro,
    issuerCep,
    issuerCity,
    issuerState,
    issuerPhone,
    issuerEmail,
    recipientName,
    recipientDoc,
    recipientIM,
    recipientIE,
    recipientStreet,
    recipientBairro,
    recipientCep,
    recipientCity,
    recipientState,
    recipientPhone,
    recipientEmail,
    serviceCode,
    cnaeCode,
    serviceCity,
    serviceDescription,
    number,
    rpsNumber,
    rpsSeries,
    verificationCode,
    issueDateStr,
    issueTimeStr,
    valorServicos,
    deducoes,
    descIncond,
    descCond,
    issValor,
    issBase,
    issAliquot,
    issRetidoValor,
    isIssRetido,
    pisValor: pis,
    cofinsValor: cofins,
    inssValor: inss,
    irValor: ir,
    csllValor: csll,
    outrasRetencoes: outrasRet,
    totalRetencoes: totalRetencoesGeral,
    valorLiquido,
  } = vm;

  const optanteSimples =
    typeof doc?.optanteSimplesNacional === 'boolean' ? doc.optanteSimplesNacional : undefined;
  const regimeEspecial = safeString(doc?.regimeEspecialTributacao, '');
  const exigibilidade = safeString(doc?.exigibilidadeISS, '');
  const additionalInfo = safeString(doc?.additionalInfo, '');
  const accessKeyFormatted = formatAccessKey(doc?.accessKey);
  const emissionTime = issueTimeStr && issueTimeStr !== '--:--' ? issueTimeStr : '';
  const emissionDateTime = [issueDateStr, emissionTime].filter(Boolean).join(' ') || '-';
  const hasTotalsDetails = deducoes > 0 || descIncond > 0 || descCond > 0;
  const hasOutrasInfo =
    optanteSimples !== undefined ||
    Boolean(regimeEspecial) ||
    Boolean(exigibilidade) ||
    Boolean(additionalInfo);

  return (
    <div className={DOC_WRAPPER_CLASS}>
      <div className={`${DOC_PAPER_CLASS} max-w-[850px] min-w-[700px]`}>
        {/* CABEÇALHO OFICIAL */}
        <section className="mb-3 last:mb-0">
          <div className={CARD_CLASS}>
            <div className="flex flex-col sm:flex-row">
              <div className="flex flex-1 items-start gap-3 px-4 py-3.5">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700"
                  aria-hidden="true"
                >
                  <Landmark size={26} strokeWidth={1.6} />
                </div>
                <div className="min-w-0">
                  <div className="text-[12px] font-bold uppercase leading-tight tracking-tight text-zinc-900">
                    República Federativa do Brasil
                  </div>
                  <div className="mt-0.5 text-[7px] font-semibold uppercase tracking-[0.07em] text-zinc-600">
                    Ministério da Fazenda - Receita Federal do Brasil
                  </div>
                  <div className="mt-1.5 text-[10px] font-bold uppercase leading-snug text-zinc-900">
                    NFS-e — Nota Fiscal de Serviços Eletrônica
                  </div>
                  <div className="mt-0.5 text-[7px] font-semibold uppercase tracking-[0.08em] text-zinc-600">
                    Padrão Nacional / ABRASF
                  </div>
                </div>
              </div>

              <div className="grid w-full grid-cols-2 gap-x-3 gap-y-2 border-t border-zinc-200 px-4 py-3 sm:w-[42%] sm:border-l sm:border-t-0">
                <div>
                  <div className={FIELD_LABEL_CLASS}>Número da nota</div>
                  <div className="mt-0.5 font-mono text-[11px] font-bold leading-tight text-zinc-900">
                    {number}
                  </div>
                </div>
                <div>
                  <div className={FIELD_LABEL_CLASS}>Série</div>
                  <div className="mt-0.5 text-[9px] font-semibold leading-tight text-zinc-900">
                    {vm.series}
                  </div>
                </div>
                <div>
                  <div className={FIELD_LABEL_CLASS}>Data e hora da emissão</div>
                  <div className={`mt-0.5 font-mono text-[8px] font-semibold text-zinc-900 ${NUMERIC_CLASS}`}>
                    {emissionDateTime}
                  </div>
                </div>
                <div>
                  <div className={FIELD_LABEL_CLASS}>Código de verificação</div>
                  <div className={`mt-0.5 break-all font-mono text-[8px] font-semibold text-zinc-900 ${NUMERIC_CLASS}`}>
                    {verificationCode}
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-zinc-200 px-4 py-2.5">
              <div className={FIELD_LABEL_CLASS}>Chave de acesso</div>
              <div className="mt-0.5 break-all font-mono text-[8px] font-semibold leading-snug tracking-tight text-zinc-900">
                {accessKeyFormatted || '—'}
              </div>
              {rpsNumber !== '-' || rpsSeries !== '-' ? (
                <div className="mt-1 text-[7px] leading-snug text-zinc-600">
                  RPS nº <span className="font-semibold text-zinc-800">{rpsNumber}</span>
                  {rpsSeries !== '-' ? ` · Série ${rpsSeries}` : ''} · Competência{' '}
                  <span className="font-semibold text-zinc-800">{issueDateStr}</span>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        {/* PRESTADOR E TOMADOR DE SERVIÇOS */}
        <section className="mb-3 last:mb-0">
          <div className="grid gap-1.5 md:grid-cols-2">
            <NfsePartyCard
              title="Prestador de serviços"
              name={issuerName}
              doc={issuerDoc}
              im={issuerIM}
              ie={issuerIE}
              street={issuerStreet}
              bairro={issuerBairro}
              cep={issuerCep}
              city={issuerCity}
              state={issuerState}
              phone={issuerPhone}
              email={issuerEmail}
            />
            <NfsePartyCard
              title="Tomador de serviços"
              name={recipientName}
              doc={recipientDoc}
              im={recipientIM}
              ie={recipientIE}
              street={recipientStreet}
              bairro={recipientBairro}
              cep={recipientCep}
              city={recipientCity}
              state={recipientState}
              phone={recipientPhone}
              email={recipientEmail}
            />
          </div>
        </section>

        {/* DISCRIMINAÇÃO DOS SERVIÇOS */}
        <section className="mb-3 last:mb-0">
          <div className={CARD_CLASS}>
            <div className={CARD_HEADER_CLASS}>
              <span>Discriminação dos serviços</span>
            </div>
            <div className="min-h-[72px] whitespace-pre-wrap px-3 py-2.5 text-[8.5px] leading-relaxed text-zinc-800">
              {serviceDescription}
            </div>
            <div className="border-t border-zinc-200 bg-zinc-50/60 px-3 py-2.5">
              <div className="text-[7px] font-bold uppercase tracking-[0.07em] text-zinc-700">
                Código do serviço / atividade
              </div>
              <div className="mt-0.5 text-[6.5px] font-medium text-zinc-600">
                Item de Lista LC 116/03
              </div>
              <div className="mt-0.5 text-[8.5px] font-semibold leading-snug text-zinc-900">
                {serviceCode} · CNAE {cnaeCode}
                <span className="font-medium text-zinc-600"> · Município de prestação: {serviceCity}</span>
              </div>
            </div>
          </div>
        </section>

        {/* RETENÇÕES NA FONTE & TRIBUTOS / RETENÇÕES FEDERAIS */}
        <section className="mb-3 last:mb-0">
          <div className="grid gap-1.5 md:grid-cols-2">
            {/* Retenções na fonte & tributos */}
            <div className={CARD_CLASS}>
              <div className={CARD_HEADER_CLASS}>
                <span>Retenções na fonte &amp; tributos</span>
              </div>
              <div className="border-b border-zinc-200 px-3 py-2">
                <div className={FIELD_LABEL_CLASS}>Valor total do serviço</div>
                <div className={`mt-0.5 text-[11px] font-bold leading-tight text-zinc-900 ${NUMERIC_CLASS}`}>
                  {formatBrl(valorServicos)}
                </div>
              </div>
              <div className="grid grid-cols-3 divide-x divide-zinc-200 border-b border-zinc-200">
                <div className="px-3 py-2">
                  <div className={FIELD_LABEL_CLASS}>Base de cálculo ISS</div>
                  <div className={`mt-0.5 text-[8.5px] font-semibold leading-snug text-zinc-900 ${NUMERIC_CLASS}`}>
                    {formatBrl(issBase)}
                  </div>
                </div>
                <div className="px-3 py-2">
                  <div className={FIELD_LABEL_CLASS}>Alíquota ISS</div>
                  <div className={`mt-0.5 text-[8.5px] font-semibold leading-snug text-zinc-900 ${NUMERIC_CLASS}`}>
                    {issAliquot !== null ? formatPercentBr(issAliquot) : '—'}
                  </div>
                </div>
                <div className="px-3 py-2">
                  <div className={FIELD_LABEL_CLASS}>Valor do ISS</div>
                  <div className={`mt-0.5 text-[8.5px] font-semibold leading-snug text-zinc-900 ${NUMERIC_CLASS}`}>
                    {formatBrl(issValor)}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-start justify-between gap-2 px-3 py-2">
                <div>
                  <div className={FIELD_LABEL_CLASS}>ISS retido na fonte</div>
                  <div className="mt-0.5 text-[8.5px] font-semibold leading-snug text-zinc-900">
                    {isIssRetido ? `Sim — ${formatBrl(issRetidoValor || issValor)}` : 'Não'}
                  </div>
                </div>
                {hasTotalsDetails && (
                  <div className={`text-right text-[7px] leading-snug text-zinc-600 ${NUMERIC_CLASS}`}>
                    {deducoes > 0 && <div>Deduções: {formatBrl(deducoes)}</div>}
                    {descIncond > 0 && <div>Desconto incondicional: {formatBrl(descIncond)}</div>}
                    {descCond > 0 && <div>Desconto condicional: {formatBrl(descCond)}</div>}
                  </div>
                )}
              </div>
            </div>

            {/* Retenções federais */}
            <div className={CARD_CLASS}>
              <div className={CARD_HEADER_CLASS}>
                <span>Retenções federais</span>
              </div>
              <div className="border-b border-zinc-200">
                <div className="grid grid-cols-3 divide-x divide-zinc-200 border-b border-zinc-200">
                  <TaxMini label="IRRF" value={ir} />
                  <TaxMini label="PIS" value={pis} />
                  <TaxMini label="COFINS" value={cofins} />
                </div>
                <div className="grid grid-cols-3 divide-x divide-zinc-200">
                  <TaxMini label="CSLL" value={csll} />
                  <TaxMini label="INSS" value={inss} />
                  <TaxMini label="Outras retenções" value={outrasRet} />
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 bg-zinc-50 px-3 py-2">
                <div>
                  <div className={FIELD_LABEL_CLASS}>Total de retenções</div>
                  <div className={`mt-0.5 text-[9px] font-semibold leading-snug text-zinc-900 ${NUMERIC_CLASS}`}>
                    {formatBrl(totalRetencoesGeral)}
                  </div>
                </div>
                <div className="text-right">
                  <div className={FIELD_LABEL_CLASS}>Valor líquido da NFS-e</div>
                  <div className={`mt-0.5 text-[12px] font-bold leading-none text-zinc-900 ${NUMERIC_CLASS}`}>
                    {formatBrl(valorLiquido)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* REFORMA TRIBUTÁRIA (IBS / CBS / IS) — condicional */}
        <RtcTaxesSection
          amounts={buildRtcTaxAmounts(doc)}
          items={doc?.items}
          showItems={Boolean(Array.isArray(doc?.items) && doc.items.length > 0)}
        />

        {/* OUTRAS INFORMAÇÕES / DADOS COMPLEMENTARES */}
        <section className="mb-3 last:mb-0">
          <div className={CARD_CLASS}>
            <div className={CARD_HEADER_CLASS}>
              <span>Outras informações</span>
            </div>
            <div className="space-y-1 px-3 py-2.5 text-[8px] leading-relaxed text-zinc-800">
              {optanteSimples !== undefined && (
                <div>
                  <span className="font-semibold text-zinc-900">Regime de tributação:</span>{' '}
                  {optanteSimples ? 'Optante pelo Simples Nacional' : 'Tributação normal'}
                </div>
              )}
              {regimeEspecial && (
                <div>
                  <span className="font-semibold text-zinc-900">Regime especial de tributação:</span>{' '}
                  {regimeEspecial}
                </div>
              )}
              {exigibilidade && (
                <div>
                  <span className="font-semibold text-zinc-900">Exigibilidade do ISS:</span>{' '}
                  {formatExigibilidade(exigibilidade)}
                </div>
              )}
              {additionalInfo && (
                <div className="whitespace-pre-wrap border-t border-zinc-200 pt-1.5 text-zinc-800">
                  {additionalInfo}
                </div>
              )}
              {!hasOutrasInfo && (
                <div className="italic text-zinc-500">Sem informações adicionais.</div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function formatExigibilidade(code: string | number): string {
  const map: Record<string, string> = {
    '1': '1 - Exigível',
    '2': '2 - Não incidência',
    '3': '3 - Isenção',
    '4': '4 - Imunidade',
    '5': '5 - Exigibilidade Suspensa por Decisão Judicial',
    '6': '6 - Exigibilidade Suspensa por Procedimento Administrativo',
  };
  return map[String(code)] || String(code);
}
