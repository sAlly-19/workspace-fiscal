import { CARD_CLASS, FIELD_LABEL_CLASS } from '../preview/shared/document-styles';
import { formatRole } from './dacte.helpers';

export interface DacteRouteProps {
  cfop: string;
  natOp: string;
  protocolStr: string;
  startCity: string;
  startState: string;
  endCity: string;
  endState: string;
  tomadorRole?: string;
  serviceType?: string;
}

export function DacteRoute({
  cfop,
  natOp,
  protocolStr,
  startCity,
  startState,
  endCity,
  endState,
  tomadorRole = '0',
  serviceType = 'Normal',
}: DacteRouteProps) {
  const valueClass = 'mt-0.5 text-[9px] font-semibold leading-snug text-zinc-900';

  return (
    <section className="mb-3 last:mb-0">
      <div className={`${CARD_CLASS} text-[8px]`}>
        {/* Tipo do serviço e tomador */}
        <div className="grid grid-cols-2 divide-x divide-zinc-200 border-b border-zinc-200 bg-zinc-50/60">
          <div className="px-3 py-2">
            <div className={FIELD_LABEL_CLASS}>Tipo do serviço</div>
            <div className={valueClass}>{serviceType}</div>
          </div>
          <div className="px-3 py-2">
            <div className={FIELD_LABEL_CLASS}>Tomador do serviço</div>
            <div className={valueClass}>{formatRole(tomadorRole)}</div>
          </div>
        </div>

        {/* Natureza da operação / CFOP e protocolo */}
        <div className="grid grid-cols-[1.4fr_1fr] divide-x divide-zinc-200 border-b border-zinc-200">
          <div className="px-3 py-2">
            <div className={FIELD_LABEL_CLASS}>Natureza da operação / CFOP</div>
            <div className={`${valueClass} uppercase`}>
              {cfop} - {natOp}
            </div>
          </div>
          <div className="px-3 py-2">
            <div className={FIELD_LABEL_CLASS}>Protocolo de autorização de uso</div>
            <div className="mt-0.5 break-all font-mono text-[8.5px] font-semibold leading-snug text-zinc-900">
              {protocolStr}
            </div>
          </div>
        </div>

        {/* Início e fim da prestação */}
        <div className="grid grid-cols-2 divide-x divide-zinc-200">
          <div className="px-3 py-2">
            <div className={FIELD_LABEL_CLASS}>Início da prestação (origem)</div>
            <div className={`${valueClass} uppercase`}>
              {startCity} / {startState}
            </div>
          </div>
          <div className="px-3 py-2">
            <div className={FIELD_LABEL_CLASS}>Término da prestação (destino)</div>
            <div className={`${valueClass} uppercase`}>
              {endCity} / {endState}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
