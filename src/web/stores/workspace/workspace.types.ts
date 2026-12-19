export interface FolderNode {
  id: string;
  name: string;
  parentId: string | null;
  companyId?: string | null;
  linkSuggestionIgnored?: boolean;
  createdAt: string;
  updatedAt: string;
  children: FolderNode[];
  documentCount?: number;
  watchPath?: string | null;
  watchRecursive?: boolean;
  watchMode?: 'off' | 'prompt';
}

export interface DocumentItem {
  id: string;
  type: string;
  accessKey?: string;
  number?: string;
  series?: string | null;
  status: string;
  issueDate?: string;
  issuerName?: string;
  recipientName?: string;
  recipientDocument?: string;
  totalAmount?: number;
  batchId?: string | null;
}

export interface ImportProgress {
  total: number;
  processed: number;
  percent: number;
  status: string;
  message?: string;
}

export interface AppSettings {
  showReceiptStub: boolean;
  autoOpenPrint: boolean;
  defaultFormat: 'A4' | 'A5';
  theme: 'dark' | 'light';
  hideUnidentifiedDocs?: boolean;
}

export interface FolderSyncProgress {
  folderId: string;
  folderName?: string;
  isSyncing: boolean;
  importedCount: number;
  skippedCount?: number;
  total?: number;
  phase?: 'scanning' | 'importing' | 'completed';
}

export type SearchType = 'all' | 'number' | 'type' | 'issuer' | 'date' | 'value';

export interface WorkspaceState {
  folders: FolderNode[];
  selectedFolderId: string | null;
  selectedFolderName: string;
  documents: DocumentItem[];
  selectedDocumentId: string | null;
  selectedDocIds: string[];
  searchQuery: string;
  searchType: SearchType;
  expandedFolderIds: Record<string, boolean>;

  // Folder real-time watch sync tracking
  folderSyncProgress: Record<string, FolderSyncProgress>;
  setFolderSyncProgress: (folderId: string, progress: FolderSyncProgress | null) => void;

  // Progress & Settings
  isImporting: boolean;
  importProgress: ImportProgress | null;
  settings: AppSettings;
  isSettingsOpen: boolean;

  // Actions
  fetchWorkspace: () => Promise<void>;
  createFolder: (
    name: string,
    parentId?: string | null,
    watchConfig?: {
      watchPath?: string | null;
      watchRecursive?: boolean;
      watchMode?: 'off' | 'prompt';
    }
  ) => Promise<FolderNode | null>;
  updateFolder: (
    id: string,
    data:
      | string
      | {
          name?: string;
          watchPath?: string | null;
          watchRecursive?: boolean;
          watchMode?: 'off' | 'prompt';
        }
  ) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
  toggleFolderExpand: (folderId: string) => void;
  selectFolder: (folderId: string | null, folderName?: string) => void;

  fetchDocuments: (folderId?: string | null) => Promise<void>;
  moveDocument: (documentId: string, folderId: string | null) => Promise<void>;
  deleteDocument: (documentId: string) => Promise<void>;
  bulkDeleteDocuments: (
    ids: string[],
    onProgress?: (processed: number, total: number) => void
  ) => Promise<void>;
  bulkMoveDocuments: (ids: string[], folderId: string | null) => Promise<void>;
  clearAllDocuments: () => Promise<void>;
  resetWorkspaceDatabase: () => Promise<void>;
  selectDocument: (documentId: string, title?: string) => void;

  // Bulk Selection Actions
  toggleDocSelection: (docId: string) => void;
  selectAllDocs: (selected: boolean) => void;
  clearDocSelection: () => void;

  // Search & Settings & Progress
  setSearchQuery: (query: string) => void;
  setSearchType: (type: SearchType) => void;
  setImporting: (importing: boolean, progress?: ImportProgress | null) => void;
  setImportProgress: (progress: ImportProgress | null) => void;
  setIsSettingsOpen: (open: boolean) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
}

