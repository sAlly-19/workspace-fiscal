import { ClipboardList } from 'lucide-react';
import { CURRENT_APP_VERSION } from '../../components/whats-new/whatsNewData';

export interface MainFooterProps {
  currentTheme: string;
  selectedFolderName: string;
  documentsCount: number;
  selectedCount: number;
  onOpenLogs?: () => void;
}

export function MainFooter({
  currentTheme,
  selectedFolderName,
  documentsCount,
  selectedCount,
  onOpenLogs,
}: MainFooterProps) {
  const mutedText = currentTheme === 'light' ? 'text-[#71717a]' : 'text-[#71717a]';
  const strongText = currentTheme === 'light' ? 'text-[#09090b]' : 'text-[#d4d4d8]';

  return (
    <footer
      className={`h-6 border-t flex items-center px-3.5 justify-between text-[10.5px] z-20 shrink-0 print:hidden gap-3 ${
        currentTheme === 'light'
          ? 'bg-white border-[#e4e4e7] text-[#71717a]'
          : 'bg-[#09090b] border-[#27272a] text-[#71717a]'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="flex items-center gap-1.5 min-w-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
          <span className="shrink-0">Pasta ativa:</span>
          <strong className={`font-medium truncate max-w-[180px] ${strongText}`}>{selectedFolderName}</strong>
        </span>
        <span className="opacity-40 shrink-0">|</span>
        <span className="mono-num shrink-0">
          {documentsCount} {documentsCount === 1 ? 'documento' : 'documentos'}
        </span>
        {selectedCount > 0 && (
          <>
            <span className="opacity-40 shrink-0">|</span>
            <span className="mono-num text-emerald-400 font-medium shrink-0">{selectedCount} selecionados</span>
          </>
        )}
        <span className="hidden lg:inline opacity-40 shrink-0">|</span>
        <span className="hidden lg:inline shrink-0">SQLite WAL ativo</span>
      </div>
      <div className="flex items-center gap-2.5 shrink-0">
        <span className={`hidden xl:inline ${mutedText}`}>
          <span className="pd-kbd">↑↓</span> navegar notas
        </span>
        <span className="hidden sm:inline opacity-40">|</span>
        {onOpenLogs && (
          <button
            type="button"
            onClick={onOpenLogs}
            className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
              currentTheme === 'light' ? 'hover:text-[#09090b]' : 'hover:text-[#fafafa]'
            }`}
            title="Abrir registros de atividade"
          >
            <ClipboardList className="w-3 h-3" />
            <span>Logs</span>
          </button>
        )}
        <span className="opacity-40">|</span>
        <span className="mono-num">v{CURRENT_APP_VERSION}</span>
      </div>
    </footer>
  );
}
