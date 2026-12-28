import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useDepreciationStore, type Company } from './depreciation.store';
import { apiFetch } from '../lib/api';

vi.mock('../lib/api', () => ({
  apiFetch: vi.fn(),
}));

const mockedApiFetch = vi.mocked(apiFetch);

class MemoryStorage {
  private data = new Map<string, string>();

  getItem(key: string): string | null {
    return this.data.has(key) ? this.data.get(key)! : null;
  }

  setItem(key: string, value: string): void {
    this.data.set(key, String(value));
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }

  clear(): void {
    this.data.clear();
  }
}

function makeCompany(id: string, name: string): Company {
  return {
    id,
    name,
    document: '00000000000191',
    cnpj: '00000000000191',
    state: 'SP',
    city: 'São Paulo',
    createdAt: '2026-01-01T00:00:00.000Z',
  };
}

function okResponse(body: unknown) {
  return {
    ok: true,
    status: 200,
    json: async () => body,
  } as Response;
}

function errorResponse(status: number, body: unknown) {
  return {
    ok: false,
    status,
    json: async () => body,
  } as Response;
}

describe('useDepreciationStore — gerenciamento global de empresas', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', new MemoryStorage());
    mockedApiFetch.mockReset();
    useDepreciationStore.setState({
      companies: [],
      selectedCompanyId: null,
      categories: [],
      assets: [],
      isLoading: false,
      companyModal: null,
      companyToDelete: null,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('opens the create modal with null company, closes it, and opens the edit modal with the target company', () => {
    useDepreciationStore.getState().openCreateCompanyModal();
    expect(useDepreciationStore.getState().companyModal).toEqual({
      mode: 'create',
      company: null,
    });

    useDepreciationStore.getState().closeCompanyModal();
    expect(useDepreciationStore.getState().companyModal).toBeNull();

    const company = makeCompany('c1', 'Alpha Ltda');
    useDepreciationStore.getState().openEditCompanyModal(company);
    expect(useDepreciationStore.getState().companyModal).toEqual({
      mode: 'edit',
      company,
    });

    useDepreciationStore.getState().closeCompanyModal();
    expect(useDepreciationStore.getState().companyModal).toBeNull();
  });

  it('requests company deletion and cancels it without altering the company list', () => {
    const company = makeCompany('c1', 'Alpha Ltda');
    useDepreciationStore.setState({ companies: [company], selectedCompanyId: company.id });

    useDepreciationStore.getState().requestDeleteCompany(company);
    expect(useDepreciationStore.getState().companyToDelete).toEqual(company);

    useDepreciationStore.getState().cancelDeleteCompany();
    expect(useDepreciationStore.getState().companyToDelete).toBeNull();
    expect(useDepreciationStore.getState().companies).toEqual([company]);
    expect(useDepreciationStore.getState().selectedCompanyId).toBe(company.id);
  });

  it('selects the next remaining company and persists it when deleting the active company', async () => {
    const a = makeCompany('a', 'Alpha');
    const b = makeCompany('b', 'Beta');
    const c = makeCompany('c', 'Gama');
    useDepreciationStore.setState({ companies: [a, b, c], selectedCompanyId: 'b' });
    localStorage.setItem('dep_selected_company', 'b');

    mockedApiFetch.mockImplementation(async (path, init) => {
      if (path === '/api/companies/b' && init?.method === 'DELETE') {
        return okResponse({});
      }
      if (path === '/api/companies') {
        return okResponse([a, c]);
      }
      throw new Error(`Unexpected request: ${path}`);
    });

    await useDepreciationStore.getState().deleteCompany('b');

    const state = useDepreciationStore.getState();
    expect(state.companies.map((company) => company.id)).toEqual(['a', 'c']);
    expect(state.selectedCompanyId).toBe('c');
    expect(localStorage.getItem('dep_selected_company')).toBe('c');
  });

  it('keeps the selected company and localStorage untouched when deleting a non-active company', async () => {
    const a = makeCompany('a', 'Alpha');
    const b = makeCompany('b', 'Beta');
    const c = makeCompany('c', 'Gama');
    useDepreciationStore.setState({ companies: [a, b, c], selectedCompanyId: 'b' });
    localStorage.setItem('dep_selected_company', 'b');

    mockedApiFetch.mockImplementation(async (path, init) => {
      if (path === '/api/companies/a' && init?.method === 'DELETE') {
        return okResponse({});
      }
      if (path === '/api/companies') {
        return okResponse([b, c]);
      }
      throw new Error(`Unexpected request: ${path}`);
    });

    await useDepreciationStore.getState().deleteCompany('a');

    const state = useDepreciationStore.getState();
    expect(state.companies.map((company) => company.id)).toEqual(['b', 'c']);
    expect(state.selectedCompanyId).toBe('b');
    expect(localStorage.getItem('dep_selected_company')).toBe('b');
  });

  it('falls back to the previous company when deleting the last active company of the list', async () => {
    const a = makeCompany('a', 'Alpha');
    const b = makeCompany('b', 'Beta');
    useDepreciationStore.setState({ companies: [a, b], selectedCompanyId: 'b' });
    localStorage.setItem('dep_selected_company', 'b');

    mockedApiFetch.mockImplementation(async (path, init) => {
      if (path === '/api/companies/b' && init?.method === 'DELETE') {
        return okResponse({});
      }
      if (path === '/api/companies') {
        return okResponse([a]);
      }
      throw new Error(`Unexpected request: ${path}`);
    });

    await useDepreciationStore.getState().deleteCompany('b');

    const state = useDepreciationStore.getState();
    expect(state.companies.map((company) => company.id)).toEqual(['a']);
    expect(state.selectedCompanyId).toBe('a');
    expect(localStorage.getItem('dep_selected_company')).toBe('a');
  });

  it('clears the selection and localStorage when deleting the last active company', async () => {
    const a = makeCompany('a', 'Alpha');
    useDepreciationStore.setState({ companies: [a], selectedCompanyId: 'a' });
    localStorage.setItem('dep_selected_company', 'a');

    mockedApiFetch.mockImplementation(async (path, init) => {
      if (path === '/api/companies/a' && init?.method === 'DELETE') {
        return okResponse({});
      }
      if (path === '/api/companies') {
        return okResponse([]);
      }
      throw new Error(`Unexpected request: ${path}`);
    });

    await useDepreciationStore.getState().deleteCompany('a');

    const state = useDepreciationStore.getState();
    expect(state.companies).toEqual([]);
    expect(state.selectedCompanyId).toBeNull();
    expect(localStorage.getItem('dep_selected_company')).toBeNull();
  });

  it('keeps state intact and surfaces the API error when company deletion fails', async () => {
    const a = makeCompany('a', 'Alpha');
    useDepreciationStore.setState({ companies: [a], selectedCompanyId: 'a' });
    localStorage.setItem('dep_selected_company', 'a');

    mockedApiFetch.mockResolvedValue(errorResponse(409, { error: 'Empresa vinculada a bens' }));

    await expect(useDepreciationStore.getState().deleteCompany('a')).rejects.toThrow(
      'Empresa vinculada a bens'
    );

    const state = useDepreciationStore.getState();
    expect(state.companies).toEqual([a]);
    expect(state.selectedCompanyId).toBe('a');
    expect(localStorage.getItem('dep_selected_company')).toBe('a');
  });

  it('selects the newly created company automatically and persists the selection', async () => {
    const created = makeCompany('new', 'Nova Empresa');
    mockedApiFetch.mockImplementation(async (path, init) => {
      if (path === '/api/companies' && init?.method === 'POST') {
        return okResponse(created);
      }
      if (path === '/api/companies') {
        return okResponse([created]);
      }
      throw new Error(`Unexpected request: ${path}`);
    });

    const result = await useDepreciationStore.getState().createCompany({ name: created.name });

    expect(result).toEqual(created);
    expect(useDepreciationStore.getState().selectedCompanyId).toBe('new');
    expect(localStorage.getItem('dep_selected_company')).toBe('new');
  });

  it('preserves the current selection when updating the active company', async () => {
    const a = makeCompany('a', 'Alpha');
    const b = makeCompany('b', 'Beta');
    useDepreciationStore.setState({ companies: [a, b], selectedCompanyId: 'b' });
    localStorage.setItem('dep_selected_company', 'b');
    const updatedB = { ...b, name: 'Beta Atualizada' };

    mockedApiFetch.mockImplementation(async (path, init) => {
      if (path === '/api/companies/b' && init?.method === 'PATCH') {
        return okResponse(updatedB);
      }
      if (path === '/api/companies') {
        return okResponse([a, updatedB]);
      }
      throw new Error(`Unexpected request: ${path}`);
    });

    await useDepreciationStore.getState().updateCompany('b', { name: 'Beta Atualizada' });

    const state = useDepreciationStore.getState();
    expect(state.selectedCompanyId).toBe('b');
    expect(localStorage.getItem('dep_selected_company')).toBe('b');
    expect(state.companies.find((company) => company.id === 'b')?.name).toBe('Beta Atualizada');
  });

  it('surfaces API messages when creating or updating a company fails and preserves the selection', async () => {
    const a = makeCompany('a', 'Alpha');
    useDepreciationStore.setState({ companies: [a], selectedCompanyId: 'a' });
    localStorage.setItem('dep_selected_company', 'a');

    mockedApiFetch.mockResolvedValueOnce(errorResponse(400, { error: 'CNPJ já cadastrado' }));
    await expect(
      useDepreciationStore.getState().createCompany({ name: 'Nova Empresa' })
    ).rejects.toThrow('CNPJ já cadastrado');

    mockedApiFetch.mockResolvedValueOnce(errorResponse(404, { error: 'Empresa não encontrada' }));
    await expect(
      useDepreciationStore.getState().updateCompany('a', { name: 'Alterada' })
    ).rejects.toThrow('Empresa não encontrada');

    const state = useDepreciationStore.getState();
    expect(state.companies).toEqual([a]);
    expect(state.selectedCompanyId).toBe('a');
    expect(localStorage.getItem('dep_selected_company')).toBe('a');
  });
});
