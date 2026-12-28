import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CompanyManagementModals } from './CompanyManagementModals';
import { useDepreciationStore, type Company } from '../../stores/depreciation.store';
import { useWorkspaceStore } from '../../stores/workspace.store';
import { DEFAULT_SETTINGS } from '../../stores/workspace/workspace.utils';

vi.mock('../../stores/depreciation.store', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../stores/depreciation.store')>();
  const hook: any = (selector?: (state: any) => any) => {
    const state = actual.useDepreciationStore.getState();
    return selector ? selector(state) : state;
  };
  Object.assign(hook, actual.useDepreciationStore);
  return { ...actual, useDepreciationStore: hook };
});

vi.mock('../../stores/workspace.store', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../stores/workspace.store')>();
  const hook: any = (selector?: (state: any) => any) => {
    const state = actual.useWorkspaceStore.getState();
    return selector ? selector(state) : state;
  };
  Object.assign(hook, actual.useWorkspaceStore);
  return { ...actual, useWorkspaceStore: hook };
});

const company: Company = {
  id: 'uuid-1',
  numericId: 1,
  name: 'Empresa Teste SA',
  document: '00000000000191',
  cnpj: '00000000000191',
  state: 'SP',
  city: 'São Paulo',
  depreciationRule: 'PROPORTIONAL',
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('CompanyManagementModals — orquestração global de empresas', () => {
  beforeEach(() => {
    useDepreciationStore.setState({
      companies: [company],
      selectedCompanyId: company.id,
      companyModal: null,
      companyToDelete: null,
    });
    useWorkspaceStore.setState({
      settings: { ...DEFAULT_SETTINGS, theme: 'light' },
    });
  });

  afterEach(() => {
    useDepreciationStore.setState({ companyModal: null, companyToDelete: null });
  });

  it('renders the creation CompanyModal in light theme when create mode is open', () => {
    useDepreciationStore.getState().openCreateCompanyModal();

    const html = renderToStaticMarkup(React.createElement(CompanyManagementModals));

    expect(html).toContain('Nova empresa');
    expect(html).toContain('Razão social');
    expect(html).toContain('CNPJ');
    expect(html).toContain('Estado (UF)');
    expect(html).toContain('Cidade');
    expect(html).toContain('bg-white');
    expect(html).not.toContain('Excluir empresa');
  });

  it('renders the edit CompanyModal prefilled with the selected company data', () => {
    useWorkspaceStore.setState({
      settings: { ...DEFAULT_SETTINGS, theme: 'dark' },
    });
    useDepreciationStore.getState().openEditCompanyModal(company);

    const html = renderToStaticMarkup(React.createElement(CompanyManagementModals));

    expect(html).toContain('Editar empresa');
    expect(html).toContain('value="Empresa Teste SA"');
    expect(html).toContain('value="00.000.000/0001-91"');
    expect(html).toContain('value="São Paulo"');
    expect(html).toContain('bg-[#18181b]');
  });

  it('renders the app ConfirmModal in danger variant with company name and cascade warning', () => {
    useDepreciationStore.getState().requestDeleteCompany(company);

    const html = renderToStaticMarkup(React.createElement(CompanyManagementModals));

    expect(html).toContain('Excluir empresa');
    expect(html).toContain('Empresa Teste SA');
    expect(html).toContain('cascata');
    expect(html).toContain('bens');
    expect(html).toContain('categorias');
    expect(html).toContain('bg-red-600');
    expect(html).toContain('Cancelar');
  });

  it('renders nothing when no company modal or delete confirmation is active', () => {
    const html = renderToStaticMarkup(React.createElement(CompanyManagementModals));

    expect(html).toBe('');
  });
});
