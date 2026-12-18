import React from 'react';
import {
  LayoutTemplate,
  Copy,
  Database,
  Download,
  AlertTriangle,
  Trash2,
} from 'lucide-react';
import { AppSettings, DocumentItem, FolderNode } from '../../stores/workspace.store';
import { countUnidentifiedDocuments } from '../../features/documents/workspace/unidentified-documents.utils';

export interface DedupePolicy {
  policy: 'IGNORE' | 'OVERWRITE' | 'CREATE_VERSION';
  updatedAt: string | null;
}

interface NfViewSettingsTabProps {
  isLight: boolean;
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  dedupePolicy: DedupePolicy | null;
  saveDedupePolicy: (policy: DedupePolicy['policy']) => Promise<void>;
  dedupeSaving: boolean;
  documents: DocumentItem[];
  folders: FolderNode[];
  exportCsv: () => void;
  onOpenResetConfirm: () => void;
}

export function NfViewSettingsTab({
  isLight,
  settings,
  updateSettings,
  dedupePolicy,
  saveDedupePolicy,
  dedupeSaving,
  documents,
  folders,
  exportCsv,
  onOpenResetConfirm,
}: NfViewSettingsTabProps) {
  const unidentifiedCount = countUnidentifiedDocuments(documents);

  return (
    <div className="space-y-6">
      {/* 1. Preferências do DANFE */}
      <div>
        <div className={`flex items-center gap-2 mb-3 font-semibold text-xs ${isLight ? 'text-[#09090b]' : 'text-white'}`}>
          <LayoutTemplate className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Layout e emissão do DANFE</span>
        </div>

        <div
          className={`space-y-3 rounded-xl p-4 border ${
            isLight ? 'bg-[#fafafa] border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'
          }`}
        >
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <div className={`font-semibold ${isLight ? 'text-[#09090b]' : 'text-white'}`}>Exibir canhoto de recebimento</div>
              <div className={`text-[11px] ${isLight ? 'text-[#71717a]' : 'text-[#71717a]'}`}>
                Inclui a seção de canhoto e assinatura no topo da página ao imprimir
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.showReceiptStub}
              onChange={(e) => updateSettings({ showReceiptStub: e.target.checked })}
              className="w-4 h-4 rounded border-[#3f3f46] accent-emerald-500 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer pt-2.5 border-t border-white/10">
            <div>
              <div className={`font-semibold ${isLight ? 'text-[#09090b]' : 'text-white'}`}>Abrir diálogo de impressão automaticamente</div>
              <div className={`text-[11px] ${isLight ? 'text-[#71717a]' : 'text-[#71717a]'}`}>
                Dispara o comando de impressão do sistema imediatamente ao visualizar um documento
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.autoOpenPrint}
              onChange={(e) => updateSettings({ autoOpenPrint: e.target.checked })}
              className="w-4 h-4 rounded border-[#3f3f46] accent-emerald-500 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer pt-2.5 border-t border-white/10">
            <div>
              <div className={`font-semibold ${isLight ? 'text-[#09090b]' : 'text-white'}`}>
                Ocultar documentos não identificados (S/N)
              </div>
              <div className={`text-[11px] ${isLight ? 'text-[#71717a]' : 'text-[#71717a]'}`}>
                Oculta da listagem eventos fiscais, cancelamentos, inutilizações ou arquivos sem número e emitente (S/N e R$ 0,00).
                {unidentifiedCount > 0 && (
                  <span className="block mt-0.5 text-amber-500 font-medium">
                    {unidentifiedCount} documento(s) com este perfil detectado(s) no banco.
                  </span>
                )}
              </div>
            </div>
            <input
              type="checkbox"
              checked={Boolean(settings.hideUnidentifiedDocs)}
              onChange={(e) => updateSettings({ hideUnidentifiedDocs: e.target.checked })}
              className="w-4 h-4 rounded border-[#3f3f46] accent-emerald-500 cursor-pointer"
            />
          </label>

          <div
            className={`pt-2.5 border-t flex items-center justify-between ${
              isLight ? 'border-[#e4e4e7]' : 'border-white/10'
            }`}
          >
            <div>
              <div className={`font-semibold ${isLight ? 'text-[#09090b]' : 'text-white'}`}>Formato padrão de folha</div>
              <div className={`text-[11px] ${isLight ? 'text-[#71717a]' : 'text-[#71717a]'}`}>Dimensão recomendada para emissão</div>
            </div>
            <select
              value={settings.defaultFormat}
              onChange={(e) => updateSettings({ defaultFormat: e.target.value as 'A4' | 'A5' })}
              className={`text-xs rounded-md px-2.5 py-1 focus:outline-none focus:border-emerald-500 border cursor-pointer ${
                isLight
                  ? 'bg-white border-[#d4d4d8] text-[#09090b]'
                  : 'bg-[#18181b] border-[#3f3f46] text-white'
              }`}
            >
              <option value="A4" className="bg-[#18181b] text-white">A4 Retrato (210 x 297 mm)</option>
              <option value="A5" className="bg-[#18181b] text-white">A5 Paisagem</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. Política de Deduplicação */}
      <div>
        <div className={`flex items-center gap-2 mb-3 font-semibold text-xs ${isLight ? 'text-[#09090b]' : 'text-white'}`}>
          <Copy className="w-4 h-4 text-amber-400" />
          <span>Política de deduplicação na importação</span>
        </div>

        <div
          className={`rounded-xl p-4 space-y-3 border ${
            isLight ? 'bg-[#fafafa] border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'
          }`}
        >
          <p className={`text-[11px] leading-relaxed ${isLight ? 'text-[#71717a]' : 'text-[#a1a1aa]'}`}>
            Define a ação automática quando você importa um XML cuja chave de acesso já existe no banco.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(['IGNORE', 'OVERWRITE', 'CREATE_VERSION'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => saveDedupePolicy(p)}
                disabled={dedupeSaving || dedupePolicy?.policy === p}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer disabled:cursor-not-allowed ${
                  dedupePolicy?.policy === p
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 shadow-sm ring-1 ring-emerald-500/30'
                    : isLight
                      ? 'border-[#d4d4d8] bg-white text-[#52525b] hover:border-blue-400 hover:text-blue-700'
                      : 'border-[#27272a] bg-[#18181b] text-[#a1a1aa] hover:border-emerald-500/60 hover:text-white'
                }`}
              >
                {p === 'IGNORE' && 'Ignorar'}
                {p === 'OVERWRITE' && 'Sobrescrever'}
                {p === 'CREATE_VERSION' && 'Versionar'}
              </button>
            ))}
          </div>
          <p className={`text-[10px] ${isLight ? 'text-[#71717a]' : 'text-[#71717a]'}`}>
            Atual: <strong className="font-mono">{dedupePolicy?.policy ?? 'IGNORE'}</strong>
            {dedupePolicy?.updatedAt && (
              <> · salvo em {new Date(dedupePolicy.updatedAt).toLocaleString('pt-BR')}</>
            )}
          </p>
        </div>
      </div>

      {/* 3. Armazenamento e Estatísticas do NF View */}
      <div>
        <div className={`flex items-center gap-2 mb-3 font-semibold text-xs ${isLight ? 'text-[#09090b]' : 'text-white'}`}>
          <Database className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Estatísticas de documentos</span>
        </div>

        <div
          className={`rounded-xl p-4 space-y-3 border ${
            isLight ? 'bg-[#fafafa] border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <span className={isLight ? 'text-[#71717a]' : 'text-[#a1a1aa]'}>Total de documentos no banco</span>
              <div className={`font-medium mt-0.5 ${isLight ? 'text-[#09090b]' : 'text-white'}`}>
                <strong className="text-emerald-700 dark:text-emerald-400">{documents.length}</strong> documentos carregados em <strong className="text-emerald-700 dark:text-emerald-400">{folders.length}</strong> pastas
              </div>
            </div>
            <button
              onClick={exportCsv}
              disabled={documents.length === 0}
              className={`px-3 py-1.5 border rounded-md font-medium text-xs flex items-center gap-1.5 transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${
                isLight
                  ? 'bg-white hover:bg-[#e4e4e7] text-[#09090b] border-[#d4d4d8]'
                  : 'bg-[#18181b] hover:bg-[#27272a] text-white border-[#3f3f46]'
              }`}
            >
              <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Exportar lista (CSV)
            </button>
          </div>
        </div>
      </div>

      {/* 4. Zona de Limpeza de Documentos */}
      <div>
        <div className="flex items-center gap-2 mb-3 text-red-400 font-semibold text-xs">
          <AlertTriangle className="w-4 h-4" />
          <span>Zona de limpeza (reset do módulo NF View)</span>
        </div>

        <div
          className={`border rounded-xl p-4 flex items-center justify-between gap-4 ${
            isLight ? 'bg-red-50 border-red-200' : 'bg-red-500/10 border-red-500/30'
          }`}
        >
          <div>
            <div className={`font-semibold ${isLight ? 'text-red-900' : 'text-red-200'}`}>Limpar documentos do NF View</div>
            <div className={`text-[11px] mt-0.5 ${isLight ? 'text-red-700' : 'text-red-200/80'}`}>
              Apaga exclusivamente todos os documentos fiscais (XML/PDF), pastas e histórico de importações. Seus dados de depreciação serão preservados.
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenResetConfirm}
            className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 active:scale-95 text-white font-semibold text-xs rounded-lg shadow-md flex items-center gap-1.5 shrink-0 transition-all cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Limpar notas
          </button>
        </div>
      </div>
    </div>
  );
}

