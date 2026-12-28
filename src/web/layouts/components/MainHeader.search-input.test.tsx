import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MainHeader, type MainHeaderProps } from './MainHeader';

const baseProps: MainHeaderProps = {
  searchQuery: '',
  setSearchQuery: () => {},
  searchInputRef: { current: null },
  currentTheme: 'dark',
  onUpdateTheme: () => {},
  selectedFolderId: null,
  selectedFolderName: 'Todas as Notas',
  isUploading: false,
  onTriggerUploadXml: () => {},
  onImportDirectory: () => {},
  onOpenSettings: () => {},
  uploadError: null,
  onDismissUploadError: () => {},
};

function textInputsMarkup(html: string): string[] {
  return html.match(/<input[^>]*type="text"[^>]*>/g) ?? [];
}

describe('MainHeader — campo de busca do NF View', () => {
  it('aplica a classe dedicada pd-search-input no input de texto do modo padrão', () => {
    const html = renderToStaticMarkup(React.createElement(MainHeader, baseProps));
    const inputs = textInputsMarkup(html);

    expect(inputs).toHaveLength(1);
    expect(inputs[0]).toContain('pd-search-input');
  });

  it.each(['all', 'number', 'issuer', 'date', 'value'] as const)(
    'aplica pd-search-input no input de texto do modo %s',
    (searchType) => {
      const html = renderToStaticMarkup(
        React.createElement(MainHeader, { ...baseProps, searchType, searchQuery: 'x' })
      );
      const inputs = textInputsMarkup(html);

      expect(inputs.length).toBeGreaterThanOrEqual(1);
      expect(inputs.every((input) => input.includes('pd-search-input'))).toBe(true);
    }
  );

  it('não aplica a classe no input oculto de calendário do modo data', () => {
    const html = renderToStaticMarkup(
      React.createElement(MainHeader, { ...baseProps, searchType: 'date' })
    );
    const hiddenDateInput = html.match(/<input[^>]*type="date"[^>]*>/)?.[0] ?? '';

    expect(hiddenDateInput).not.toContain('pd-search-input');
  });
});
