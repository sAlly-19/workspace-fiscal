import { readFileSync } from 'node:fs';
import path from 'node:path';
import { FileText } from 'lucide-react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DANFE_BATCH_CLIENT_SCRIPT } from '../../core/danfe/renderers/danfe-batch.script';
import type { documents } from '../../db/schema';
import { DanfeView } from '../../web/features/documents/preview/DanfeView';
import { enrichDocumentFromXml } from './document-enricher.service';

type PrintDocument = typeof documents.$inferSelect;

export function resolvePrintStylesheet(webRoot: string, isDevelopment: boolean): string | undefined {
  if (isDevelopment) return '/src/web/index.css?direct';
  try {
    const index = readFileSync(path.join(webRoot, 'index.html'), 'utf8');
    const asset = index.match(/href="\.?\/(assets\/[\w.-]+\.css)"/)?.[1];
    return asset ? `/${asset}` : undefined;
  } catch {
    return undefined;
  }
}

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const printStyles = `
  .fiscal-print { min-height: 100vh; background: var(--preview-canvas-bg, #111114); color: var(--text-primary, #fafafa); }
  .fiscal-print.theme-light { background: var(--preview-canvas-bg, #f4f4f5); color: var(--text-primary, #18181b); }
  .fiscal-print .print-toolbar { position: sticky; top: 0; z-index: 10; }
  .fiscal-print .print-document { margin: 0 auto; }
  @media print {
    @page { size: A4 portrait; margin: 8mm; }
    .fiscal-print { background: white !important; width: 100%; }
    .fiscal-print .print-toolbar { display: none !important; }
    #danfe-pages-container { zoom: 1 !important; max-width: none !important; }
    .print-document + .print-document { break-before: page; }
    .print-document { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    .print-document .overflow-x-auto { overflow: visible !important; }
    .print-document table { min-width: 0 !important; }
    .print-document tr { break-inside: avoid; }
  }
`;
const toolbarButton = 'cursor-pointer rounded-lg border border-[var(--border-app)] bg-[var(--surface-input)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--surface-hover)]';

export async function renderDocumentPrint(
  documents: PrintDocument[],
  requestedTheme: unknown,
  stylesheet?: string
): Promise<string> {
  const theme = requestedTheme === 'light' ? 'light' : 'dark';
  const fiscalDocuments: PrintDocument[] = [];
  // Lê os XMLs em ordem e limita a concorrência no armazenamento local durante a impressão de lotes.
  for (const document of documents) {
    fiscalDocuments.push(await enrichDocumentFromXml(document));
  }
  const total = fiscalDocuments.reduce((sum, doc) => sum + (Number(doc.totalAmount) || 0), 0);

  return '<!DOCTYPE html>' + renderToStaticMarkup(
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="referrer" content="no-referrer" />
        <title>Exportação de Documentos Fiscais</title>
        {stylesheet && <link rel="stylesheet" href={stylesheet} />}
        <style>{printStyles}</style>
      </head>
      <body className={`theme-${theme} fiscal-print`}>
        <header className="print-toolbar no-print flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-app)] bg-[var(--bg-card)] px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-500/15 p-2 text-emerald-600 dark:text-emerald-400"><FileText size={18} aria-hidden="true" /></div>
            <div>
              <h1 className="text-sm font-semibold">Exportação de Documentos Fiscais</h1>
              <p className="text-xs text-[var(--text-secondary)]">
                {fiscalDocuments.length} {fiscalDocuments.length === 1 ? 'documento' : 'documentos'} · <span className="mono-num">{money.format(total)}</span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" id="btnZoomOut" className={toolbarButton} aria-label="Diminuir zoom">−</button>
            <button type="button" id="zoomLabel" className={`${toolbarButton} mono-num`} title="Restaurar zoom">100%</button>
            <button type="button" id="btnZoomIn" className={toolbarButton} aria-label="Aumentar zoom">+</button>
            <button type="button" id="btnZoomFit" className={toolbarButton}>Ajustar</button>
            <button type="button" id="btnPrint" className="cursor-pointer rounded-lg bg-[#10B981] px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400">Imprimir / salvar PDF</button>
            <button type="button" id="btnClose" className={toolbarButton}>Fechar</button>
          </div>
        </header>
        <main id="danfe-pages-container" className="mx-auto max-w-[914px]">
          {fiscalDocuments.map((doc) => (
            <section key={doc.id} className="print-document">
              <DanfeView doc={doc} theme={theme} />
            </section>
          ))}
        </main>
        <script dangerouslySetInnerHTML={{ __html: DANFE_BATCH_CLIENT_SCRIPT + `
          document.getElementById('btnPrint').addEventListener('click', () => window.print());
          document.getElementById('btnClose').addEventListener('click', () => window.close());
        ` }} />
      </body>
    </html>
  );
}
