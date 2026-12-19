import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import {
  ArrowRight,
  FileSearch,
  FileText,
  Folder,
  FolderOpen,
  Radar,
  Search,
  Settings,
  Sun,
  Moon,
  TrendingDown,
  X,
} from 'lucide-react';
import { useWorkspaceStore } from '../../stores/workspace.store';
import { useDepreciationStore } from '../../stores/depreciation.store';
import { TitleBar } from '../../components/TitleBar';
import { BrandLogo } from '../../components/BrandLogo';
import { CURRENT_APP_VERSION } from '../../components/whats-new/whatsNewData';

interface HomeProps {
  onOpenNFView: () => void;
  onOpenDepreciation: () => void;
  onOpenBuscador: () => void;
}

type CommandItem =
  | {
      kind: 'module';
      id: string;
      title: string;
      subtitle: string;
      meta?: string;
      icon: typeof FileText;
      run: () => void;
    }
  | {
      kind: 'document';
      id: string;
      title: string;
      subtitle: string;
      meta?: string;
      run: () => void;
    }
  | {
      kind: 'folder';
      id: string;
      title: string;
      subtitle: string;
      meta?: string;
      run: () => void;
    };

function formatBRL(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/** Documentos fiscais armazenam totalAmount em reais (ex.: 185000.00). */
function formatDocumentAmount(value: number): string {
  return (Number(value) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatDateShort(value?: string): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('pt-BR');
}

function typeBadgeClass(type?: string): string {
  const t = (type || '').toUpperCase();
  if (t.includes('CTE')) return 'pd-badge pd-badge-cte';
  if (t.includes('NFSE')) return 'pd-badge pd-badge-nfse';
  if (t.includes('NFE') || t.includes('NFCE')) return 'pd-badge pd-badge-nfe';
  return 'pd-badge pd-badge-neutral';
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function Home({ onOpenNFView, onOpenDepreciation, onOpenBuscador }: HomeProps) {
  const {
    settings,
    documents,
    folders,
    fetchWorkspace,
    fetchDocuments,
    selectFolder,
    selectDocument,
    setIsSettingsOpen,
    updateSettings,
  } = useWorkspaceStore();
  const dep = useDepreciationStore();
  const currentTheme = settings.theme || 'dark';
  const isLight = currentTheme === 'light';

  const [query, setQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const pointerFrameRef = useRef<number | null>(null);

  useEffect(() => {
    fetchWorkspace();
    fetchDocuments();
    dep.fetchCompanies().then(() => {
      if (useDepreciationStore.getState().selectedCompanyId) {
        dep.fetchAssets();
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      } else if (e.key === 'Escape' && document.activeElement === inputRef.current) {
        setQuery('');
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  useEffect(() => {
    return () => {
      if (pointerFrameRef.current !== null) {
        cancelAnimationFrame(pointerFrameRef.current);
        pointerFrameRef.current = null;
      }
    };
  }, []);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const glow = glowRef.current;
    if (!glow) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (pointerFrameRef.current !== null) {
      cancelAnimationFrame(pointerFrameRef.current);
    }
    pointerFrameRef.current = requestAnimationFrame(() => {
      pointerFrameRef.current = null;
      glow.style.setProperty('--pointer-x', `${x}px`);
      glow.style.setProperty('--pointer-y', `${y}px`);
      glow.style.opacity = '1';
    });
  };

  const handlePointerLeave = () => {
    if (pointerFrameRef.current !== null) {
      cancelAnimationFrame(pointerFrameRef.current);
      pointerFrameRef.current = null;
    }
    if (glowRef.current) {
      glowRef.current.style.opacity = '0';
    }
  };

  const docCount = documents.length;
  const folderCount = folders.length;
  const assetCount = dep.assets.length;
  const companyCount = dep.companies.length;
  const assetsAcquisitionTotal = useMemo(
    () => dep.assets.reduce((sum, a) => sum + (Number(a.acquisitionValue) || 0), 0),
    [dep.assets]
  );

  const flattenFolders = useMemo(() => {
    const out: Array<{ id: string; name: string; count?: number; updatedAt?: string; path: string }> = [];
    const walk = (nodes: any[], prefix = '') => {
      for (const n of nodes || []) {
        const path = prefix ? `${prefix} / ${n.name}` : n.name;
        out.push({ id: n.id, name: n.name, count: n.documentCount, updatedAt: n.updatedAt, path });
        if (n.children?.length) walk(n.children, path);
      }
    };
    walk(folders);
    return out;
  }, [folders]);

  const openDocument = (doc: any) => {
    selectFolder(doc.batchId ?? null);
    selectDocument(doc.id, `${doc.type} ${doc.number || ''}`);
    onOpenNFView();
  };

  const openFolder = (folder: { id: string; name: string }) => {
    selectFolder(folder.id, folder.name);
    onOpenNFView();
  };

  const commands: CommandItem[] = useMemo(() => {
    const moduleCommands: CommandItem[] = [
      {
        kind: 'module',
        id: 'module-nfview',
        title: 'Abrir NF View',
        subtitle: 'Visualizador de DANFE, DACTE, DANFSE e XML bruto',
        icon: FileSearch,
        run: onOpenNFView,
      },
      {
        kind: 'module',
        id: 'module-depreciation',
        title: 'Abrir Depreciação Fiscal',
        subtitle: 'Controle patrimonial, quotas e exportação CSV',
        icon: TrendingDown,
        run: onOpenDepreciation,
      },
      {
        kind: 'module',
        id: 'module-buscador',
        title: 'Abrir Buscador NF',
        subtitle: 'Consulta e distribuição SEFAZ e ADN NFS-e',
        icon: Radar,
        run: onOpenBuscador,
      },
      {
        kind: 'module',
        id: 'module-settings',
        title: 'Abrir Configurações',
        subtitle: 'Preferências, backup .wfb, logs e certificados',
        icon: Settings,
        run: () => setIsSettingsOpen(true),
      },
    ];

    const folderCommands: CommandItem[] = flattenFolders.slice(0, 40).map((f) => ({
      kind: 'folder' as const,
      id: `folder-${f.id}`,
      title: f.name,
      subtitle: f.path,
      meta: f.count !== undefined ? `${f.count} doc.` : undefined,
      run: () => openFolder(f),
    }));

    const docCommands: CommandItem[] = documents.slice(0, 120).map((doc) => ({
      kind: 'document' as const,
      id: `doc-${doc.id}`,
      title: `${doc.type || 'NF-e'} ${doc.number || 'S/N'}`,
      subtitle: doc.issuerName || doc.recipientName || doc.accessKey || 'Documento fiscal',
      meta: doc.totalAmount ? formatDocumentAmount(doc.totalAmount) : formatDateShort(doc.issueDate),
      run: () => openDocument(doc),
    }));

    return [...moduleCommands, ...folderCommands, ...docCommands];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [documents, flattenFolders, onOpenNFView, onOpenDepreciation, onOpenBuscador, setIsSettingsOpen]);

  const results = useMemo(() => {
    const q = normalizeText(query.trim());
    if (!q) return commands.filter((c) => c.kind === 'module');
    return commands
      .filter((c) => {
        if (c.kind === 'document') {
          return normalizeText(
            `${c.title} ${c.subtitle} ${(c as any).meta || ''} ${
              documents.find((d) => `doc-${d.id}` === c.id)?.accessKey || ''
            }`
          ).includes(q);
        }
        return normalizeText(`${c.title} ${c.subtitle} ${(c as any).meta || ''}`).includes(q);
      })
      .slice(0, 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, commands, documents]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter') {
      const item = results[activeIndex];
      if (item) {
        e.preventDefault();
        item.run();
        setIsSearchFocused(false);
        setQuery('');
      }
    }
  };

  const recentDocs = useMemo(() => {
    return [...documents]
      .sort((a, b) => {
        const da = a.issueDate ? new Date(a.issueDate).getTime() : 0;
        const db = b.issueDate ? new Date(b.issueDate).getTime() : 0;
        return db - da;
      })
      .slice(0, 4);
  }, [documents]);

  const recentFolders = useMemo(() => {
    return flattenFolders
      .slice()
      .sort((a, b) => {
        const da = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
        const db = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
        return db - da;
      })
      .slice(0, 3);
  }, [flattenFolders]);

  const hasActivity = recentDocs.length > 0 || recentFolders.length > 0;
  const isElectron = typeof window !== 'undefined' && Boolean((window as any).api);

  return (
    <div
      className={`theme-${currentTheme} relative min-h-screen w-full flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] select-none pd-grid-bg`}
      style={{ paddingTop: isElectron ? 36 : 0 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pd-pointer-glow pointer-events-none absolute inset-0 z-0"
      />
      <TitleBar />

      {/* Top bar */}
      <header className="relative z-10 h-14 shrink-0 border-b border-[var(--border-app)] bg-[var(--bg-header)] flex items-center justify-between px-5 gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <BrandLogo size="sm" showText withBadge className="shrink-0" />
          <span className="hidden md:block h-5 w-px shrink-0 bg-[var(--border-app)]" />
          <span className="hidden md:inline text-[10.5px] text-[var(--text-muted)] truncate">
            Hub fiscal desktop
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 mr-1 text-[11px] text-[var(--text-muted)]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Ambiente local</span>
          </div>
          <div className="flex items-center p-0.5 rounded-lg border border-[var(--border-app)] bg-[var(--surface-inset)]">
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'light' })}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                isLight ? 'bg-white text-amber-500 shadow-xs' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
              title="Tema claro"
              aria-label="Ativar tema claro"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'dark' })}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                !isLight ? 'bg-[#27272a] text-emerald-400 shadow-xs' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
              title="Tema escuro"
              aria-label="Ativar tema escuro"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 rounded-lg border border-[var(--border-app)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            title="Configurações do sistema"
            aria-label="Configurações do sistema"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="relative z-10 flex-1 overflow-y-auto">
        <div className="w-full max-w-6xl mx-auto px-5 md:px-7 py-7 md:py-8">
          <div className="pd-fade-up">
            <h1 className="flex items-center">
              <BrandLogo size="xl" showText withBadge animated />
            </h1>
            <p className="mt-2 text-[12.5px] text-[var(--text-secondary)]">
              Command Center · Selecione um módulo ou pressione{' '}
              <span className="pd-kbd align-middle">Ctrl K</span> para busca rápida
            </p>
          </div>

          {/* Global Search / Command Palette */}
          <div ref={searchWrapRef} className={`relative mt-5 pd-fade-up ${isSearchFocused ? 'z-40' : ''}`} style={{ animationDelay: '40ms' }}>
            <div
              className={`flex items-center gap-2.5 h-11 px-3.5 rounded-xl border bg-[var(--bg-card)] transition-colors ${
                isSearchFocused
                  ? 'border-emerald-500/60 ring-2 ring-emerald-500/15'
                  : 'border-[var(--border-app)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Buscar módulo, pasta, nota, chave de acesso, CNPJ ou valor..."
                aria-label="Busca global do Workspace Fiscal"
                className="flex-1 h-full bg-transparent border-none outline-none text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
                  aria-label="Limpar busca"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="pd-kbd shrink-0">Ctrl K</span>
              )}
            </div>

            {isSearchFocused && (
              <div
                role="listbox"
                aria-label="Resultados da busca"
                className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 rounded-xl border border-[var(--border-app)] bg-[var(--bg-card)] shadow-2xl shadow-black/40 overflow-hidden"
              >
                <div className="px-3 py-1.5 border-b border-[var(--border-app)] text-[10px] font-medium text-[var(--text-muted)] flex items-center justify-between">
                  <span>{query.trim() ? 'Resultados' : 'Ações rápidas'}</span>
                  <span className="normal-case font-normal tracking-normal flex items-center gap-1">
                    <span className="pd-kbd">↑↓</span> navegar <span className="pd-kbd">Enter</span> abrir{' '}
                    <span className="pd-kbd">Esc</span> fechar
                  </span>
                </div>
                {results.length === 0 ? (
                  <div className="px-3.5 py-5 text-xs text-[var(--text-muted)] text-center">
                    Nenhum módulo, pasta ou nota encontrada para “{query.trim()}”.
                  </div>
                ) : (
                  <div className="max-h-[min(18rem,45vh)] overflow-y-auto overscroll-contain p-1">
                    {results.map((item, index) => {
                      const isActive = index === activeIndex;
                      const isDoc = item.kind === 'document';
                      const isFolder = item.kind === 'folder';
                      const Icon =
                        item.kind === 'module'
                          ? item.icon
                          : isFolder
                          ? Folder
                          : FileText;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => {
                            item.run();
                            setIsSearchFocused(false);
                            setQuery('');
                          }}
                          className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                            isActive ? 'bg-emerald-500/10' : 'hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          <span
                            className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 ${
                              isActive
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                                : 'border-[var(--border-app)] bg-[var(--surface-inset)] text-[var(--text-secondary)]'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[12.5px] font-medium text-[var(--text-primary)] truncate">
                              {item.title}
                            </span>
                            <span className="block text-[11px] text-[var(--text-muted)] truncate">
                              {item.subtitle}
                            </span>
                          </span>
                          {item.meta && (
                            <span className="mono-num text-[11px] text-[var(--text-secondary)] shrink-0">
                              {item.meta}
                            </span>
                          )}
                          {isDoc && (
                            <span
                              className={typeBadgeClass(
                                documents.find((d) => `doc-${d.id}` === item.id)?.type
                              )}
                            >
                              {documents.find((d) => `doc-${d.id}` === item.id)?.type || 'NF-e'}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Module cards */}
          <section aria-label="Módulos" className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={onOpenNFView}
              className="pd-fade-up group text-left rounded-[14px] border border-[var(--border-app)] bg-[var(--bg-card)] p-5 flex flex-col min-h-[206px] hover:border-emerald-500/35 hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer"
              style={{ animationDelay: '80ms' }}
            >
              <span className="w-9 h-9 rounded-lg bg-emerald-500/12 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                <FileSearch className="w-4.5 h-4.5" />
              </span>
              <span className="mt-4 text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
                NF View
              </span>
              <span className="mt-1 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                Visualização, auditoria e organização de XMLs fiscais (NF-e, CT-e, NFS-e).
              </span>
              <span className="mt-3 mono-num text-[11.5px] text-emerald-700 dark:text-emerald-400">
                {docCount.toLocaleString('pt-BR')} XMLs indexados
                <span className="text-[var(--text-muted)]"> · </span>
                {folderCount} {folderCount === 1 ? 'pasta' : 'pastas'}
              </span>
              <span className="mt-4 pt-3 border-t border-[var(--border-app)] flex items-center justify-end">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/40 text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-400 group-hover:bg-emerald-500/10 transition-colors">
                  Gerenciar XMLs
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenDepreciation}
              className="pd-fade-up group text-left rounded-[14px] border border-[var(--border-app)] bg-[var(--bg-card)] p-5 flex flex-col min-h-[206px] hover:border-emerald-500/35 hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer"
              style={{ animationDelay: '120ms' }}
            >
              <span className="w-9 h-9 rounded-lg bg-emerald-500/12 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                <TrendingDown className="w-4.5 h-4.5" />
              </span>
              <span className="mt-4 text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
                Depreciação Fiscal
              </span>
              <span className="mt-1 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                Controle patrimonial e cálculo de quotas lineares em centavos.
              </span>
              <span className="mt-3 mono-num text-[11.5px] text-emerald-700 dark:text-emerald-400">
                {assetCount} {assetCount === 1 ? 'bem' : 'bens'} cadastrados
                <span className="text-[var(--text-muted)]"> · </span>
                {assetsAcquisitionTotal > 0 ? `${formatBRL(assetsAcquisitionTotal)} em aquisição` : `${companyCount} empresas`}
              </span>
              <span className="mt-4 pt-3 border-t border-[var(--border-app)] flex items-center justify-end">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/40 text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-400 group-hover:bg-emerald-500/10 transition-colors">
                  Calcular Quotas
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenBuscador}
              className="pd-fade-up group text-left rounded-[14px] border border-[var(--border-app)] bg-[var(--bg-card)] p-5 flex flex-col min-h-[206px] hover:border-emerald-500/35 hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer"
              style={{ animationDelay: '160ms' }}
            >
              <span className="w-9 h-9 rounded-lg bg-emerald-500/12 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                <Radar className="w-4.5 h-4.5" />
              </span>
              <span className="mt-4 text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
                Buscador NF
              </span>
              <span className="mt-1 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                Distribuição automática SEFAZ e consulta NFS-e Nacional.
              </span>
              <span className="mt-3 mono-num text-[11.5px] text-emerald-700 dark:text-emerald-400">
                {companyCount} {companyCount === 1 ? 'empresa' : 'empresas'}
                <span className="text-[var(--text-muted)]"> · </span>
                NF-e · CT-e · NFS-e
              </span>
              <span className="mt-4 pt-3 border-t border-[var(--border-app)] flex items-center justify-end">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/40 text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-400 group-hover:bg-emerald-500/10 transition-colors">
                  Consultar SEFAZ
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </span>
            </button>
          </section>

          {/* Recent activity */}
          <section aria-label="Atividade recente" className="mt-8 pd-fade-up" style={{ animationDelay: '200ms' }}>
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-[13px] font-semibold tracking-tight text-[var(--text-primary)]">
                Atividade recente
              </h2>
              {(docCount > 0 || folderCount > 0) && (
                <button
                  type="button"
                  onClick={onOpenNFView}
                  className="text-[11.5px] font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-300 cursor-pointer"
                >
                  Ver no NF View
                </button>
              )}
            </div>

            <div className="rounded-xl border border-[var(--border-app)] bg-[var(--bg-card)] overflow-hidden">
              {!hasActivity ? (
                <div className="px-5 py-8 text-center">
                  <p className="text-[12.5px] font-medium text-[var(--text-primary)]">
                    Nenhuma atividade registrada ainda
                  </p>
                  <p className="mt-1 text-[11.5px] text-[var(--text-muted)]">
                    Importe XMLs no NF View para acompanhar pastas e documentos recentes aqui.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenNFView}
                    className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#047857] hover:bg-[#059669] text-white text-[11.5px] font-semibold transition-colors cursor-pointer"
                  >
                    Abrir NF View
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[var(--border-app)]">
                  {recentDocs.map((doc) => (
                    <li key={doc.id}>
                      <button
                        type="button"
                        onClick={() => openDocument(doc)}
                        className="w-full grid grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_auto_auto_auto] items-center gap-3 px-4 py-2.5 text-left hover:bg-[var(--surface-hover)]/60 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <FileText className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                          <span className="truncate text-[12px] font-medium text-[var(--text-primary)]">
                            {doc.type || 'NF-e'} {doc.number || 'S/N'}
                          </span>
                        </span>
                        <span className="truncate text-[11.5px] text-[var(--text-secondary)]">
                          {doc.issuerName || doc.recipientName || 'Documento fiscal'}
                        </span>
                        <span className="mono-num text-[11px] text-[var(--text-muted)] whitespace-nowrap">
                          {formatDateShort(doc.issueDate)}
                        </span>
                        <span className="mono-num text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap text-right min-w-[92px]">
                          {doc.totalAmount ? formatDocumentAmount(doc.totalAmount) : '—'}
                        </span>
                        <span className={typeBadgeClass(doc.type)}>{doc.type || 'NF-e'}</span>
                      </button>
                    </li>
                  ))}
                  {recentFolders.map((folder) => (
                    <li key={`folder-${folder.id}`}>
                      <button
                        type="button"
                        onClick={() => openFolder(folder)}
                        className="w-full grid grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_auto_auto_auto] items-center gap-3 px-4 py-2.5 text-left hover:bg-[var(--surface-hover)]/60 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <FolderOpen className="w-3.5 h-3.5 text-amber-400/80 shrink-0" />
                          <span className="truncate text-[12px] font-medium text-[var(--text-primary)]">
                            {folder.name}
                          </span>
                        </span>
                        <span className="truncate text-[11.5px] text-[var(--text-secondary)]">
                          Pasta do workspace
                        </span>
                        <span className="mono-num text-[11px] text-[var(--text-muted)] whitespace-nowrap">
                          {formatDateShort(folder.updatedAt)}
                        </span>
                        <span className="mono-num text-[11.5px] text-[var(--text-secondary)] whitespace-nowrap text-right min-w-[92px]">
                          {folder.count !== undefined ? `${folder.count} docs` : '—'}
                        </span>
                        <span className="pd-badge pd-badge-neutral">Pasta</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Status bar 24px */}
      <footer className="h-6 shrink-0 border-t border-[var(--border-app)] bg-[var(--surface-header)] flex items-center justify-between px-3.5 text-[10.5px] text-[var(--text-muted)]">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex items-center gap-1.5 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Workspace local</span>
          </span>
          <span className="opacity-40">|</span>
          <span className="hidden sm:inline shrink-0">SQLite WAL</span>
          <span className="hidden sm:inline opacity-40">|</span>
          <span className="mono-num truncate">
            {docCount} {docCount === 1 ? 'documento' : 'documentos'} · {folderCount}{' '}
            {folderCount === 1 ? 'pasta' : 'pastas'}
          </span>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="hidden md:inline">Atalhos: <span className="pd-kbd">Ctrl K</span> busca</span>
          <span className="opacity-40 hidden md:inline">|</span>
          <span className="mono-num">v{CURRENT_APP_VERSION}</span>
        </div>
      </footer>
    </div>
  );
}
