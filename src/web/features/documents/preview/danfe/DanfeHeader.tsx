import {
  CARD_CLASS,
  FIELD_LABEL_CLASS,
  FIELD_VALUE_CLASS,
  FIELD_VALUE_MONO_CLASS,
} from '../shared/document-styles';
import { DocumentBarcode } from '../shared/DocumentBarcode';

export interface DanfeHeaderProps {
  issuerName: string;
  issuerStreet: string;
  issuerNumber: string;
  issuerComp: string;
  issuerBairro: string;
  issuerCep: string;
  issuerCity: string;
  issuerState: string;
  issuerPhone: string;
  issuerDoc: string;
  issuerIE: string;
  issuerIM: string;
  docNumber?: string;
  docSeries?: string;
  formattedKey: string;
  operationNature?: string;
  protocol?: string;
}

export function DanfeHeader({
  issuerName,
  issuerStreet,
  issuerNumber,
  issuerComp,
  issuerBairro,
  issuerCep,
  issuerCity,
  issuerState,
  issuerPhone,
  issuerDoc,
  issuerIE,
  issuerIM,
  docNumber,
  docSeries,
  formattedKey,
  operationNature,
  protocol,
}: DanfeHeaderProps) {
  const hasStreet = Boolean(issuerStreet);
  const hasPhone = Boolean(issuerPhone && issuerPhone !== '-');

  return (
    <section className="mb-3 last:mb-0">
      <div className={CARD_CLASS}>
        {/* Identificação do emitente, bloco DANFE e chave de acesso */}
        <div className="flex">
          <div className="flex w-[45%] flex-col justify-center border-r border-zinc-200 px-3 py-3 text-center">
            <div className={FIELD_LABEL_CLASS}>Identificação do emitente</div>
            <h1 className="mt-1 text-[13px] font-bold uppercase leading-tight tracking-tight text-zinc-900">
              {issuerName}
            </h1>
            <div className="mt-1.5 text-[7.5px] leading-relaxed text-zinc-700">
              {hasStreet ? (
                <div>
                  {issuerStreet}
                  {issuerNumber ? `, ${issuerNumber}` : ''}
                  {issuerComp}
                </div>
              ) : null}
              {issuerBairro ? (
                <div>
                  {issuerBairro}
                  {issuerCep && issuerCep !== '-' ? ` - CEP ${issuerCep}` : ''}
                </div>
              ) : null}
              {issuerCity ? (
                <div>
                  {issuerCity} - {issuerState}
                  {hasPhone ? ` · Fone/Fax: ${issuerPhone}` : ''}
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex w-[20%] flex-col items-center justify-between border-r border-zinc-200 bg-zinc-50/60 px-2 py-3 text-center">
            <div>
              <h2 className="text-[18px] font-black leading-none tracking-[0.08em] text-zinc-900">DANFE</h2>
              <p className="mt-1 text-[6.5px] font-semibold uppercase leading-snug tracking-wide text-zinc-600">
                Documento Auxiliar da Nota Fiscal Eletrônica
              </p>
            </div>

            <div className="my-2 text-[7.5px] font-semibold leading-relaxed text-zinc-800">
              <div>0 - ENTRADA</div>
              <div>
                1 - SAÍDA: <span className="font-bold text-zinc-900">[ 1 ]</span>
              </div>
            </div>

            <div className="text-[8.5px] font-semibold leading-relaxed text-zinc-900">
              <div className="text-[11px] font-bold">Nº {docNumber || '000.000'}</div>
              <div>Série {docSeries || '001'}</div>
              <div className="text-[7.5px] font-medium text-zinc-700">Folha 1/1</div>
            </div>
          </div>

          <div className="flex w-[35%] flex-col justify-between px-3 py-3">
            <div>
              <DocumentBarcode className="mb-1.5 h-8" />
              <div className={FIELD_LABEL_CLASS}>Chave de acesso</div>
              <div className="mt-0.5 break-words font-mono text-[8px] font-semibold leading-snug tracking-tight text-zinc-900">
                {formattedKey}
              </div>
            </div>
            <div className="mt-1.5 border-t border-zinc-200 pt-1.5 text-center text-[6.5px] leading-snug text-zinc-600">
              Consulta de autenticidade no portal nacional da NF-e
              <br />
              <span className="font-semibold text-zinc-700">www.nfe.fazenda.gov.br/portal</span> ou no site da Sefaz
              Autorizadora
            </div>
          </div>
        </div>

        {/* Natureza da operação e protocolo */}
        <div className="flex border-t border-zinc-200 text-[8px]">
          <div className="w-[60%] border-r border-zinc-200 px-3 py-2">
            <div className={FIELD_LABEL_CLASS}>Natureza da operação</div>
            <div className={`${FIELD_VALUE_CLASS} mt-0.5 uppercase`}>{operationNature || 'VENDA DE MERCADORIA'}</div>
          </div>
          <div className="w-[40%] px-3 py-2">
            <div className={FIELD_LABEL_CLASS}>Protocolo de autorização de uso</div>
            <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{protocol || '-'}</div>
          </div>
        </div>

        {/* Inscrições e CNPJ do emitente */}
        <div className="flex border-t border-zinc-200 text-[8px]">
          <div className="w-[28%] border-r border-zinc-200 px-3 py-2">
            <div className={FIELD_LABEL_CLASS}>Inscrição estadual</div>
            <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{issuerIE}</div>
          </div>
          <div className="w-[28%] border-r border-zinc-200 px-3 py-2">
            <div className={FIELD_LABEL_CLASS}>Inscrição municipal</div>
            <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{issuerIM}</div>
          </div>
          <div className="flex-1 px-3 py-2">
            <div className={FIELD_LABEL_CLASS}>CNPJ / CPF</div>
            <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{issuerDoc}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
