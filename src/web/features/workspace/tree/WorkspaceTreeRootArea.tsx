import React from 'react';
import { Files, Folder, FolderPlus, Plus, Check, X } from 'lucide-react';

export interface WorkspaceTreeRootAreaProps {
  currentTheme: string;
  selectedFolderId: string | null;
  dragOverFolderId: string | null;
  creatingParentId: string | null | undefined;
  newFolderName: string;
  foldersCount: number;
  totalDocumentsCount?: number;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onSelectAllDocuments: () => void;
  onStartCreateRoot: (e: React.MouseEvent) => void;
  onSaveCreate: () => void;
  onCancelCreate: () => void;
  onChangeNewFolderName: (name: string) => void;
  onDragOver: (e: React.DragEvent, folderId: string | null) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, folderId: string | null) => void;
}

export function WorkspaceTreeRootArea({
  currentTheme,
  selectedFolderId,
  dragOverFolderId,
  creatingParentId,
  newFolderName,
  foldersCount,
  totalDocumentsCount,
  inputRef,
  onSelectAllDocuments,
  onStartCreateRoot,
  onSaveCreate,
  onCancelCreate,
  onChangeNewFolderName,
  onDragOver,
  onDragLeave,
  onDrop,
}: WorkspaceTreeRootAreaProps) {
  const isLight = currentTheme === 'light';
  const isSelected = selectedFolderId === null;

  return (
    <>
      {/* Root 'Todos os Documentos' Option */}
      <div
        onClick={onSelectAllDocuments}
        onDragOver={(e) => onDragOver(e, null)}
        onDragLeave={onDragLeave}
        onDrop={(e) => onDrop(e, null)}
        className={`group flex items-center justify-between px-2.5 py-[7px] rounded-md cursor-pointer text-[11.5px] transition-colors border ${
          isSelected
            ? isLight
              ? 'bg-emerald-500/8 text-emerald-800 font-medium border-emerald-500/25'
              : 'bg-emerald-500/10 text-emerald-300 font-medium border-emerald-500/20'
            : dragOverFolderId === 'root'
            ? isLight
              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-800'
              : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
            : isLight
            ? 'text-[#3f3f46] hover:bg-[#e4e4e7] hover:text-[#09090b] border-transparent'
            : 'text-[#d4d4d8] hover:bg-[#18181b] hover:text-white border-transparent'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Files className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-emerald-400' : isLight ? 'text-[#71717a]' : 'text-[#71717a]'}`} />
          <span className="truncate">Todos os Documentos</span>
        </div>
        {typeof totalDocumentsCount === 'number' && totalDocumentsCount > 0 && (
          <span
            className={`mono-num text-[10px] px-1.5 py-px rounded shrink-0 ${
              isSelected
                ? 'bg-emerald-500/15 text-emerald-300'
                : isLight
                ? 'bg-[#e4e4e7] text-[#71717a]'
                : 'bg-[#27272a] text-[#a1a1aa]'
            }`}
          >
            {totalDocumentsCount.toLocaleString('pt-BR')}
          </span>
        )}
      </div>

      <div className={`my-1.5 border-t ${isLight ? 'border-[#e4e4e7]' : 'border-[#27272a]'}`} />

      {/* Root level creation input if active */}
      {creatingParentId === null && (
        <div className="py-1 px-1 flex items-center gap-1.5 text-xs">
          <Folder className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Ex: Empresa ABC, 2026, Saída..."
            value={newFolderName}
            onChange={(e) => onChangeNewFolderName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSaveCreate();
              if (e.key === 'Escape') onCancelCreate();
            }}
            className={`flex-1 rounded px-2 py-1 text-xs outline-none border ${
              isLight
                ? 'bg-white border-emerald-500/60 text-[#09090b]'
                : 'bg-[#18181b] border-emerald-500/50 text-white'
            }`}
          />
          <button onClick={onSaveCreate} className="p-1 rounded hover:text-emerald-400 cursor-pointer" aria-label="Salvar pasta">
            <Check className="w-3.5 h-3.5" />
          </button>
          <button onClick={onCancelCreate} className="p-1 rounded hover:text-red-400 cursor-pointer" aria-label="Cancelar">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Empty tree state */}
      {foldersCount === 0 && creatingParentId === undefined && (
        <div className="py-8 px-4 text-center">
          <FolderPlus className={`w-7 h-7 mx-auto mb-2 opacity-50 ${isLight ? 'text-[#a1a1aa]' : 'text-[#52525b]'}`} />
          <p className={`text-xs font-medium ${isLight ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}>
            Nenhuma pasta criada
          </p>
          <p className={`text-[10.5px] mt-1 leading-relaxed ${isLight ? 'text-[#71717a]' : 'text-[#71717a]'}`}>
            Crie pastas livres para organizar empresas, anos, meses ou operações.
          </p>
          <button
            onClick={onStartCreateRoot}
            className={`mt-3 px-3 py-1.5 border text-[11px] font-medium rounded-md transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
              isLight
                ? 'bg-white hover:bg-emerald-500/8 hover:border-emerald-500/40 border-[#d4d4d8] text-[#3f3f46]'
                : 'bg-[#18181b] hover:bg-emerald-500/10 hover:border-emerald-500/30 border-[#27272a] text-[#d4d4d8]'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            Criar primeira pasta
          </button>
        </div>
      )}
    </>
  );
}
