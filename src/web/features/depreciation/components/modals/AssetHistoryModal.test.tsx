import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AssetHistoryModal } from './AssetHistoryModal';

const asset = {
  id: 'asset-1',
  description: 'FORNO INDUSTRIAL',
  documentNumber: '21840',
  supplier: 'IMPAKTA SOLUCOES',
  acquisitionDate: '2026-12-01T00:00:00.000Z',
  acquisitionValue: 1_107_780,
  annualRate: 10,
  status: 'ACTIVE',
  disposedAt: null,
};

const assetHistory = {
  asset,
  summary: {
    acquisitionValue: 1_107_780,
    depreciated: 0,
    currentValue: 1_107_780,
    annualRate: 10,
    endCompetence: '2036-11',
  },
  schedule: [
    {
      competence: '2026-12',
      depreciationValue: 9232,
      accumulatedValue: 9232,
      currentValue: 1_098_548,
      isFirstProportional: true,
      isLastResidual: false,
      status: 'future',
    },
    {
      competence: '2027-01',
      depreciationValue: 9232,
      accumulatedValue: 18_464,
      currentValue: 1_089_316,
      isFirstProportional: false,
      isLastResidual: false,
      status: 'future',
    },
  ],
};

describe('AssetHistoryModal', () => {
  it('incorpora o campo de consulta por data entre o resumo e o cronograma', () => {
    const html = renderToStaticMarkup(
      React.createElement(AssetHistoryModal, {
        isLight: false,
        assetHistory,
        asset,
        onClose: () => {},
      })
    );

    expect(html).toContain('Consultar valor em');
    expect(html).toContain('id="asset-history-date-query"');
    expect(html).toContain('min="2026-12-01"');
    expect(html).toContain('max="2027-01-31"');
    expect(html).toContain('FORNO INDUSTRIAL');
    expect(html).toContain('12/2026');
    expect(html).toContain('Novembro 2036');
  });
});
