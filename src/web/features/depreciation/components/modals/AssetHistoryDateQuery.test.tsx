import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { AssetValueAtDateResult } from '@/core/depreciation/value-at-date';
import { AssetHistoryDateQuery, type AssetHistoryDateQueryProps } from './AssetHistoryDateQuery';

const baseProps: AssetHistoryDateQueryProps = {
  isLight: false,
  acquisitionDate: '2026-01-01',
  schedule: [{ competence: '2026-01' }, { competence: '2026-02' }],
  disposedAt: null,
  selectedDate: '',
  onSelectedDateChange: () => {},
  bounds: { min: '2026-01-01', max: '2026-02-28' },
  result: null,
};

const okResult: AssetValueAtDateResult = {
  status: 'ok',
  selectedDate: '2026-02-15',
  competence: '2026-02',
  day: 15,
  daysInMonth: 28,
  hasScheduleRow: true,
  acquisitionValue: 120_000,
  monthFullValue: 1000,
  monthAccruedValue: 536,
  accumulatedValue: 1536,
  currentValue: 118_464,
  writeOffValue: 118_464,
};

function render(overrides: Partial<AssetHistoryDateQueryProps> = {}) {
  return renderToStaticMarkup(
    React.createElement(AssetHistoryDateQuery, { ...baseProps, ...overrides })
  );
}

describe('AssetHistoryDateQuery', () => {
  it('exibe o campo de data com limites e sem painel de resultado quando não há data', () => {
    const html = render();

    expect(html).toContain('Consultar valor em');
    expect(html).toContain('id="asset-history-date-query"');
    expect(html).toContain('type="date"');
    expect(html).toContain('min="2026-01-01"');
    expect(html).toContain('max="2026-02-28"');
    expect(html).not.toContain('Posição em');
    expect(html).not.toContain('Limpar data');
  });

  it('exibe botão de limpar quando há data selecionada', () => {
    const html = render({ selectedDate: '2026-02-15', result: okResult });

    expect(html).toContain('Limpar data');
  });

  it('exibe painel completo com os cinco indicadores e o mês cheio', () => {
    const html = render({ selectedDate: '2026-02-15', result: okResult });

    expect(html).toContain('Posição em 15/02/2026');
    expect(html).toContain('Fevereiro 2026');
    expect(html).toContain('Proporcional por dia');

    expect(html).toContain('Valor de aquisição');
    expect(html).toContain('R$ 1.200,00');

    expect(html).toContain('Depreciação da competência');
    expect(html).toContain('R$ 5,36');
    expect(html).toContain('Mês cheio: R$ 10,00');

    expect(html).toContain('Depreciação acumulada');
    expect(html).toContain('R$ 15,36');

    expect(html).toContain('Valor do bem na data');
    expect(html).toContain('Valor a baixar (venda/baixa)');
    expect(html).toContain('R$ 1.184,64');
  });

  it('exibe aviso inline para data anterior à aquisição sem painel de resultado', () => {
    const result: AssetValueAtDateResult = {
      status: 'before_acquisition',
      selectedDate: '2025-12-31',
      acquisitionValue: 120_000,
    };
    const html = render({ selectedDate: '2025-12-31', result });

    expect(html).toContain('Data anterior à aquisição (01/01/2026).');
    expect(html).not.toContain('Posição em');
  });

  it('exibe aviso inline para data posterior ao fim do cronograma', () => {
    const result: AssetValueAtDateResult = {
      status: 'after_schedule',
      selectedDate: '2026-03-01',
      acquisitionValue: 120_000,
    };
    const html = render({ selectedDate: '2026-03-01', result });

    expect(html).toContain('Data posterior ao fim do cronograma (02/2026).');
    expect(html).not.toContain('Posição em');
  });

  it('exibe aviso inline para data posterior à baixa registrada', () => {
    const result: AssetValueAtDateResult = {
      status: 'after_disposal',
      selectedDate: '2026-06-21',
      acquisitionValue: 120_000,
    };
    const html = render({
      selectedDate: '2026-06-21',
      disposedAt: '2026-06-20',
      bounds: { min: '2026-01-01', max: '2026-06-20' },
      result,
    });

    expect(html).toContain('Data posterior à baixa registrada (20/06/2026).');
    expect(html).not.toContain('Posição em');
  });

  it('informa o início da depreciação quando a competência ainda não tem linha (NEXT_MONTH)', () => {
    const result: AssetValueAtDateResult = {
      status: 'ok',
      selectedDate: '2026-03-20',
      competence: '2026-03',
      day: 20,
      daysInMonth: 31,
      hasScheduleRow: false,
      acquisitionValue: 120_000,
      monthFullValue: 0,
      monthAccruedValue: 0,
      accumulatedValue: 0,
      currentValue: 120_000,
      writeOffValue: 120_000,
    };
    const html = render({
      acquisitionDate: '2026-03-10',
      schedule: [{ competence: '2026-04' }, { competence: '2026-05' }],
      bounds: { min: '2026-03-10', max: '2026-05-31' },
      selectedDate: '2026-03-20',
      result,
    });

    expect(html).toContain('Sem depreciação nesta competência — início em 04/2026.');
    expect(html).toContain('Posição em 20/03/2026');
  });

  it('informa bem totalmente depreciado quando a data é posterior ao cronograma em bem baixado', () => {
    const result: AssetValueAtDateResult = {
      status: 'ok',
      selectedDate: '2026-05-10',
      competence: '2026-05',
      day: 10,
      daysInMonth: 31,
      hasScheduleRow: false,
      acquisitionValue: 120_000,
      monthFullValue: 0,
      monthAccruedValue: 0,
      accumulatedValue: 120_000,
      currentValue: 0,
      writeOffValue: 0,
    };
    const html = render({
      schedule: [{ competence: '2026-01' }, { competence: '2026-02' }],
      disposedAt: '2026-06-20',
      bounds: { min: '2026-01-01', max: '2026-06-20' },
      selectedDate: '2026-05-10',
      result,
    });

    expect(html).toContain('Sem depreciação nesta competência — bem totalmente depreciado.');
  });
});
