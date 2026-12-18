import {
  DadosHeaderSection,
  DadosPartiesSection,
  DadosBillingSection,
  DadosTaxesSection,
  DadosItemsTable,
} from './dados';

export interface DadosViewProps {
  doc: any;
  theme: string;
  isSearching?: boolean;
}

export function DadosView({ doc, theme, isSearching }: DadosViewProps) {
  const isLight = theme === 'light';

  return (
    <div className="p-5 md:p-6 max-w-5xl mx-auto space-y-4">
      <div className="flex items-end justify-between gap-3 px-0.5">
        <div>
          <h2 className={`text-base font-semibold tracking-tight ${isLight ? 'text-[#09090b]' : 'text-[#fafafa]'}`}>
            Auditoria Tributária
          </h2>
          <p className={`text-[11.5px] mt-0.5 ${isLight ? 'text-[#71717a]' : 'text-[#a1a1aa]'}`}>
            Resumo fiscal, partes, tributos e itens extraídos do XML
          </p>
        </div>
        {doc?.accessKey && (
          <span className="hidden lg:inline mono-num text-[10px] text-[var(--text-muted)] truncate max-w-[260px]">
            {doc.accessKey}
          </span>
        )}
      </div>
      <DadosHeaderSection doc={doc} isLight={isLight} />
      <DadosPartiesSection doc={doc} isLight={isLight} />
      <DadosBillingSection doc={doc} isLight={isLight} />
      <DadosTaxesSection doc={doc} isLight={isLight} />
      <DadosItemsTable items={doc.items} isLight={isLight} isSearching={isSearching} />
    </div>
  );
}
