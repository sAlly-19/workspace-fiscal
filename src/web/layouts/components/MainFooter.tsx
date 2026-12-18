import { ClipboardList } from 'lucide-react';
import type { CertificateHealthResult } from '@/core/buscador/domain/types';
import { ModuleStatusBar } from '../../components/ModuleStatusBar';

export interface MainFooterProps {
  currentTheme: string;
  selectedFolderName: string;
  documentsCount: number;
  selectedCount: number;
  onOpenLogs?: () => void;
  certHealth?: Pick<CertificateHealthResult, 'status' | 'message'> | null;
}

export function MainFooter({
  currentTheme,
  selectedFolderName,
  documentsCount,
  selectedCount,
  onOpenLogs,
  certHealth,
}: MainFooterProps) {
  const mutedText = currentTheme === 'light' ? 'text-[#71717a]' : 'text-[#71717a]';
  const strongText = currentTheme === 'light' ? 'text-[#09090b]' : 'text-[#d4d4d8]';

  return (
    <ModuleStatusBar
      certHealth={certHealth}
      rightExtra={
        <>
          <span className={`hidden xl:inline ${mutedText}`}>
            <span className="pd-kbd">↑↓</span> navegar notas
          </span>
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
        </>
      }
    >
      <span className="flex min-w-0 items-center gap-1.5">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
        <span className="shrink-0">Pasta ativa:</span>
        <strong className={`max-w-[180px] truncate font-medium ${strongText}`}>{selectedFolderName}</strong>
      </span>
      <span className="shrink-0 opacity-40">|</span>
      <span className="mono-num shrink-0">
        {documentsCount} {documentsCount === 1 ? 'documento' : 'documentos'}
      </span>
      {selectedCount > 0 && (
        <>
          <span className="shrink-0 opacity-40">|</span>
          <span className="mono-num shrink-0 font-medium text-emerald-700 dark:text-emerald-400">
            {selectedCount} selecionados
          </span>
        </>
      )}
    </ModuleStatusBar>
  );
}
