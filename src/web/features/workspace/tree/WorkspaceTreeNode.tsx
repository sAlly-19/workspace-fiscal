import React from 'react';
import {
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  MoreVertical,
  Edit2,
  Trash2,
  FolderPlus,
  Upload,
  Check,
  X,
  FolderSync,
  Loader2,
} from 'lucide-react';
import { useWorkspaceStore, type FolderNode } from '../../../stores/workspace.store';

export interface WorkspaceTreeNodeProps {
  node: FolderNode;
  depth?: number;
  currentTheme: string;
  selectedFolderId: string | null;
  expandedFolderIds: Record<string, boolean>;
  editingFolderId: string | null;
  editingName: string;
  creatingParentId: string | null | undefined;
  newFolderName: string;
  activeMenuId: string | null;
  dragOverFolderId: string | null;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onSelectFolder: (folderId: string, name: string) => void;
  onToggleExpand: (folderId: string) => void;
  onStartCreate: (parentId: string | null, e?: React.MouseEvent) => void;
  onSaveCreate: () => void;
  onCancelCreate: () => void;
  onChangeNewFolderName: (name: string) => void;
  onStartEdit: (folder: FolderNode, e: React.MouseEvent) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onChangeEditingName: (name: string) => void;
  onRequestDelete: (folder: FolderNode, e: React.MouseEvent) => void;
  onToggleMenu: (folderId: string) => void;
  onCloseMenu: () => void;
  onDragOver: (e: React.DragEvent, folderId: string | null) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, folderId: string | null) => void;
  onImportToFolder?: (folderId: string | null) => void;
  onConfigureWatch?: (folder: FolderNode) => void;
  onTransferFolder?: (folder: FolderNode) => void;
}

export const WorkspaceTreeNode = React.memo(function WorkspaceTreeNode({
  node,
  depth = 0,
  currentTheme,
  selectedFolderId,
  expandedFolderIds,
  editingFolderId,
  editingName,
  creatingParentId,
  newFolderName,
  activeMenuId,
  dragOverFolderId,
  inputRef,
  onSelectFolder,
  onToggleExpand,
  onStartCreate,
  onSaveCreate,
  onCancelCreate,
  onChangeNewFolderName,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onChangeEditingName,
  onRequestDelete,
  onToggleMenu,
  onCloseMenu,
  onDragOver,
  onDragLeave,
  onDrop,
  onImportToFolder,
  onConfigureWatch,
  onTransferFolder,
}: WorkspaceTreeNodeProps) {
  const syncProgress = useWorkspaceStore((s) => s.folderSyncProgress[node.id]);
  const isSyncing = Boolean(syncProgress?.isSyncing);
  const isLight = currentTheme === 'light';

  const isExpanded = !!expandedFolderIds[node.id];
  const isSelected = selectedFolderId === node.id;
  const hasChildren = node.children && node.children.length > 0;
  const isEditing = editingFolderId === node.id;
  const isCreatingHere = creatingParentId === node.id;
  const isDragTarget = dragOverFolderId === node.id;
  const [showLinkPopover, setShowLinkPopover] = React.useState(false);

  const menuItemClass = `w-full px-3 py-1.5 text-left flex items-center gap-2 transition-colors cursor-pointer ${
    isLight
      ? 'hover:bg-emerald-500/8 hover:text-emerald-800 text-[#3f3f46]'
      : 'hover:bg-emerald-500/10 hover:text-emerald-300 text-[#d4d4d8]'
  }`;

  return (
    <div className="select-none">
      {/* Folder Item Bar */}
      <div
        onClick={() => onSelectFolder(node.id, node.name)}
        onDragOver={(e) => onDragOver(e, node.id)}
        onDragLeave={onDragLeave}
        onDrop={(e) => onDrop(e, node.id)}
        style={{ paddingLeft: `${Math.max(8, depth * 14 + 8)}px` }}
        className={`group flex items-center justify-between py-[7px] pr-2 rounded-md cursor-pointer text-[11.5px] transition-colors relative border ${
          isSelected
            ? isLight
              ? 'bg-emerald-500/8 text-emerald-800 font-medium border-emerald-500/25'
              : 'bg-emerald-500/10 text-emerald-300 font-medium border-emerald-500/20'
            : isDragTarget
            ? isLight
              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-800'
              : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
            : isLight
            ? 'text-[#3f3f46] hover:bg-[#e4e4e7] hover:text-[#09090b] border-transparent'
            : 'text-[#d4d4d8] hover:bg-[#18181b] hover:text-white border-transparent'
        }`}
      >
        {/* Left: Expand Chevron + Folder Icon + Name */}
        <div className="flex items-center gap-1.5 flex-1 min-w-0 pr-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(node.id);
            }}
            className={`w-4 h-4 flex items-center justify-center rounded hover:bg-black/10 ${
              hasChildren ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            aria-label={isExpanded ? 'Recolher pasta' : 'Expandir pasta'}
          >
            {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>

          {isSyncing ? (
            <span
              title={`Sincronizando arquivos... (${(node.documentCount || 0) + (syncProgress?.importedCount || 0)} importados)`}
              className="inline-flex shrink-0 items-center justify-center"
            >
              <Loader2
                data-testid={`sync-spinner-${node.id}`}
                className={`w-3.5 h-3.5 shrink-0 animate-spin ${isSelected ? 'text-emerald-400' : 'text-emerald-400'}`}
              />
            </span>
          ) : isExpanded ? (
            <FolderOpen className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-emerald-400' : 'text-emerald-400/80'}`} />
          ) : (
            <Folder className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-emerald-400' : 'text-amber-400/80'}`} />
          )}

          {isEditing ? (
            <div className="flex items-center gap-1 flex-1" onClick={(e) => e.stopPropagation()}>
              <input
                type="text"
                value={editingName}
                onChange={(e) => onChangeEditingName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSaveEdit();
                  if (e.key === 'Escape') onCancelEdit();
                }}
                autoFocus
                className={`w-full px-1.5 py-0.5 rounded text-xs outline-none border ${
                  isLight
                    ? 'bg-white border-emerald-500/60 text-[#09090b]'
                    : 'bg-[#09090b] border-emerald-500/50 text-white'
                }`}
              />
              <button onClick={onSaveEdit} className="p-0.5 hover:text-emerald-400 cursor-pointer" aria-label="Salvar nome">
                <Check className="w-3.5 h-3.5" />
              </button>
              <button onClick={onCancelEdit} className="p-0.5 hover:text-red-400 cursor-pointer" aria-label="Cancelar">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <>
              <span className="truncate flex-1 tracking-tight" title={node.name}>
                {node.name}
              </span>
              {depth === 0 && !node.companyId && onTransferFolder && (
                <div className="group/link relative shrink-0" onClick={(event) => event.stopPropagation()}
                  onMouseLeave={() => setShowLinkPopover(false)} onKeyDown={(event) => {
                    if (event.key === 'Escape') setShowLinkPopover(false);
                  }}>
                  <button type="button" aria-label={`Pasta sem vínculo: ${node.name}`} aria-expanded={showLinkPopover}
                    className="grid h-4 w-4 cursor-pointer place-items-center rounded-full border border-amber-500/60 text-[10px] font-bold text-amber-700 dark:text-amber-400"
                    onClick={() => setShowLinkPopover((open) => !open)}>!</button>
                  <div className={`absolute right-0 top-full z-40 w-36 rounded-lg border border-[var(--border-app)] bg-[var(--bg-card)] p-2 text-[11px] leading-normal text-[var(--text-secondary)] shadow-lg ${showLinkPopover ? 'block' : 'hidden group-hover/link:block'}`}>
                    <p>Pasta sem empresa vinculada.</p>
                    <button type="button" className="mt-1 cursor-pointer font-semibold text-[var(--primary)] hover:underline"
                      onClick={() => {
                        setShowLinkPopover(false);
                        onTransferFolder(node);
                      }}>Vincular pasta</button>
                  </div>
                </div>
              )}
              {node.watchMode && node.watchMode !== 'off' && !isSyncing ? (
                <span
                  data-testid={`watch-indicator-${node.id}`}
                  title={`Monitoramento ativo (Solicitar confirmação)${node.watchPath ? `: ${node.watchPath}` : ''}`}
                  className="inline-flex items-center justify-center p-0.5 rounded shrink-0 text-amber-400"
                >
                  <FolderSync className="w-3.5 h-3.5" />
                </span>
              ) : null}
            </>
          )}
        </div>

        {/* Right: Badge / Action Controls */}
        {!isEditing && (
          <div className="flex items-center gap-1 shrink-0">
            {isSyncing ? (
              <span
                data-testid={`sync-badge-${node.id}`}
                title={`Sincronizando: ${(node.documentCount || 0) + (syncProgress?.importedCount || 0)} arquivos importados`}
                className={`mono-num text-[10px] px-1.5 py-px rounded font-medium transition-all ${
                  isSelected
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : isLight
                    ? 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/25'
                    : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                }`}
              >
                {(node.documentCount || 0) + (syncProgress?.importedCount || 0)}
              </span>
            ) : node.documentCount !== undefined && node.documentCount > 0 ? (
              <span
                className={`mono-num text-[10px] px-1.5 py-px rounded font-medium tabular-nums ${
                  isSelected
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : isLight
                    ? 'bg-[#e4e4e7] text-[#71717a]'
                    : 'bg-[#27272a] text-[#a1a1aa]'
                }`}
              >
                {node.documentCount.toLocaleString('pt-BR')}
              </span>
            ) : null}

            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleMenu(node.id);
                }}
                className={`p-1 rounded opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-black/10 transition-opacity cursor-pointer ${
                  activeMenuId === node.id ? 'opacity-100' : ''
                }`}
                title="Opções da pasta"
                aria-label={`Opções da pasta ${node.name}`}
              >
                <MoreVertical className="w-3.5 h-3.5" />
              </button>

              {activeMenuId === node.id && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCloseMenu();
                    }}
                  />
                  <div
                    className={`absolute right-0 top-6 z-40 w-52 rounded-xl shadow-2xl shadow-black/30 py-1 text-[11.5px] border ${
                      isLight
                        ? 'bg-white border-[#d4d4d8] text-[#09090b]'
                        : 'bg-[#18181b] border-[#3f3f46] text-[#fafafa]'
                    }`}
                  >
                    <button onClick={(e) => onStartCreate(node.id, e)} className={menuItemClass}>
                      <FolderPlus className="w-3.5 h-3.5 text-emerald-400" />
                      Nova subpasta
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCloseMenu();
                        onImportToFolder?.(node.id);
                      }}
                      className={menuItemClass}
                    >
                      <Upload className="w-3.5 h-3.5 text-emerald-400" />
                      Importar XML aqui
                    </button>
                    <button onClick={(e) => onStartEdit(node, e)} className={menuItemClass}>
                      <Edit2 className="w-3.5 h-3.5 text-amber-400" />
                      Renomear
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCloseMenu();
                        onConfigureWatch?.(node);
                      }}
                      className={menuItemClass}
                    >
                      <FolderSync className="w-3.5 h-3.5 text-[#a78bfa]" />
                      Configurar monitoramento...
                    </button>
                    <div className={`border-t my-1 ${isLight ? 'border-[#e4e4e7]' : 'border-[#27272a]'}`} />
                      {depth === 0 && onTransferFolder && (
                        <button type="button" className={menuItemClass}
                          onClick={(event) => {
                            event.stopPropagation();
                            onCloseMenu();
                            onTransferFolder(node);
                          }}>
                          Transferir pasta para outra empresa…
                        </button>
                      )}
                      <button
                        onClick={(e) => onRequestDelete(node, e)}
                      className="w-full px-3 py-1.5 text-left hover:bg-red-500/10 text-red-500 dark:text-red-400 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Excluir pasta
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Inline Subfolder Creation Form */}
      {isCreatingHere && (
        <div
          style={{ paddingLeft: `${(depth + 1) * 14 + 8}px` }}
          className="py-1 pr-2 flex items-center gap-1.5 text-xs select-none"
        >
          <Folder className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Nome da subpasta..."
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
          <button onClick={onSaveCreate} className="p-1 rounded hover:text-emerald-400 cursor-pointer" aria-label="Salvar subpasta">
            <Check className="w-3.5 h-3.5" />
          </button>
          <button onClick={onCancelCreate} className="p-1 rounded hover:text-red-400 cursor-pointer" aria-label="Cancelar">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Children Render */}
      {isExpanded && hasChildren && (
        <div className="relative">
          <div
            style={{ left: `${depth * 14 + 16}px` }}
            className={`absolute top-0 bottom-1 w-px ${isLight ? 'bg-[#d4d4d8]' : 'bg-[#27272a]'}`}
          />
          {node.children!.map((child) => (
            <WorkspaceTreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              currentTheme={currentTheme}
              selectedFolderId={selectedFolderId}
              expandedFolderIds={expandedFolderIds}
              editingFolderId={editingFolderId}
              editingName={editingName}
              creatingParentId={creatingParentId}
              newFolderName={newFolderName}
              activeMenuId={activeMenuId}
              dragOverFolderId={dragOverFolderId}
              inputRef={inputRef}
              onSelectFolder={onSelectFolder}
              onToggleExpand={onToggleExpand}
              onStartCreate={onStartCreate}
              onSaveCreate={onSaveCreate}
              onCancelCreate={onCancelCreate}
              onChangeNewFolderName={onChangeNewFolderName}
              onStartEdit={onStartEdit}
              onSaveEdit={onSaveEdit}
              onCancelEdit={onCancelEdit}
              onChangeEditingName={onChangeEditingName}
              onRequestDelete={onRequestDelete}
              onToggleMenu={onToggleMenu}
              onCloseMenu={onCloseMenu}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onImportToFolder={onImportToFolder}
              onConfigureWatch={onConfigureWatch}
            />
          ))}
        </div>
      )}
    </div>
  );
});
