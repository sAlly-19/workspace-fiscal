import { formatRole } from './dacte.helpers';
import {
  CARD_CLASS,
  CARD_HEADER_CLASS,
  FIELD_LABEL_CLASS,
  FIELD_VALUE_MONO_CLASS,
} from '../preview/shared/document-styles';

export interface DactePartiesProps {
  tomadorRole: string;
  tomadorName: string;
  tomadorDoc: string;
  tomadorIE: string;
  tomadorCity: string;
  tomadorState: string;
  tomadorPhone: string;
  senderName: string;
  senderDoc: string;
  senderIE: string;
  senderStreet: string;
  senderBairro: string;
  senderCity: string;
  senderState: string;
  senderCep: string;
  destName: string;
  destDoc: string;
  destIE: string;
  destStreet: string;
  destBairro: string;
  destCity: string;
  destState: string;
  destCep: string;
  expedName: string;
  expedDoc: string;
  expedIE: string;
  expedStreet: string;
  expedCity: string;
  expedState: string;
  recebName: string;
  recebDoc: string;
  recebIE: string;
  recebStreet: string;
  recebCity: string;
  recebState: string;
}

interface PartyCardProps {
  title: string;
  name: string;
  doc: string;
  ie: string;
  street: string;
  bairro: string;
  city: string;
  state: string;
  cep: string;
}

function PartyCard({ title, name, doc, ie, street, bairro, city, state, cep }: PartyCardProps) {
  return (
    <div className={CARD_CLASS}>
      <div className={CARD_HEADER_CLASS}>
        <span>{title}</span>
      </div>
      <div className="px-3 py-2.5">
        <div className={FIELD_LABEL_CLASS}>Razão social / nome</div>
        <div className="mt-0.5 break-words text-[9px] font-bold uppercase leading-snug text-zinc-900">
          {name || '-'}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div>
            <div className={FIELD_LABEL_CLASS}>CNPJ / CPF</div>
            <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{doc}</div>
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
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <div>
            <div className={FIELD_LABEL_CLASS}>Bairro</div>
            <div className="mt-0.5 break-words text-[8px] font-semibold leading-snug text-zinc-900">
              {bairro || '-'}
            </div>
          </div>
          <div>
            <div className={FIELD_LABEL_CLASS}>Município / UF</div>
            <div className="mt-0.5 break-words text-[8px] font-semibold leading-snug text-zinc-900">
              {city || '-'} / {state || '-'}
            </div>
          </div>
          <div>
            <div className={FIELD_LABEL_CLASS}>CEP</div>
            <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{cep}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DacteParties({
  tomadorRole,
  tomadorName,
  tomadorDoc,
  tomadorIE,
  tomadorCity,
  tomadorState,
  tomadorPhone,
  senderName,
  senderDoc,
  senderIE,
  senderStreet,
  senderBairro,
  senderCity,
  senderState,
  senderCep,
  destName,
  destDoc,
  destIE,
  destStreet,
  destBairro,
  destCity,
  destState,
  destCep,
  expedName,
  expedDoc,
  expedIE,
  expedStreet,
  expedCity,
  expedState,
  recebName,
  recebDoc,
  recebIE,
  recebStreet,
  recebCity,
  recebState,
}: DactePartiesProps) {
  const hasExped = expedName !== '-';
  const hasReceb = recebName !== '-';

  return (
    <>
      {/* Remetente e Destinatário lado a lado */}
      <div className="mb-3 grid gap-1.5 md:grid-cols-2">
        <PartyCard
          title="Remetente"
          name={senderName}
          doc={senderDoc}
          ie={senderIE}
          street={senderStreet}
          bairro={senderBairro}
          city={senderCity}
          state={senderState}
          cep={senderCep}
        />
        <PartyCard
          title="Destinatário"
          name={destName}
          doc={destDoc}
          ie={destIE}
          street={destStreet}
          bairro={destBairro}
          city={destCity}
          state={destState}
          cep={destCep}
        />
      </div>

      {/* Expedidor / Recebedor / Tomador */}
      <section className="mb-3 last:mb-0">
        <div className={CARD_CLASS}>
          <div className={CARD_HEADER_CLASS}>
            <span>Expedidor / Recebedor / Tomador</span>
            <span className="font-medium normal-case tracking-normal text-zinc-600">
              Tomador: {formatRole(tomadorRole)}
            </span>
          </div>
          <div className="px-3 py-2.5">
            <div className="text-[8.5px] font-semibold text-zinc-900">
              <span className="text-[6.5px] font-bold uppercase tracking-[0.06em] text-zinc-600">
                Tomador do serviço:{' '}
              </span>
              <span className="uppercase">{tomadorName}</span>{' '}
              <span className="font-medium text-zinc-600">({formatRole(tomadorRole)})</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div>
                <div className={FIELD_LABEL_CLASS}>CNPJ / CPF</div>
                <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{tomadorDoc}</div>
              </div>
              <div>
                <div className={FIELD_LABEL_CLASS}>Inscrição estadual</div>
                <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{tomadorIE}</div>
              </div>
              <div>
                <div className={FIELD_LABEL_CLASS}>Município / UF</div>
                <div className="mt-0.5 break-words text-[8px] font-semibold leading-snug text-zinc-900">
                  {tomadorCity || '-'} / {tomadorState || '-'}
                </div>
              </div>
              <div>
                <div className={FIELD_LABEL_CLASS}>Telefone</div>
                <div className={`${FIELD_VALUE_MONO_CLASS} mt-0.5`}>{tomadorPhone || '-'}</div>
              </div>
            </div>

            {(hasExped || hasReceb) && (
              <div className="mt-2.5 grid gap-2 border-t border-zinc-200 pt-2.5 sm:grid-cols-2">
                <div>
                  <div className="mb-1 text-[7px] font-bold uppercase tracking-[0.07em] text-zinc-700">
                    Expedidor
                  </div>
                  <div className="text-[8.5px] font-semibold uppercase leading-snug text-zinc-900">
                    {expedName}
                  </div>
                  <div className="mt-0.5 text-[7.5px] text-zinc-700">
                    <span className="font-mono">{expedDoc}</span> · IE {expedIE}
                  </div>
                  <div className="mt-0.5 text-[7.5px] leading-snug text-zinc-700">
                    {expedStreet} — {expedCity}/{expedState}
                  </div>
                </div>
                <div>
                  <div className="mb-1 text-[7px] font-bold uppercase tracking-[0.07em] text-zinc-700">
                    Recebedor
                  </div>
                  <div className="text-[8.5px] font-semibold uppercase leading-snug text-zinc-900">
                    {recebName}
                  </div>
                  <div className="mt-0.5 text-[7.5px] text-zinc-700">
                    <span className="font-mono">{recebDoc}</span> · IE {recebIE}
                  </div>
                  <div className="mt-0.5 text-[7.5px] leading-snug text-zinc-700">
                    {recebStreet} — {recebCity}/{recebState}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
