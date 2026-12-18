import { DocumentBarcode } from '../preview/shared/DocumentBarcode';
import {
  CARD_CLASS,
  FIELD_LABEL_CLASS,
  FIELD_VALUE_MONO_CLASS,
} from '../preview/shared/document-styles';

export interface DacteHeaderProps {
  issuerName: string;
  issuerStreet: string;
  issuerBairro: string;
  issuerCep: string;
  issuerCity: string;
  issuerState: string;
  issuerPhone: string;
  issuerDoc: string;
  issuerIE: string;
  series: string;
  number: string;
  formattedKey: string;
  issueDateStr?: string;
  issueTimeStr?: string;
}

export function DacteHeader({
  issuerName,
  issuerStreet,
  issuerBairro,
  issuerCep,
  issuerCity,
  issuerState,
  issuerPhone,
  issuerDoc,
  issuerIE,
  series,
  number,
  formattedKey,
  issueDateStr,
  issueTimeStr,
}: DacteHeaderProps) {
  const emission = [issueDateStr, issueTimeStr].filter((part) => part && part !== '-').join(' ');
  const hasPhone = Boolean(issuerPhone && issuerPhone !== '-');

  return (
    <section className="mb-3 last:mb-0">
      <div className={CARD_CLASS}>
        {/* Identificação do emitente, bloco DACTE e chave de acesso */}
        <div className="flex">
          <div className="flex w-[42%] flex-col justify-center border-r border-zinc-200 px-4 py-3.5">
            <div className={FIELD_LABEL_CLASS}>Identificação do emitente</div>
            <h1 className="mt-1 text-[13px] font-bold uppercase leading-tight tracking-tight text-zinc-900">
              {issuerName}
            </h1>
            <div className="mt-2 space-y-0.5 text-[7.5px] leading-relaxed text-zinc-700">
              {issuerStreet && <div>{issuerStreet}</div>}
              <div>
                {[issuerBairro, issuerCep && issuerCep !== '-' ? `CEP ${issuerCep}` : '']
                  .filter(Boolean)
                  .join(' · ')}
              </div>
              <div>
                {issuerCity} - {issuerState}
                {hasPhone ? ` · Fone: ${issuerPhone}` : ''}
              </div>
            </div>
          </div>

          <div className="flex w-[20%] flex-col items-center justify-between border-r border-zinc-200 bg-zinc-50/60 px-2 py-3.5 text-center">
            <div>
              <h2 className="text-[18px] font-black leading-none tracking-[0.08em] text-zinc-900">DACTE</h2>
              <p className="mt-1 text-[6.5px] font-semibold uppercase leading-snug tracking-wide text-zinc-600">
                Documento Auxiliar do Conhecimento de Transporte Eletrônico
              </p>
            </div>

            <div className="my-2 w-full rounded border border-zinc-200 bg-white px-1 py-1 text-[7px] font-bold uppercase tracking-[0.06em] text-zinc-700">
              Modal rodoviário
            </div>

            <div className="text-[8.5px] font-semibold leading-relaxed text-zinc-900">
              <div className="text-[11px] font-bold">Nº {number}</div>
              <div>Série {series}</div>
              <div className="text-[7.5px] font-medium text-zinc-700">Folha 1/1</div>
            </div>
          </div>

          <div className="flex w-[38%] flex-col justify-between px-4 py-3.5">
            <div>
              <DocumentBarcode className="mb-2 h-9" />
              <div className={FIELD_LABEL_CLASS}>Chave de acesso</div>
              <div className="mt-0.5 break-words font-mono text-[8px] font-semibold leading-snug tracking-tight text-zinc-900">
                {formattedKey}
              </div>
            </div>
            <div className="mt-2 border-t border-zinc-200 pt-1.5 text-center text-[6.5px] leading-snug text-zinc-600">
              Consulta de autenticidade no portal nacional do CT-e
              <br />
              <span className="font-semibold text-zinc-700">www.cte.fazenda.gov.br/portal</span> ou no site da
              Sefaz autorizadora
            </div>
          </div>
        </div>

        {/* Inscrições, CNPJ e emissão */}
        <div className="flex border-t border-zinc-200 text-[8px]">
          <div className="w-[24%] border-r border-zinc-200 px-3 py-2">
            <div className={FIELD_LABEL_CLASS}>Inscrição estadual</div>
            <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{issuerIE}</div>
          </div>
          <div className="w-[36%] border-r border-zinc-200 px-3 py-2">
            <div className={FIELD_LABEL_CLASS}>CNPJ / CPF</div>
            <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{issuerDoc}</div>
          </div>
          <div className="flex-1 px-3 py-2">
            <div className={FIELD_LABEL_CLASS}>Data e hora da emissão</div>
            <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{emission || '-'}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
