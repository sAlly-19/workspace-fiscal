import { useRef, useState } from 'react';
import { Building2 } from 'lucide-react';
import { ConfirmModal } from '../../components/ConfirmModal';
import { toast } from '../../components/Toast';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { apiFetch } from '../../lib/api';
import { useDepreciationStore, type Company } from '../../stores/depreciation.store';
import { useWorkspaceStore, type FolderNode } from '../../stores/workspace.store';
import { CompanyModal } from '../depreciation/components/modals/CompanyModal';

function normalizeCompanyName(value: string): string {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toUpperCase()
    .replace(/\bS\s*[./]\s*A\b/g, ' SA ')
    .replace(/[^A-Z0-9]+/g, ' ')
    .replace(/(?:\s+\b(?:LTDA|LIMITADA|SA|ME|EPP|EIRELI|MEI))+(?:\s*)$/g, '')
    .trim();
}

export interface FolderCompanySuggestion {
  folderId: string;
  companyId?: string;
}

export function suggestFolderCompanies(roots: FolderNode[], companies: Company[]): FolderCompanySuggestion[] {
  const normalized = companies.map((company) => ({ id: company.id, name: normalizeCompanyName(company.name) }));
  return roots.filter((folder) => !folder.companyId && !folder.linkSuggestionIgnored).map((folder) => {
    const name = normalizeCompanyName(folder.name);
    const exact = normalized.filter((company) => name && company.name === name);
    const partial = normalized.filter((company) => {
      if (name.length < 4 || company.name.length < 4) return false;
      return ` ${company.name} `.includes(` ${name} `) || ` ${name} `.includes(` ${company.name} `);
    });
    const matches = exact.length > 0 ? exact : partial;
    return { folderId: folder.id, companyId: matches.length === 1 ? matches[0].id : undefined };
  });
}

interface TransferDialogProps {
  folder: FolderNode;
  companies: Company[];
  initialCompanyId?: string;
  onClose: () => void;
  onSave: (companyId: string) => Promise<boolean>;
}

function TransferDialog({ folder, companies, initialCompanyId, onClose, onSave }: TransferDialogProps) {
  const [selected, setSelected] = useState(initialCompanyId || '');
  const [saving, setSaving] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const selectRef = useRef<HTMLSelectElement>(null);
  useDialogFocus(true, dialogRef, selectRef, saving ? undefined : onClose);
  const destinations = companies.filter((company) => company.id !== folder.companyId);
  return (
    <div className="fixed inset-0 z-[75] grid place-items-center bg-black/65 p-4 print:hidden">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="folder-transfer-title" tabIndex={-1}
        className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--border-app)] bg-[var(--bg-card)] p-5 text-[var(--text-primary)] shadow-2xl">
        <h2 id="folder-transfer-title" className="font-semibold">{folder.companyId ? 'Transferir pasta para outra empresa' : 'Vincular pasta a uma empresa'}</h2>
        <p className="text-sm text-[var(--text-secondary)]">{folder.name}, suas subpastas e seus documentos ficarão vinculados à empresa escolhida.</p>
        <label className="block space-y-1 text-sm">
          <span>Empresa de destino</span>
          <select ref={selectRef} value={selected} onChange={(event) => setSelected(event.target.value)} disabled={saving}
            className="block w-full rounded-lg border border-[var(--border-app)] bg-[var(--surface-input)] p-2 text-[var(--text-primary)]">
            <option value="">Selecione uma empresa</option>
            {destinations.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}
          </select>
        </label>
        {destinations.length === 0 && <p className="text-sm text-[var(--text-muted)]">Cadastre uma empresa de destino para continuar.</p>}
        <div className="flex justify-end gap-2">
          <button type="button" disabled={saving} onClick={onClose} className="cursor-pointer rounded-lg border border-[var(--border-app)] px-3 py-2 text-sm">Cancelar</button>
          <button type="button" disabled={saving || !destinations.some((company) => company.id === selected)}
            className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
            onClick={async () => {
              setSaving(true);
              if (await onSave(selected)) onClose();
              else setSaving(false);
            }}>
            {saving ? 'Salvando…' : folder.companyId ? 'Transferir pasta' : 'Vincular pasta'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface FolderCompanyWorkflowProps {
  folders: FolderNode[];
  companies: Company[];
  suggestions: FolderCompanySuggestion[];
  transferFolder: FolderNode | null;
  onTransfer: (folder: FolderNode | null) => void;
  isLight: boolean;
}

export function FolderCompanyWorkflow({ folders, companies, suggestions, transferFolder, onTransfer, isLight }: FolderCompanyWorkflowProps) {
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [creating, setCreating] = useState<FolderNode | null>(null);
  const [ignoring, setIgnoring] = useState<FolderNode | null>(null);
  const [savingIgnore, setSavingIgnore] = useState(false);
  const fetchWorkspace = useWorkspaceStore((state) => state.fetchWorkspace);
  const clearDocSelection = useWorkspaceStore((state) => state.clearDocSelection);
  const createCompany = useDepreciationStore((state) => state.createCompany);
  const suggestion = suggestions.find(({ folderId }) => !dismissed.includes(folderId) &&
    folders.some((folder) => folder.id === folderId && !folder.companyId && !folder.linkSuggestionIgnored));
  const folder = folders.find((item) => item.id === suggestion?.folderId);
  const company = companies.find((item) => item.id === suggestion?.companyId);
  const dismiss = (folderId: string) => setDismissed((prev) => [...prev, folderId]);

  const saveLink = async (folderId: string, companyId: string | null) => {
    try {
      const response = await apiFetch(`/api/workspace/folders/${encodeURIComponent(folderId)}/company-link`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyId }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      if (companyId) clearDocSelection();
      await fetchWorkspace();
      dismiss(folderId);
      toast.success(companyId ? 'Vínculo da pasta atualizado' : 'Sugestão ignorada');
      return true;
    } catch (error) {
      toast.error('Falha ao salvar a pasta', error instanceof Error ? error.message : undefined);
      return false;
    }
  };

  return (
    <>
      {folder && (
        <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-xs text-[var(--text-primary)] print:hidden">
          <Building2 aria-hidden="true" className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span className="flex-1">{company ? `Vincular “${folder.name}” a “${company.name}”?` : `Cadastre uma empresa para vincular “${folder.name}”.`}</span>
          <button type="button" className="cursor-pointer rounded-md bg-emerald-600 px-2.5 py-1.5 font-medium text-white"
            onClick={() => company ? onTransfer(folder) : setCreating(folder)}>
            {company ? 'Revisar vínculo' : 'Cadastrar empresa'}
          </button>
          <button type="button" className="cursor-pointer px-2 py-1.5 hover:underline" onClick={() => setIgnoring(folder)}>Ignorar sugestão</button>
          <button type="button" className="cursor-pointer px-2 py-1.5 hover:underline" onClick={() => dismiss(folder.id)}>Ver depois</button>
        </div>
      )}
      {transferFolder && (
        <TransferDialog key={transferFolder.id} folder={transferFolder} companies={companies}
          initialCompanyId={suggestion?.folderId === transferFolder.id ? company?.id : undefined}
          onClose={() => onTransfer(null)} onSave={(companyId) => saveLink(transferFolder.id, companyId)} />
      )}
      {creating && (
        <CompanyModal isLight={isLight} editing={null} initialName={creating.name} onClose={() => setCreating(null)}
          onSave={async (data) => {
            try {
              await createCompany(data);
              dismiss(creating.id);
              setCreating(null);
            } catch (error) {
              toast.error('Falha ao cadastrar empresa', error instanceof Error ? error.message : undefined);
            }
          }} />
      )}
      <ConfirmModal isOpen={Boolean(ignoring)} title="Tem certeza que deseja ignorar esta sugestão?"
        description={`A sugestão automática para “${ignoring?.name || ''}” não será exibida novamente. Você poderá vincular a pasta pelo menu.`}
        confirmLabel="Ignorar sugestão" confirmVariant="primary" isLoading={savingIgnore} onCancel={() => setIgnoring(null)}
        onConfirm={async () => {
          if (!ignoring) return;
          setSavingIgnore(true);
          if (await saveLink(ignoring.id, null)) setIgnoring(null);
          setSavingIgnore(false);
        }} />
    </>
  );
}
