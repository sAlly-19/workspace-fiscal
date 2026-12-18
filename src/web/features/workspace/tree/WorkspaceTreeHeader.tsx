import React from 'react';
import { FolderPlus, ChevronRight } from 'lucide-react';
import type { FolderNode } from '../../../stores/workspace.store';

export interface WorkspaceTreeHeaderProps {
  currentTheme: string;
  selectedFolderId: string | null;
  breadcrumb: FolderNode[];
  onStartCreateRoot: (e: React.MouseEvent) => void;
  onSelectFolder: (folderId: string | null, name: string) => void;
}

export function WorkspaceTreeHeader({
  currentTheme,
  selectedFolderId,
  breadcrumb,
  onStartCreateRoot,
  onSelectFolder,
}: WorkspaceTreeHeaderProps) {
  const isLight = currentTheme === 'light';
  return (
    <>
      {/* Workspace Header */}
      <div
        className={`h-11 px-3 border-b flex items-center justify-between shrink-0 ${
          isLight ? 'bg-[#fafafa] border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'
        }`}
      >
        <span className={`text-[11.5px] font-medium ${isLight ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}>
          Pastas
        </span>
        <button
          onClick={onStartCreateRoot}
          className={`flex items-center gap-1.5 text-[11px] font-medium px-2 py-1 rounded-md border transition-colors cursor-pointer ${
            isLight
              ? 'text-emerald-700 bg-emerald-500/8 hover:bg-emerald-500/15 border-emerald-500/25'
              : 'text-emerald-400 hover:text-emerald-300 bg-emerald-500/8 hover:bg-emerald-500/15 border-emerald-500/20'
          }`}
          title="Criar nova pasta no topo do workspace"
        >
          <FolderPlus className="w-3.5 h-3.5" />
          Nova pasta
        </button>
      </div>

      {/* Breadcrumb (caminho da pasta atual) */}
      {selectedFolderId && breadcrumb.length > 0 && (
        <div
          className={`px-3 py-1.5 text-[10.5px] flex items-center gap-1 overflow-x-auto whitespace-nowrap shrink-0 border-b ${
            isLight
              ? 'bg-[#f4f4f5] text-[#52525b] border-[#e4e4e7]'
              : 'bg-[#0d0d10] text-[#a1a1aa] border-[#27272a]'
          }`}
          aria-label="Caminho da pasta atual"
        >
          {breadcrumb.map((node, idx) => (
            <React.Fragment key={node.id}>
              {idx > 0 && <ChevronRight className="w-3 h-3 opacity-50 shrink-0" />}
              <button
                onClick={() => onSelectFolder(node.id, node.name)}
                className="hover:underline truncate max-w-[100px] cursor-pointer"
                title={node.name}
              >
                {node.name}
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
    </>
  );
}
