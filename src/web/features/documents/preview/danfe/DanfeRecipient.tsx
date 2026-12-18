import { CARD_CLASS, FIELD_LABEL_CLASS, FIELD_VALUE_CLASS } from '../shared/document-styles';

export interface DanfeRecipientProps {
  recipientName: string;
  recipientDoc: string;
  issueDateStr: string;
  recipientStreet: string;
  recipientBairro: string;
  recipientCep: string;
  exitDateStr: string;
  recipientCity: string;
  recipientState: string;
  recipientPhone: string;
  recipientIE: string;
  exitTimeStr: string;
}

const CELL = 'border-r border-zinc-200 px-3 py-2 last:border-r-0';

export function DanfeRecipient({
  recipientName,
  recipientDoc,
  issueDateStr,
  recipientStreet,
  recipientBairro,
  recipientCep,
  exitDateStr,
  recipientCity,
  recipientState,
  recipientPhone,
  recipientIE,
  exitTimeStr,
}: DanfeRecipientProps) {
  return (
    <section className="mb-3 last:mb-0">
      <h3 className="mb-1.5 text-[9px] font-bold uppercase leading-none tracking-[0.09em] text-zinc-900">
        Destinatário / Remetente
      </h3>
      <div className={`${CARD_CLASS} divide-y divide-zinc-200 text-[8px]`}>
        <div className="flex">
          <div className={`${CELL} w-[60%]`}>
            <div className={FIELD_LABEL_CLASS}>Nome / Razão social</div>
            <div className={`${FIELD_VALUE_CLASS} mt-0.5 uppercase`}>{recipientName}</div>
          </div>
          <div className={`${CELL} w-[25%]`}>
            <div className={FIELD_LABEL_CLASS}>CNPJ / CPF</div>
            <div className="mt-0.5 break-all font-mono text-[8.5px] font-semibold leading-snug text-zinc-900">
              {recipientDoc}
            </div>
          </div>
          <div className={`${CELL} w-[15%]`}>
            <div className={FIELD_LABEL_CLASS}>Data da emissão</div>
            <div className={`${FIELD_VALUE_CLASS} mt-0.5`}>{issueDateStr}</div>
          </div>
        </div>

        <div className="flex">
          <div className={`${CELL} w-[45%]`}>
            <div className={FIELD_LABEL_CLASS}>Endereço</div>
            <div className={`${FIELD_VALUE_CLASS} mt-0.5 uppercase`}>{recipientStreet}</div>
          </div>
          <div className={`${CELL} w-[25%]`}>
            <div className={FIELD_LABEL_CLASS}>Bairro / Distrito</div>
            <div className={`${FIELD_VALUE_CLASS} mt-0.5 uppercase`}>{recipientBairro}</div>
          </div>
          <div className={`${CELL} w-[15%]`}>
            <div className={FIELD_LABEL_CLASS}>CEP</div>
            <div className="mt-0.5 font-mono text-[8.5px] font-semibold leading-snug text-zinc-900">
              {recipientCep}
            </div>
          </div>
          <div className={`${CELL} w-[15%]`}>
            <div className={FIELD_LABEL_CLASS}>Data da saída/entrada</div>
            <div className={`${FIELD_VALUE_CLASS} mt-0.5`}>{exitDateStr}</div>
          </div>
        </div>

        <div className="flex">
          <div className={`${CELL} w-[35%]`}>
            <div className={FIELD_LABEL_CLASS}>Município</div>
            <div className={`${FIELD_VALUE_CLASS} mt-0.5 uppercase`}>{recipientCity}</div>
          </div>
          <div className={`${CELL} w-[8%]`}>
            <div className={FIELD_LABEL_CLASS}>UF</div>
            <div className={`${FIELD_VALUE_CLASS} mt-0.5 uppercase`}>{recipientState}</div>
          </div>
          <div className={`${CELL} w-[22%]`}>
            <div className={FIELD_LABEL_CLASS}>Fone / Fax</div>
            <div className="mt-0.5 font-mono text-[8.5px] font-semibold leading-snug text-zinc-900">
              {recipientPhone}
            </div>
          </div>
          <div className={`${CELL} w-[20%]`}>
            <div className={FIELD_LABEL_CLASS}>Inscrição estadual</div>
            <div className="mt-0.5 break-all font-mono text-[8.5px] font-semibold leading-snug text-zinc-900">
              {recipientIE}
            </div>
          </div>
          <div className={`${CELL} w-[15%]`}>
            <div className={FIELD_LABEL_CLASS}>Hora da saída/entrada</div>
            <div className={`${FIELD_VALUE_CLASS} mt-0.5`}>{exitTimeStr}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
