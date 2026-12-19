import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useWorkspaceStore, type FolderNode } from '../stores/workspace.store';
import { getFolderAndDescendantIds } from '../stores/workspace/workspace.utils';
import { DocumentPreview } from '../features/documents/DocumentPreview';
import { FolderCompanyWorkflow, suggestFolderCompanies, type FolderCompanySuggestion } from '../features/workspace/FolderCompanyWorkflow';
import { WorkspaceTree } from '../features/workspace/WorkspaceTree';
import { TitleBar } from '../components/TitleBar';
import { ToastHost, toast } from '../components/Toast';
import { apiFetch } from '../lib/api';
import { MainHeader } from './components/MainHeader';
import { MainFooter } from './components/MainFooter';
import { WorkspaceModals } from './components/WorkspaceModals';
import { ModuleSplashScreen } from '../components/ModuleSplashScreen';
import { useCertificateHealth } from '../hooks/useCertificateHealth';
import { DocumentListPane } from '../features/documents/workspace/DocumentListPane';
import { DocumentPreviewEmptyState } from '../features/documents/workspace/DocumentPreviewEmptyState';
import { DepreciateDocumentModal } from '../features/documents/modals/DepreciateDocumentModal';
import { isUnidentifiedDocument } from '../features/documents/workspace/unidentified-documents.utils';
import type { SettingsTabType } from '../components/SettingsModal';
import { useDepreciationStore } from '../stores/depreciation.store';
import { syncBuscadorActiveFromGlobalCompany } from '../lib/global-company';

interface MainLayoutProps {
  onBackToHome?: () => void;
  onNavigateDepreciation?: () => void;
  onNavigateBuscador?: () => void;
  onOpenSettingsTab?: (tab: SettingsTabType) => void;
  settingsInitialTab?: SettingsTabType;
}

export function MainLayout({
  onBackToHome,
  onNavigateDepreciation,
  onNavigateBuscador,
  onOpenSettingsTab,
  settingsInitialTab = 'general',
}: MainLayoutProps) {
  const {
    folders,
    documents,
    selectedDocumentId,
    selectedFolderId,
    selectedFolderName,
    selectFolder,
    selectedDocIds,
    toggleDocSelection,
    selectAllDocs,
    clearDocSelection,
    selectDocument,
    fetchWorkspace,
    fetchDocuments,
    deleteDocument,
    bulkDeleteDocuments,
    bulkMoveDocuments,
    moveDocument,
    searchQuery,
    setSearchQuery,
    searchType,
    setSearchType,
    settings,
    updateSettings,
    setIsSettingsOpen,
  } = useWorkspaceStore();

  const currentTheme = settings.theme || 'dark';

  // Seletor global de Empresa Ativa (compartilhado com Depreciação/Buscador)
  const depCompanies = useDepreciationStore((s) => s.companies);
  const depSelectedCompanyId = useDepreciationStore((s) => s.selectedCompanyId);
  const fetchDepCompanies = useDepreciationStore((s) => s.fetchCompanies);
  const selectDepCompany = useDepreciationStore((s) => s.selectCompany);

  useEffect(() => {
    const handleCompaniesUpdated = () => {
      void Promise.resolve(fetchDepCompanies()).catch(() => {});
    };
    window.addEventListener('wsf:companies-updated', handleCompaniesUpdated);
    return () => {
      window.removeEventListener('wsf:companies-updated', handleCompaniesUpdated);
    };
  }, [fetchDepCompanies]);

  const handleSelectGlobalCompany = useCallback(
    (companyId: string | null) => {
      selectDepCompany(companyId);
      clearDocSelection();
      if (!companyId) return;
      const company = useDepreciationStore.getState().companies.find((c) => c.id === companyId);
      syncBuscadorActiveFromGlobalCompany(company);
    },
    [selectDepCompany, clearDocSelection]
  );

  const [folderSuggestions, setFolderSuggestions] = useState<FolderCompanySuggestion[]>([]);
  const [transferFolder, setTransferFolder] = useState<FolderNode | null>(null);
  const visibleFolders = useMemo(
    () => folders.filter((folder) => !depSelectedCompanyId || !folder.companyId || folder.companyId === depSelectedCompanyId),
    [folders, depSelectedCompanyId]
  );
  const visibleFolderIds = useMemo(() => {
    const ids = new Set<string>();
    const visit = (nodes: FolderNode[]) => nodes.forEach((folder) => {
      ids.add(folder.id);
      visit(folder.children);
    });
    visit(visibleFolders);
    return ids;
  }, [visibleFolders]);

  useEffect(() => {
    if (folders.length === 0 || !selectedFolderId || selectedFolderId === 'all') return;
    if (!visibleFolderIds.has(selectedFolderId)) selectFolder(null, 'Todos os Documentos');
  }, [folders.length, selectedFolderId, visibleFolderIds, selectFolder]);

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [docDetails, setDocDetails] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ total: number; processed: number; percent: number } | null>(
    null
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [activeImportJobId, setActiveImportJobId] = useState<string | null>(null);
  const [isImportCancelled, setIsImportCancelled] = useState(false);
  const [isImportCancelling, setIsImportCancelling] = useState(false);
  const importPollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (importPollIntervalRef.current) {
        clearInterval(importPollIntervalRef.current);
      }
    };
  }, []);

  // Deletion Progress state
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteProgress, setDeleteProgress] = useState<{ total: number; processed: number; percent: number } | null>(
    null
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isDocsLoading, setIsDocsLoading] = useState(false);

  // Active target folder for file uploads
  const [targetUploadFolderId, setTargetUploadFolderId] = useState<string | null>(null);

  // Dialog states
  const [movingDocId, setMovingDocId] = useState<string | null>(null);
  const [isBulkMoveOpen, setIsBulkMoveOpen] = useState(false);
  const [depreciatingDocId, setDepreciatingDocId] = useState<string | null>(null);
  const [immobilizedDocNumbers, setImmobilizedDocNumbers] = useState<Set<string>>(new Set());

  const fetchImmobilizedIdentifiers = useCallback(async () => {
    try {
      const res = await apiFetch('/api/assets/immobilized-identifiers');
      if (res.ok) {
        const data = await res.json();
        if (data?.documentNumbers) {
          setImmobilizedDocNumbers(new Set(data.documentNumbers));
        }
      }
    } catch (e) {
      console.warn('[MainLayout] Failed to fetch immobilized identifiers', e);
    }
  }, []);

  // Confirm Modal state
  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    onConfirm: () => Promise<void>;
  }>({
    isOpen: false,
    title: '',
    description: '',
    onConfirm: async () => {},
  });
  const [isConfirmLoading, setIsConfirmLoading] = useState(false);

  // Resizable sidebar states
  const [treeWidth, setTreeWidth] = useState(220);
  const [listWidth, setListWidth] = useState(320);
  const [isTreeCollapsed, setIsTreeCollapsed] = useState(false);

  const isResizingTreeRef = useRef(false);
  const isResizingListRef = useRef(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([fetchWorkspace(), fetchDocuments(), fetchDepCompanies()]).then(() => {
      if (cancelled) return;
      setFolderSuggestions(suggestFolderCompanies(
        useWorkspaceStore.getState().folders,
        useDepreciationStore.getState().companies
      ));
      setIsInitialLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchWorkspace, fetchDocuments, fetchDepCompanies]);

  const selectedDepCompany = useMemo(
    () => depCompanies.find((c) => c.id === depSelectedCompanyId) || null,
    [depCompanies, depSelectedCompanyId]
  );
  const certHealth = useCertificateHealth(selectedDepCompany?.numericId ?? null);

  useEffect(() => {
    fetchImmobilizedIdentifiers();
  }, [fetchImmobilizedIdentifiers, documents]);

  // UX4: Skeleton — escuta sinal de loading do store
  useEffect(() => {
    const handler = (e: Event) => {
      const ce = e as CustomEvent<{ loading: boolean }>;
      setIsDocsLoading(!!ce.detail?.loading);
    };
    window.addEventListener('wsf:docs-loading', handler);
    return () => window.removeEventListener('wsf:docs-loading', handler);
  }, []);

  // Debounced server-side search: refetch quando searchQuery muda
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDocuments(selectedFolderId);
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, searchType]);

  // Load selected document details
  useEffect(() => {
    if (selectedDocumentId) {
      let isCurrent = true;
      const loadDoc = async () => {
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const res = await apiFetch(`/api/documents/${selectedDocumentId}`);
            if (res.ok) {
              const data = await res.json();
              if (isCurrent) setDocDetails(data);
              return;
            }
          } catch {
            // retry on connection reset
          }
          await new Promise((r) => setTimeout(r, 100 * (attempt + 1)));
        }
      };
      loadDoc();
      return () => {
        isCurrent = false;
      };
    } else {
      setDocDetails(null);
    }
  }, [selectedDocumentId]);

  // Redimensionamento de painéis
  const startResizingTree = useCallback(() => {
    isResizingTreeRef.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (e: MouseEvent) => {
      if (!isResizingTreeRef.current) return;
      setTreeWidth(Math.max(180, Math.min(420, e.clientX)));
    };

    const onMouseUp = () => {
      isResizingTreeRef.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }, []);

  const startResizingList = useCallback(() => {
    isResizingListRef.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (e: MouseEvent) => {
      if (!isResizingListRef.current) return;
      const effectiveTreeWidth = isTreeCollapsed ? 0 : treeWidth;
      const newWidth = e.clientX - effectiveTreeWidth;
      setListWidth(Math.max(280, Math.min(520, newWidth)));
    };

    const onMouseUp = () => {
      isResizingListRef.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }, [isTreeCollapsed, treeWidth]);

  // Allowed folder IDs (including selected folder and all its recursive subfolders)
  const allowedFolderIds = useMemo(
    () => getFolderAndDescendantIds(selectedFolderId, folders),
    [selectedFolderId, folders]
  );

  // Filter documents by search, by selected workspace folder, and by settings
  const { filteredDocuments, hiddenUnidentifiedCount } = useMemo(() => {
    let hiddenCount = 0;
    const filtered = documents.filter((doc) => {
      if (depSelectedCompanyId && doc.batchId && !visibleFolderIds.has(doc.batchId)) return false;
      const isUnidentified = isUnidentifiedDocument(doc);
      if (settings.hideUnidentifiedDocs && isUnidentified) {
        hiddenCount++;
        return false;
      }

      let matchesSearch = true;
      if (searchQuery && searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        if (searchType === 'number') {
          matchesSearch = Boolean(doc.number && doc.number.toLowerCase().includes(query));
        } else if (searchType === 'type') {
          const cleanDocType = (doc.type || '').toUpperCase().replace(/[^A-Z]/g, '');
          const cleanQuery = query.toUpperCase().replace(/[^A-Z]/g, '');
          matchesSearch = cleanDocType === cleanQuery;
        } else if (searchType === 'issuer') {
          matchesSearch = Boolean(doc.issuerName && doc.issuerName.toLowerCase().includes(query));
        } else if (searchType === 'date') {
          if (doc.issueDate) {
            const d = new Date(doc.issueDate);
            if (!isNaN(d.getTime())) {
              const day = String(d.getDate()).padStart(2, '0');
              const month = String(d.getMonth() + 1).padStart(2, '0');
              const year = String(d.getFullYear());
              const formattedDate = `${day}/${month}/${year}`;
              const formattedMonthYear = `${month}/${year}`;
              const isoDate = `${year}-${month}-${day}`;
              matchesSearch =
                formattedDate.includes(query) ||
                formattedMonthYear.includes(query) ||
                isoDate.includes(query);
            } else {
              matchesSearch = false;
            }
          } else {
            matchesSearch = false;
          }
        } else if (searchType === 'value') {
          const numericStr = query.replace(/[^\d,\.]/g, '').replace(/\./g, '').replace(',', '.');
          const targetNum = parseFloat(numericStr);
          if (!isNaN(targetNum) && doc.totalAmount !== null && doc.totalAmount !== undefined) {
            matchesSearch = Math.abs(doc.totalAmount - targetNum) < 0.01;
          } else {
            matchesSearch = false;
          }
        } else {
          matchesSearch = Boolean(
            (doc.number && doc.number.toLowerCase().includes(query)) ||
            (doc.issuerName && doc.issuerName.toLowerCase().includes(query)) ||
            (doc.recipientName && doc.recipientName.toLowerCase().includes(query)) ||
            (doc.accessKey && doc.accessKey.toLowerCase().includes(query))
          );
        }
      }

      const matchesFolder =
        allowedFolderIds === null
          ? true
          : doc.batchId
          ? allowedFolderIds.has(doc.batchId)
          : false;

      return matchesSearch && matchesFolder;
    });

    return { filteredDocuments: filtered, hiddenUnidentifiedCount: hiddenCount };
  }, [documents, settings.hideUnidentifiedDocs, searchQuery, searchType, allowedFolderIds, depSelectedCompanyId, visibleFolderIds]);

  useEffect(() => {
    if (!depSelectedCompanyId || isInitialLoading || !selectedDocumentId) return;
    const selected = documents.find((doc) => doc.id === selectedDocumentId);
    if (!selected?.batchId || visibleFolderIds.has(selected.batchId)) return;
    clearDocSelection();
    if (filteredDocuments[0]) selectDocument(filteredDocuments[0].id);
    else useWorkspaceStore.setState({ selectedDocumentId: null });
  }, [depSelectedCompanyId, isInitialLoading, selectedDocumentId, documents, visibleFolderIds,
    filteredDocuments, clearDocSelection, selectDocument]);

  const allFilteredSelected =
    filteredDocuments.length > 0 && filteredDocuments.every((d) => selectedDocIds.includes(d.id));

  // Batch Print handler
  const handleBatchPrint = async (docIdsToPrint?: string[]) => {
    const rawIds = docIdsToPrint && docIdsToPrint.length > 0 ? docIdsToPrint : selectedDocIds;
    const targetIds =
      rawIds && rawIds.length > 0
        ? rawIds
        : filteredDocuments.length > 0
        ? filteredDocuments.map((d) => d.id)
        : null;

    // Em Electron usa base URL e token dinâmicos
    const { getApiBaseUrl, getApiToken, apiFetch } = await import('../lib/api');
    const base = await getApiBaseUrl();
    const token = await getApiToken();
    const tokenParam = token ? `&token=${encodeURIComponent(token)}` : '';

    // Se temos mais de 15 documentos específicos, cria ticket de sessão para URL curta e limpa no navegador
    if (targetIds && targetIds.length > 15) {
      try {
        const sessionRes = await apiFetch('/api/documents/batch-print-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: targetIds }),
        });
        if (sessionRes.ok) {
          const { ticket } = await sessionRes.json();
          window.open(`${base}/api/documents/batch-print?ticket=${ticket}&autoprint=true${tokenParam}`, '_blank');
          return;
        }
      } catch (err) {
        console.warn('[handleBatchPrint] Erro ao criar ticket de impressão, usando fallback direto', err);
      }
    }

    const buildUrl = (qs: string) => `${base}/api/documents/batch-print?${qs}${tokenParam}`;

    if (targetIds && targetIds.length > 0) {
      window.open(buildUrl(`ids=${targetIds.join(',')}&autoprint=true`), '_blank');
    } else {
      window.open(buildUrl(`batchId=${selectedFolderId || 'all'}&autoprint=true`), '_blank');
    }
  };

  // Upload handlers
  const startImportPolling = (
    jobId: string,
    initialTotal: number,
    options?: { selectFirstDoc?: boolean; successToast?: string }
  ) => {
    setActiveImportJobId(jobId);
    setIsImportCancelled(false);
    setIsImportCancelling(false);

    if (importPollIntervalRef.current) {
      clearInterval(importPollIntervalRef.current);
    }

    importPollIntervalRef.current = setInterval(async () => {
      try {
        const statusRes = await apiFetch(`/api/import/${jobId}`);
        if (!statusRes.ok) return;
        const statusData = await statusRes.json();
        const processed = statusData.processed ?? 0;
        const total = statusData.total ?? initialTotal;
        const isCancelled = statusData.status === 'cancelled' || statusData.status === 'CANCELLED';
        const isCompleted =
          !isCancelled &&
          (statusData.status === 'completed' ||
            statusData.status === 'COMPLETED' ||
            (total > 0 && processed >= total));
        const isFailed = statusData.status === 'error' || statusData.status === 'failed' || statusData.status === 'FAILED';

        const pct = isCompleted
          ? 100
          : total > 0
            ? Math.min(isCancelled ? 100 : 99, Math.round((processed / total) * 100))
            : 0;

        setUploadProgress({
          total,
          processed: isCompleted ? total : processed,
          percent: pct,
        });

        if (isCancelled) {
          if (importPollIntervalRef.current) {
            clearInterval(importPollIntervalRef.current);
            importPollIntervalRef.current = null;
          }
          setIsImportCancelled(true);
          setTargetUploadFolderId(null);
          await fetchDocuments(selectedFolderId);
          await fetchWorkspace();
          return;
        }

        if (isCompleted || isFailed) {
          if (importPollIntervalRef.current) {
            clearInterval(importPollIntervalRef.current);
            importPollIntervalRef.current = null;
          }
          setTargetUploadFolderId(null);
          await fetchDocuments(selectedFolderId);
          await fetchWorkspace();

          if (isCompleted) {
            if (options?.successToast) {
              toast.success(
                'Importação de pasta concluída',
                options.successToast.replace('{total}', String(total)).replace('{duplicates}', String(statusData.duplicates || 0))
              );
            }
            if (options?.selectFirstDoc && statusData.results && statusData.results.length > 0) {
              selectDocument(statusData.results[0].id);
            }
          }

          setTimeout(() => {
            setIsUploading(false);
            setUploadProgress(null);
            setActiveImportJobId(null);
          }, 2200);
        }
      } catch (pollErr) {
        console.error('[ImportPoll] Erro:', pollErr);
        if (importPollIntervalRef.current) {
          clearInterval(importPollIntervalRef.current);
          importPollIntervalRef.current = null;
        }
        setIsUploading(false);
        setUploadProgress(null);
        setTargetUploadFolderId(null);
        setActiveImportJobId(null);
      }
    }, 180);
  };

  const handleCancelImport = useCallback(() => {
    if (!activeImportJobId || isImportCancelled || isImportCancelling) return;

    setConfirmConfig({
      isOpen: true,
      title: 'Cancelar Importação?',
      description:
        'Tem certeza que deseja cancelar a importação em andamento? As notas fiscais já processadas até este momento serão mantidas na pasta.',
      confirmLabel: 'Sim, Cancelar',
      onConfirm: async () => {
        setIsConfirmLoading(true);
        setIsImportCancelling(true);
        try {
          if (importPollIntervalRef.current) {
            clearInterval(importPollIntervalRef.current);
            importPollIntervalRef.current = null;
          }

          const res = await apiFetch(`/api/import/${activeImportJobId}/cancel`, {
            method: 'POST',
          });

          if (!res.ok) {
            let errMsg = 'Falha ao comunicar cancelamento ao servidor.';
            try {
              const data = await res.json();
              if (data?.error) errMsg = data.error;
            } catch {}
            throw new Error(errMsg);
          }

          const statusRes = await apiFetch(`/api/import/${activeImportJobId}`);
          if (statusRes.ok) {
            const statusData = await statusRes.json();
            const processed = statusData.processed ?? 0;
            const total = statusData.total ?? uploadProgress?.total ?? 0;
            const pct = total > 0 ? Math.min(100, Math.round((processed / total) * 100)) : 0;
            setUploadProgress({
              total,
              processed,
              percent: pct,
            });
          }

          setIsImportCancelled(true);
          await fetchDocuments(selectedFolderId);
          await fetchWorkspace();
          toast.warning(
            'Importação cancelada',
            'O processamento foi interrompido. Os documentos já salvos foram mantidos.'
          );
        } catch (err: any) {
          toast.error('Erro ao cancelar', err?.message || 'Não foi possível cancelar.');
        } finally {
          setIsImportCancelling(false);
          setIsConfirmLoading(false);
          setConfirmConfig((prev) => ({ ...prev, isOpen: false }));
        }
      },
    });
  }, [activeImportJobId, isImportCancelled, isImportCancelling, uploadProgress?.total, selectedFolderId, fetchDocuments, fetchWorkspace]);

  const processFiles = async (files: FileList | File[], folderId?: string | null) => {
    if (!files || files.length === 0) return;
    setUploadError(null);
    setIsImportCancelled(false);
    setIsImportCancelling(false);
    setActiveImportJobId(null);
    setIsUploading(true);
    setUploadProgress({ total: files.length, processed: 0, percent: 0 });

    const targetFolder = folderId !== undefined ? folderId : targetUploadFolderId || selectedFolderId;
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }
    if (targetFolder) {
      formData.append('batchId', targetFolder);
    }

    try {
      const res = await apiFetch('/api/import/upload', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        let errMsg = 'Erro ao fazer upload dos arquivos.';
        try {
          const errData = await res.json();
          if (errData?.error) errMsg = errData.error;
        } catch {}
        setUploadError(errMsg);
        setIsUploading(false);
        setUploadProgress(null);
        setTargetUploadFolderId(null);
        toast.error('Falha ao importar', errMsg);
        return;
      }

      const data = await res.json();
      if (data && data.jobId) {
        startImportPolling(data.jobId, data.queued ?? files.length, { selectFirstDoc: true });
      } else {
        await fetchDocuments(selectedFolderId);
        await fetchWorkspace();
        setIsUploading(false);
        setUploadProgress(null);
        setTargetUploadFolderId(null);
      }
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || 'Falha ao importar arquivos XML.');
      setIsUploading(false);
      setUploadProgress(null);
      setTargetUploadFolderId(null);
    }
  };

  const processPaths = async (paths: string[], folderId?: string | null) => {
    if (!paths || paths.length === 0) return;
    setUploadError(null);
    setIsImportCancelled(false);
    setIsImportCancelling(false);
    setActiveImportJobId(null);
    setIsUploading(true);
    setUploadProgress({ total: paths.length, processed: 0, percent: 0 });

    const targetFolder = folderId !== undefined ? folderId : targetUploadFolderId || selectedFolderId;

    try {
      const res = await apiFetch('/api/import/paths', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filePaths: paths,
          batchId: targetFolder || undefined,
        }),
      });

      if (!res.ok) {
        let errMsg = 'Erro ao processar caminhos para importação.';
        try {
          const errData = await res.json();
          if (errData?.error) errMsg = errData.error;
        } catch {}
        setUploadError(errMsg);
        setIsUploading(false);
        setUploadProgress(null);
        toast.error('Falha ao importar', errMsg);
        return;
      }

      const data = await res.json();
      if (data && data.jobId) {
        startImportPolling(data.jobId, data.queued ?? paths.length, { selectFirstDoc: true });
      } else {
        await fetchDocuments(selectedFolderId);
        await fetchWorkspace();
        setIsUploading(false);
        setUploadProgress(null);
      }
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || 'Falha ao importar arquivos.');
      setIsUploading(false);
      setUploadProgress(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);

    const paths: string[] = [];
    const filesToUpload: File[] = [];

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      for (let i = 0; i < e.dataTransfer.files.length; i++) {
        const file = e.dataTransfer.files[i];
        const p = (file as any).path;
        if (p && typeof p === 'string') {
          paths.push(p);
        } else if (file.size > 0) {
          filesToUpload.push(file);
        }
      }
    }

    if (paths.length > 0) {
      await processPaths(paths);
    } else if (filesToUpload.length > 0) {
      await processFiles(filesToUpload);
    }
  };

  const handleImportToSpecificFolder = (folderId: string | null) => {
    setTargetUploadFolderId(folderId);
    fileInputRef.current?.click();
  };

  const handleImportDirectory = async () => {
    try {
      const api = (window as any).api;
      if (!api?.openDirectory) {
        toast.warning('Modo web', 'Importação de pasta requer o app desktop.');
        return;
      }
      const result = await api.openDirectory({ recursive: true, maxFiles: 5000 });
      if (result.canceled || !result.filePaths || result.filePaths.length === 0) return;

      setUploadError(null);
      setIsUploading(true);
      setUploadProgress({ total: result.filePaths.length, processed: 0, percent: 0 });

      const targetFolder = targetUploadFolderId || selectedFolderId;
      const res = await apiFetch('/api/import/paths', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filePaths: result.filePaths,
          batchId: targetFolder || undefined,
        }),
      });
      if (!res.ok) {
        let errMsg = 'Erro ao iniciar importação por diretório.';
        try {
          const data = await res.json();
          if (data?.error) errMsg = data.error;
        } catch {}
        setUploadError(errMsg);
        setIsUploading(false);
        setUploadProgress(null);
        toast.error('Falha ao importar pasta', errMsg);
        return;
      }
      const data = await res.json();
      toast.info(
        'Importação de pasta iniciada',
        `${data.queued} arquivos serão processados${data.skipped ? ` (${data.skipped} ignorados)` : ''}.`
      );
      startImportPolling(data.jobId, data.queued, {
        successToast: '{total} arquivos processados.',
      });
    } catch (err: any) {
      toast.error('Erro ao abrir diretório', err?.message || 'Tente novamente.');
      setIsUploading(false);
      setUploadProgress(null);
    }
  };

  // Trigger single deletion with confirm modal
  const handleTriggerSingleDelete = (id: string, docLabel: string) => {
    setConfirmConfig({
      isOpen: true,
      title: 'Excluir Documento Fiscal',
      description: `Tem certeza que deseja excluir o documento "${docLabel}"? Esta operação é irreversível.`,
      confirmLabel: 'Excluir Documento',
      onConfirm: async () => {
        setIsConfirmLoading(true);
        try {
          await deleteDocument(id);
          setConfirmConfig((prev) => ({ ...prev, isOpen: false }));
          toast.success('Documento excluído', 'A nota fiscal foi removida do workspace.');
        } catch (err: any) {
          toast.error('Erro ao excluir', err?.message || 'Tente novamente.');
        } finally {
          setIsConfirmLoading(false);
        }
      },
    });
  };

  // Trigger bulk deletion with confirm modal + real-time progress bar modal
  const handleTriggerBulkDelete = () => {
    if (selectedDocIds.length === 0) return;
    const totalToDelete = selectedDocIds.length;
    const idsToDelete = [...selectedDocIds];

    setConfirmConfig({
      isOpen: true,
      title: `Excluir ${totalToDelete} Documentos`,
      description: `Tem certeza que deseja excluir os ${totalToDelete} documentos fiscais selecionados permanentemente?`,
      confirmLabel: `Excluir (${totalToDelete})`,
      onConfirm: async () => {
        // Fecha o modal de confirmação imediatamente para abrir a barra de progresso de exclusão
        setConfirmConfig((prev) => ({ ...prev, isOpen: false }));
        setIsDeleting(true);
        setDeleteError(null);
        setDeleteProgress({ total: totalToDelete, processed: 0, percent: 0 });

        try {
          await bulkDeleteDocuments(idsToDelete, (processed, total) => {
            const pct = total > 0 ? Math.min(100, Math.round((processed / total) * 100)) : 0;
            setDeleteProgress({
              total,
              processed,
              percent: pct,
            });
          });

          setDeleteProgress({ total: totalToDelete, processed: totalToDelete, percent: 100 });
          toast.success(`${totalToDelete} documento(s) excluído(s)`, 'Remoção em lote concluída com sucesso.');

          // Fecha suavemente após 1.8s se não minimizado pelo usuário
          setTimeout(() => {
            setIsDeleting(false);
            setDeleteProgress(null);
          }, 1800);
        } catch (err: any) {
          console.error('[BulkDelete] Erro ao excluir documentos:', err);
          setDeleteError(err?.message || 'Falha ao processar exclusão de documentos.');
          toast.error('Erro ao excluir em lote', err?.message || 'Tente novamente.');
        }
      },
    });
  };

  const handleMoveToFolder = async (folderId: string | null) => {
    if (isBulkMoveOpen) {
      await bulkMoveDocuments(selectedDocIds, folderId);
    } else if (movingDocId) {
      await moveDocument(movingDocId, folderId);
    }
    setMovingDocId(null);
    setIsBulkMoveOpen(false);
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement as HTMLElement | null;
      const isInputActive =
        activeElement &&
        (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA' || activeElement.isContentEditable);
      const isSearchInput = activeElement === searchInputRef.current;

      // 1. Atalhos de busca:
      // Se um documento estiver aberto, Ctrl + F é reservado para a busca interna na nota (DocumentPreview).
      // Ctrl + K e / focam na busca global de notas fiscais.
      // Se nenhum documento estiver aberto, Ctrl + F também aciona a busca global como fallback.
      const isGlobalSearchShortcut =
        ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) ||
        (!selectedDocumentId && !docDetails && (e.ctrlKey || e.metaKey) && (e.key === 'f' || e.key === 'F')) ||
        (e.key === '/' && !isInputActive);

      if (isGlobalSearchShortcut) {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      // 2. Ctrl + P / Cmd + P -> Imprimir DANFE atual
      if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        if (selectedDocumentId || docDetails) {
          window.print();
        }
        return;
      }

      if (isInputActive && !isSearchInput) {
        return;
      }

      // 3. Setas Cima / Baixo -> Navegar entre as notas na lista
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (filteredDocuments.length === 0) return;
        e.preventDefault();

        if (isSearchInput) {
          searchInputRef.current?.blur();
        }

        const currentIndex = filteredDocuments.findIndex((d) => d.id === selectedDocumentId);
        let nextIndex = 0;

        if (e.key === 'ArrowDown') {
          nextIndex = currentIndex < 0 ? 0 : Math.min(filteredDocuments.length - 1, currentIndex + 1);
        } else {
          nextIndex = currentIndex <= 0 ? 0 : currentIndex - 1;
        }

        const targetDoc = filteredDocuments[nextIndex];
        if (targetDoc) {
          selectDocument(targetDoc.id, `${targetDoc.type} ${targetDoc.number || ''}`);
          const el = document.querySelector(`[data-doc-id="${targetDoc.id}"]`);
          el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
        return;
      }

      // 4. Delete -> Abrir modal de exclusão para notas selecionadas
      if (e.key === 'Delete') {
        if (confirmConfig.isOpen || isBulkMoveOpen || movingDocId) return;

        if (selectedDocIds.length > 0) {
          e.preventDefault();
          handleTriggerBulkDelete();
        } else if (selectedDocumentId) {
          e.preventDefault();
          const activeDoc =
            filteredDocuments.find((d) => d.id === selectedDocumentId) ||
            documents.find((d) => d.id === selectedDocumentId);
          if (activeDoc) {
            handleTriggerSingleDelete(activeDoc.id, `Nº ${activeDoc.number || 'S/N'}`);
          }
        }
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    filteredDocuments,
    selectedDocumentId,
    selectedDocIds,
    docDetails,
    confirmConfig.isOpen,
    isBulkMoveOpen,
    movingDocId,
    selectDocument,
    documents,
  ]);

  return (
    <div
      className={`flex flex-col h-screen w-screen overflow-hidden font-sans select-none relative transition-colors duration-200 theme-${currentTheme} ${
        currentTheme === 'light' ? 'bg-[#fafafa] text-[#09090b]' : 'bg-[#09090b] text-[#fafafa]'
      } ${typeof window !== 'undefined' && (window as any).api ? 'electron-app' : ''}`}
      style={{ paddingTop: typeof window !== 'undefined' && (window as any).api ? 36 : 0 }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Title Bar (Electron only) */}
      <TitleBar />

      {/* Toast Notifications */}
      <ToastHost />

      {/* Workspace Modals (Confirmation, Import Progress, Move picker, Settings) */}
      <WorkspaceModals
        settingsInitialTab={settingsInitialTab}
        confirmConfig={confirmConfig}
        isConfirmLoading={isConfirmLoading}
        onCancelConfirm={() => setConfirmConfig((prev) => ({ ...prev, isOpen: false }))}
        isUploading={isUploading}
        uploadProgress={uploadProgress}
        selectedFolderName={selectedFolderName}
        isImportCancelled={isImportCancelled}
        isImportCancelling={isImportCancelling}
        onCancelImport={handleCancelImport}
        onCloseImportProgress={() => {
          if (importPollIntervalRef.current) {
            clearInterval(importPollIntervalRef.current);
            importPollIntervalRef.current = null;
          }
          setIsUploading(false);
          setUploadProgress(null);
          setActiveImportJobId(null);
          setIsImportCancelled(false);
          setIsImportCancelling(false);
        }}
        isDeleting={isDeleting}
        deleteProgress={deleteProgress}
        deleteError={deleteError}
        onCloseDeleteProgress={() => {
          setIsDeleting(false);
          setDeleteProgress(null);
          setDeleteError(null);
        }}
        isDraggingOver={isDraggingOver}
        selectedFolderId={selectedFolderId}
        fileInputRef={fileInputRef}
        onFileUpload={handleFileUpload}
        movingDocId={movingDocId}
        isBulkMoveOpen={isBulkMoveOpen}
        selectedDocIds={selectedDocIds}
        currentTheme={currentTheme}
        folders={visibleFolders}
        onMoveToFolder={handleMoveToFolder}
        onCloseFolderPicker={() => {
          setMovingDocId(null);
          setIsBulkMoveOpen(false);
        }}
      />

      {/* Modal Unificado de Depreciação (NF View -> Imobilizado) */}
      <DepreciateDocumentModal
        isOpen={Boolean(depreciatingDocId)}
        documentId={depreciatingDocId || ''}
        isLight={currentTheme === 'light'}
        onClose={() => setDepreciatingDocId(null)}
        onAssetCreated={() => {
          fetchImmobilizedIdentifiers();
        }}
      />

      {/* Top Header */}
      <MainHeader
        onBackToHome={onBackToHome}
        onNavigateDepreciation={onNavigateDepreciation}
        onNavigateBuscador={onNavigateBuscador}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchType={searchType}
        setSearchType={setSearchType}
        searchInputRef={searchInputRef}
        currentTheme={currentTheme}
        onUpdateTheme={(theme) => updateSettings({ theme })}
        selectedFolderId={selectedFolderId}
        selectedFolderName={selectedFolderName}
        isUploading={isUploading}
        onTriggerUploadXml={() => {
          setTargetUploadFolderId(selectedFolderId);
          fileInputRef.current?.click();
        }}
        onImportDirectory={handleImportDirectory}
        onOpenSettings={() => setIsSettingsOpen(true)}
        uploadError={uploadError}
        onDismissUploadError={() => setUploadError(null)}
        companies={depCompanies.map((c) => ({
          id: c.id,
          name: c.name,
          document: c.cnpj || c.document || null,
        }))}
        selectedCompanyId={depSelectedCompanyId}
        onSelectCompany={handleSelectGlobalCompany}
      />

      <FolderCompanyWorkflow folders={folders} companies={depCompanies} suggestions={folderSuggestions}
        transferFolder={transferFolder} onTransfer={setTransferFolder} isLight={currentTheme === 'light'} />

      {/* Main 3-Column Body (Workspace Tree | Documents List | DANFE Preview) */}
      {isInitialLoading ? (
        <ModuleSplashScreen module="nfview" />
      ) : (
      <div className="flex-1 flex overflow-hidden relative print:overflow-visible">
        {/* Column 1: Workspace Hierarchy Tree */}
        {!isTreeCollapsed && (
          <aside
            style={{ width: `${treeWidth}px` }}
            className="h-full flex flex-col shrink-0 print:hidden overflow-hidden border-r border-[var(--border-app)] bg-[var(--bg-panel-left)]"
          >
            <WorkspaceTree visibleFolders={visibleFolders} onTransferFolder={setTransferFolder} onImportToFolder={handleImportToSpecificFolder} />
          </aside>
        )}

        {/* Tree Resizer Handle & Collapse Toggle */}
        <div
          onMouseDown={startResizingTree}
          className="w-1 hover:bg-emerald-500/70 active:bg-emerald-500 transition-colors cursor-col-resize flex items-center justify-center relative z-10 shrink-0 group print:hidden select-none bg-[var(--border-app)]"
          title="Arraste para redimensionar o Workspace"
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsTreeCollapsed(!isTreeCollapsed);
            }}
            className={`absolute -right-2.5 top-2 z-20 w-5 h-5 rounded-full flex items-center justify-center transition-all cursor-pointer border ${
              currentTheme === 'light'
                ? 'bg-white hover:bg-emerald-500 hover:text-white text-[#52525b] border-[#d4d4d8]'
                : 'bg-[#18181b] hover:bg-emerald-500 hover:text-[#052e22] border-[#3f3f46] text-[#d4d4d8]'
            }`}
            title={isTreeCollapsed ? 'Expandir pastas' : 'Ocultar pastas'}
            aria-label={isTreeCollapsed ? 'Expandir pastas' : 'Ocultar pastas'}
          >
            {isTreeCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
          </button>
        </div>

        {/* Column 2: Documents List with Bulk Selection and Actions */}
        <DocumentListPane
          listWidth={listWidth}
          currentTheme={currentTheme}
          filteredDocuments={filteredDocuments}
          hiddenCount={hiddenUnidentifiedCount}
          selectedDocumentId={selectedDocumentId}
          selectedDocIds={selectedDocIds}
          selectedFolderName={selectedFolderName}
          allFilteredSelected={allFilteredSelected}
          isDocsLoading={isDocsLoading}
          searchQuery={searchQuery}
          onSelectAllDocs={(checked) => selectAllDocs(checked)}
          onSelectDocument={selectDocument}
          onToggleDocSelection={toggleDocSelection}
          onBatchPrint={handleBatchPrint}
          onOpenBulkMove={() => setIsBulkMoveOpen(true)}
          onTriggerBulkDelete={handleTriggerBulkDelete}
          onClearDocSelection={clearDocSelection}
          onSetMovingDocId={setMovingDocId}
          onTriggerSingleDelete={handleTriggerSingleDelete}
          onTriggerUploadXml={() => {
            setTargetUploadFolderId(selectedFolderId);
            fileInputRef.current?.click();
          }}
          onDepreciateDoc={(docId) => setDepreciatingDocId(docId)}
          immobilizedDocNumbers={immobilizedDocNumbers}
        />

        {/* Document List Resizer Handle */}
        <div
          onMouseDown={startResizingList}
          className="w-1 hover:bg-emerald-500/70 active:bg-emerald-500 transition-colors cursor-col-resize flex items-center justify-center relative z-10 shrink-0 group print:hidden select-none bg-[var(--border-app)]"
          title="Arraste para redimensionar a lista de documentos"
        />

        {/* Column 3: DANFE / PDF Viewer & Converter Area */}
        <main
          className="flex-1 flex flex-col overflow-hidden select-text print:overflow-visible print:bg-white bg-[var(--preview-canvas-bg)] pd-grid-bg"
        >
          {docDetails && (!depSelectedCompanyId || !docDetails.batchId || visibleFolderIds.has(docDetails.batchId)) ? (
            <DocumentPreview
              docDetails={docDetails}
              onDepreciate={(docId) => setDepreciatingDocId(docId)}
            />
          ) : (
            <DocumentPreviewEmptyState currentTheme={currentTheme} />
          )}
        </main>
      </div>
      )}

      {/* Footer */}
      <MainFooter
        currentTheme={currentTheme}
        selectedFolderName={selectedFolderName}
        documentsCount={documents.length}
        selectedCount={selectedDocIds.length}
        onOpenLogs={onOpenSettingsTab ? () => onOpenSettingsTab('logs') : undefined}
        certHealth={certHealth}
      />
    </div>
  );
}
