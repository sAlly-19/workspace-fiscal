import { DocSection } from '../shared/DocSection';
import { CARD_CLASS } from '../shared/document-styles';

export interface DanfeAdditionalInfoProps {
  additionalInfo?: string;
  fiscoInfo?: string;
}

export function DanfeAdditionalInfo({ additionalInfo, fiscoInfo }: DanfeAdditionalInfoProps) {
  return (
    <DocSection title="Dados adicionais / informações complementares">
      <div className={`${CARD_CLASS} flex min-h-[54px] flex-col sm:flex-row`}>
        <div className="flex-1 border-b border-zinc-200 px-3 py-2.5 sm:border-b-0 sm:border-r">
          <div className="mb-1 text-[6.5px] font-bold uppercase tracking-[0.08em] text-zinc-600">
            Informações complementares
          </div>
          <div className="whitespace-pre-line text-[8.5px] leading-relaxed text-zinc-800">
            {additionalInfo || 'Documento emitido em conformidade com o padrão nacional da SEFAZ.'}
          </div>
        </div>
        <div className="w-full px-3 py-2.5 sm:w-[35%]">
          <div className="mb-1 text-[6.5px] font-bold uppercase tracking-[0.08em] text-zinc-600">
            Reservado ao fisco
          </div>
          <div className="whitespace-pre-line text-[8.5px] leading-relaxed text-zinc-800">
            {fiscoInfo || '—'}
          </div>
        </div>
      </div>
    </DocSection>
  );
}
