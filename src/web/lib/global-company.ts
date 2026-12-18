import { useDepreciationStore } from '../stores/depreciation.store';

function digitsOnly(value?: string | null): string {
  return (value || '').replace(/\D/g, '');
}

/**
 * Sincroniza a empresa ativa global com o cadastro compartilhado do Buscador
 * (flag `is_active` da tabela `companies`, via IPC/preload).
 */
export function syncBuscadorActiveFromGlobalCompany(
  company?: { numericId?: number | null } | null
): void {
  const numericId = company?.numericId;
  if (!numericId || typeof window === 'undefined') return;
  const companiesApi = window.fiscalApi?.companies;
  if (!companiesApi?.selectActive) return;
  void Promise.resolve(companiesApi.selectActive(numericId))
    .then(() => {
      window.dispatchEvent(
        new CustomEvent('wsf:companies-updated', {
          detail: { action: 'select', companyId: numericId },
        })
      );
    })
    .catch(() => {});
}

/**
 * Ao selecionar uma empresa no Buscador, reflete a escolha no store global
 * usado por NF View e Depreciação (casando por numericId, CNPJ ou nome).
 */
export function syncDepreciationSelectionFromBuscador(
  company?: { id: number; name: string; cnpj?: string | null } | null
): void {
  if (!company) return;

  const findMatch = (
    list: Array<{
      id: string;
      name: string;
      numericId?: number | null;
      cnpj?: string | null;
      document?: string | null;
    }>
  ) => {
    const cnpj = digitsOnly(company.cnpj);
    return (
      list.find((c) => c.numericId === company.id) ||
      (cnpj ? list.find((c) => digitsOnly(c.cnpj || c.document) === cnpj) : undefined) ||
      list.find((c) => c.name.trim().toLowerCase() === company.name.trim().toLowerCase())
    );
  };

  const applyMatch = () => {
    const current = useDepreciationStore.getState();
    const match = findMatch(current.companies);
    if (match && current.selectedCompanyId !== match.id) {
      current.selectCompany(match.id);
    }
  };

  const store = useDepreciationStore.getState();
  if (store.companies.length === 0) {
    void Promise.resolve(store.fetchCompanies())
      .then(applyMatch)
      .catch(() => {});
    return;
  }

  const match = findMatch(store.companies);
  if (match && store.selectedCompanyId !== match.id) {
    store.selectCompany(match.id);
  }
}
