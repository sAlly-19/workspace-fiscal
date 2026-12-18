import { formatCnpjCpf } from '../../../../../core/danfe';
import { CARD_CLASS, CARD_HEADER_CLASS, FIELD_LABEL_CLASS, NUMERIC_CLASS } from '../shared/document-styles';
import { formatNumberBr } from '../shared/document-formatters';

export interface DanfeTransportProps {
  transport?: any;
  transpMod: string;
}

function TransportField({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0 px-2.5 py-1.5">
      <div className={FIELD_LABEL_CLASS}>{label}</div>
      <div
        className={`mt-0.5 break-words text-[8.5px] font-semibold leading-snug text-zinc-900 ${
          mono ? 'font-mono text-[8px]' : ''
        }`}
      >
        {value || '-'}
      </div>
    </div>
  );
}

export function DanfeTransport({ transport = {}, transpMod }: DanfeTransportProps) {
  const t = transport || {};
  const hasGrossWeight = t.grossWeight !== undefined && t.grossWeight !== null;
  const hasNetWeight = t.netWeight !== undefined && t.netWeight !== null;

  return (
    <div className="mb-3 grid gap-1.5 md:grid-cols-[1.65fr_1fr]">
      <section>
        <h3 className="mb-1.5 text-[9px] font-bold uppercase leading-none tracking-[0.09em] text-zinc-900">
          Transportador
        </h3>
        <div className={CARD_CLASS}>
          <div className={`${CARD_HEADER_CLASS} justify-between`}>
            <span>Dados do transportador</span>
            <span className="font-medium normal-case tracking-normal text-zinc-600">Frete: {transpMod}</span>
          </div>
          <div className="grid grid-cols-12 divide-y divide-zinc-200">
            <div className="col-span-8 border-r border-zinc-200">
              <TransportField label="Nome / Razão social" value={String(t.name || '')} />
            </div>
            <div className="col-span-4">
              <TransportField label="CNPJ / CPF" value={formatCnpjCpf(t.document)} mono />
            </div>
            <div className="col-span-7 border-r border-zinc-200">
              <TransportField label="Endereço" value={String(t.address || '')} />
            </div>
            <div className="col-span-3 border-r border-zinc-200">
              <TransportField label="Município" value={String(t.city || '')} />
            </div>
            <div className="col-span-2">
              <TransportField label="UF" value={String(t.state || '')} />
            </div>
            <div className="col-span-4 border-r border-zinc-200">
              <TransportField label="Código ANTT" value={String(t.anttCode || '')} mono />
            </div>
            <div className="col-span-4 border-r border-zinc-200">
              <TransportField label="Placa do veículo" value={String(t.vehiclePlate || '')} mono />
            </div>
            <div className="col-span-4">
              <TransportField label="Inscrição estadual" value={String(t.ie || '')} mono />
            </div>
          </div>
        </div>
      </section>

      <section>
        <h3 className="mb-1.5 text-[9px] font-bold uppercase leading-none tracking-[0.09em] text-zinc-900">
          Volumes transportados
        </h3>
        <div className={`${CARD_CLASS} h-[calc(100%-1.3rem)]`}>
          <div className={CARD_HEADER_CLASS}>
            <span>Quantidade e pesos</span>
          </div>
          <div className="grid grid-cols-2 divide-y divide-zinc-200">
            <div className="border-r border-zinc-200">
              <TransportField label="Quantidade" value={String(t.volumeQuantity ?? '-')} />
            </div>
            <div>
              <TransportField label="Espécie" value={String(t.volumeSpecies || '')} />
            </div>
            <div className="border-r border-zinc-200">
              <TransportField label="Marca" value={String(t.volumeBrand || '')} />
            </div>
            <div>
              <TransportField label="Numeração" value={String(t.volumeNumber || '')} />
            </div>
            <div className="border-r border-zinc-200">
              <div className="px-2.5 py-1.5">
                <div className={FIELD_LABEL_CLASS}>Peso bruto (kg)</div>
                <div className={`mt-0.5 text-[8.5px] font-semibold leading-snug text-zinc-900 ${NUMERIC_CLASS}`}>
                  {hasGrossWeight ? formatNumberBr(t.grossWeight, 3, 3) : '-'}
                </div>
              </div>
            </div>
            <div>
              <div className="px-2.5 py-1.5">
                <div className={FIELD_LABEL_CLASS}>Peso líquido (kg)</div>
                <div className={`mt-0.5 text-[8.5px] font-semibold leading-snug text-zinc-900 ${NUMERIC_CLASS}`}>
                  {hasNetWeight ? formatNumberBr(t.netWeight, 3, 3) : '-'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
