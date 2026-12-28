import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DepreciationEmptyState } from './DepreciationApp';

function findButton(
  node: React.ReactNode
): React.ReactElement<{ onClick?: () => void }> | null {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findButton(child);
      if (found) return found;
    }
    return null;
  }
  const element = node as React.ReactElement<{ children?: React.ReactNode }>;
  if (element.type === 'button') {
    return element as React.ReactElement<{ onClick?: () => void }>;
  }
  return findButton(element.props?.children);
}

describe('DepreciationEmptyState — estado vazio de empresa', () => {
  it('renders the empty company message with a "Nova empresa" action button', () => {
    const html = renderToStaticMarkup(
      React.createElement(DepreciationEmptyState, {
        isLight: true,
        onCreateCompany: () => {},
      })
    );

    expect(html).toContain('Nenhuma empresa cadastrada');
    expect(html).toContain('Crie uma empresa para começar a cadastrar bens.');
    expect(html).toContain('Nova empresa');
  });

  it('invokes the create-company callback when "Nova empresa" is activated', () => {
    const onCreateCompany = vi.fn();
    const tree = DepreciationEmptyState({
      isLight: false,
      onCreateCompany,
    }) as React.ReactElement;

    const button = findButton(tree);
    expect(button).not.toBeNull();

    button?.props.onClick?.();
    expect(onCreateCompany).toHaveBeenCalledTimes(1);
  });
});
