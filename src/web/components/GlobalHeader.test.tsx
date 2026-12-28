import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  GlobalHeader,
  CompanyDropdownPanel,
  type GlobalCompanyOption,
  type GlobalHeaderProps,
} from './GlobalHeader';
import { useDepreciationStore } from '../stores/depreciation.store';
import { useWorkspaceStore } from '../stores/workspace.store';
import { DEFAULT_SETTINGS } from '../stores/workspace/workspace.utils';

vi.mock('../stores/depreciation.store', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../stores/depreciation.store')>();
  const hook: any = (selector?: (state: any) => any) => {
    const state = actual.useDepreciationStore.getState();
    return selector ? selector(state) : state;
  };
  Object.assign(hook, actual.useDepreciationStore);
  return { ...actual, useDepreciationStore: hook };
});

const companies: GlobalCompanyOption[] = [
  { id: 'c1', name: 'Alpha Comércio Ltda', document: '12345678000195' },
  { id: 'c2', name: 'Beta Serviços ME', document: '98765432000198' },
];

const baseHeaderProps: GlobalHeaderProps = {
  activeModule: 'nfview',
  companies,
  selectedCompanyId: 'c1',
  onSelectCompany: vi.fn(),
  currentTheme: 'dark',
  onUpdateTheme: vi.fn(),
  onOpenSettings: vi.fn(),
};

function collectButtons(
  node: React.ReactNode,
  acc: React.ReactElement<Record<string, any>>[] = []
): React.ReactElement<Record<string, any>>[] {
  if (!node || typeof node !== 'object') return acc;
  if (Array.isArray(node)) {
    for (const child of node) collectButtons(child, acc);
    return acc;
  }
  const element = node as React.ReactElement<{ children?: React.ReactNode }>;
  if (element.type === 'button') {
    acc.push(element as React.ReactElement<Record<string, any>>);
  }
  collectButtons(element.props?.children, acc);
  return acc;
}

function findButtonByProp(
  node: React.ReactNode,
  predicate: (props: Record<string, any>) => boolean
): React.ReactElement<Record<string, any>> | null {
  return collectButtons(node).find((button) => predicate(button.props)) ?? null;
}

describe('GlobalHeader — cadastro e gerenciamento de empresas', () => {
  beforeEach(() => {
    useDepreciationStore.setState({
      companies: [],
      selectedCompanyId: null,
      companyModal: null,
      companyToDelete: null,
    });
    useWorkspaceStore.setState({
      settings: { ...DEFAULT_SETTINGS, theme: 'dark' },
    });
  });

  afterEach(() => {
    useDepreciationStore.setState({ companyModal: null, companyToDelete: null });
  });

  it('renders an icon-only "Cadastrar empresa" button immediately after the company selector', () => {
    const html = renderToStaticMarkup(React.createElement(GlobalHeader, baseHeaderProps));

    const selectorIndex = html.indexOf('aria-label="Empresa ativa"');
    const createButtonIndex = html.indexOf('title="Cadastrar empresa"');
    expect(selectorIndex).toBeGreaterThanOrEqual(0);
    expect(createButtonIndex).toBeGreaterThan(selectorIndex);

    const createButtonTag = html.match(/<button[^>]*title="Cadastrar empresa"[^>]*>/)?.[0] ?? '';
    expect(createButtonTag).toContain('h-8 w-8');
    expect(createButtonTag).toContain('aria-label="Cadastrar empresa"');

    const buttonStart = html.indexOf(createButtonTag);
    const buttonInnerStart = buttonStart + createButtonTag.length;
    const buttonEnd = html.indexOf('</button>', buttonInnerStart);
    const buttonInner = html.slice(buttonInnerStart, buttonEnd);
    expect(buttonInner).toContain('<svg');
    expect(buttonInner).not.toContain('Cadastrar empresa');
  });

  it('renders the shared company management modal inside the header when creation is requested', () => {
    useDepreciationStore.getState().openCreateCompanyModal();

    const html = renderToStaticMarkup(React.createElement(GlobalHeader, baseHeaderProps));

    expect(html).toContain('Nova empresa');
    expect(html).toContain('Razão social');
    expect(html).toContain('CNPJ');
  });

  it('lists the empty state message in the company dropdown panel when there are no companies', () => {
    const html = renderToStaticMarkup(
      React.createElement(CompanyDropdownPanel, {
        companies: [],
        selectedCompanyId: null,
        onSelectCompany: vi.fn(),
        onEditCompany: vi.fn(),
        onDeleteCompany: vi.fn(),
      })
    );

    expect(html).toContain('Nenhuma empresa cadastrada');
  });

  it('renders dropdown items without nested buttons and with edit/delete actions', () => {
    const html = renderToStaticMarkup(
      React.createElement(CompanyDropdownPanel, {
        companies,
        selectedCompanyId: 'c2',
        onSelectCompany: vi.fn(),
        onEditCompany: vi.fn(),
        onDeleteCompany: vi.fn(),
      })
    );

    expect(html).toContain('Alpha Comércio Ltda');
    expect(html).toContain('12.345.678/0001-95');
    expect(html).toContain('Beta Serviços ME');
    expect(html).toContain('98.765.432/0001-98');
    expect(html).toContain('title="Editar empresa"');
    expect(html).toContain('aria-label="Editar empresa"');
    expect(html).toContain('title="Excluir empresa"');
    expect(html).toContain('aria-label="Excluir empresa"');
    expect(html).toContain('role="option"');
    expect(html).toContain('aria-selected="true"');

    const firstButtonStart = html.indexOf('<button');
    const firstButtonInnerStart = html.indexOf('>', firstButtonStart) + 1;
    const firstButtonEnd = html.indexOf('</button>', firstButtonInnerStart);
    expect(html.slice(firstButtonInnerStart, firstButtonEnd)).not.toContain('<button');
  });

  it('calls select, edit and delete handlers separately with propagation stopped on row actions', () => {
    const onSelectCompany = vi.fn();
    const onEditCompany = vi.fn();
    const onDeleteCompany = vi.fn();
    const company = companies[0];

    const tree = CompanyDropdownPanel({
      companies: [company],
      selectedCompanyId: company.id,
      onSelectCompany,
      onEditCompany,
      onDeleteCompany,
    }) as React.ReactElement;

    const selectButton = findButtonByProp(tree, (props) => props.role === 'option');
    const editButton = findButtonByProp(tree, (props) => props.title === 'Editar empresa');
    const deleteButton = findButtonByProp(tree, (props) => props.title === 'Excluir empresa');

    expect(selectButton).not.toBeNull();
    expect(editButton).not.toBeNull();
    expect(deleteButton).not.toBeNull();

    selectButton?.props.onClick?.();
    expect(onSelectCompany).toHaveBeenCalledWith(company.id);
    expect(onEditCompany).not.toHaveBeenCalled();
    expect(onDeleteCompany).not.toHaveBeenCalled();

    const editEvent = { stopPropagation: vi.fn() };
    editButton?.props.onClick?.(editEvent);
    expect(onEditCompany).toHaveBeenCalledWith(company);
    expect(editEvent.stopPropagation).toHaveBeenCalledTimes(1);

    const deleteEvent = { stopPropagation: vi.fn() };
    deleteButton?.props.onClick?.(deleteEvent);
    expect(onDeleteCompany).toHaveBeenCalledWith(company);
    expect(deleteEvent.stopPropagation).toHaveBeenCalledTimes(1);
  });
});
