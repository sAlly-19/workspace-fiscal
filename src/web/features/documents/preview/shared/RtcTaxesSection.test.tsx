import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  RtcTaxesSection,
  buildRtcTaxAmounts,
  extractRtcItemTaxes,
  hasRtcTaxAmounts,
} from './RtcTaxesSection';
import {
  effectiveAliquot,
  formatAccessKey,
  formatBrl,
  formatNumberBr,
  formatPercentBr,
  formatQuantityBr,
  formatWeightBr,
} from './document-formatters';

describe('document-formatters', () => {
  it('formats numbers, currency, percentages and quantities in pt-BR', () => {
    expect(formatNumberBr(14850, 2, 2)).toBe('14.850,00');
    expect(formatNumberBr('10.5')).toBe('10,50');
    expect(formatBrl(14850)).toBe('R$ 14.850,00');
    expect(formatBrl(1782)).toBe('R$ 1.782,00');
    expect(formatBrl(-12.5)).toBe('-R$ 12,50');
    expect(formatPercentBr(18)).toBe('18,00%');
    expect(formatPercentBr(1.05)).toBe('1,05%');
    expect(formatQuantityBr(2)).toBe('2,00');
    expect(formatQuantityBr(1.5)).toBe('1,50');
    expect(formatQuantityBr(0.12345)).toBe('0,1235');
    expect(formatWeightBr(12.45)).toBe('12,450');
  });

  it('derives effective aliquot only with positive value and base', () => {
    expect(effectiveAliquot(10.5, 1000)).toBeCloseTo(1.05, 8);
    expect(effectiveAliquot(0, 1000)).toBeNull();
    expect(effectiveAliquot(10, 0)).toBeNull();
    expect(effectiveAliquot(undefined, 1000)).toBeNull();
  });

  it('formats access keys from strings, numbers and XML parser objects', () => {
    expect(formatAccessKey('35261012345678000190550010001234561000000018')).toBe(
      '3526 1012 3456 7800 0190 5500 1000 1234 5610 0000 0018',
    );
    expect(formatAccessKey({ '#text': '1234567890' })).toBe('1234 5678 90');
    expect(formatAccessKey(1234567890)).toBe('1234 5678 90');
    expect(formatAccessKey(undefined)).toBe('');
    expect(formatAccessKey({})).toBe('');
  });
});

describe('buildRtcTaxAmounts', () => {
  it('reads IBS, CBS and IS from totals.taxes', () => {
    const rtc = buildRtcTaxAmounts({
      totals: {
        taxes: {
          ibs: 10.5,
          ibsBase: 1000,
          ibsAliq: 1.05,
          cbs: 58.2,
          cbsBase: 1000,
          cbsAliq: 5.82,
          is: 15,
          isBase: 1000,
          isAliq: 1.5,
        },
      },
    });
    expect(rtc.ibs).toEqual({ value: 10.5, base: 1000, aliq: 1.05 });
    expect(rtc.cbs).toEqual({ value: 58.2, base: 1000, aliq: 5.82 });
    expect(rtc.is).toEqual({ value: 15, base: 1000, aliq: 1.5 });
    expect(hasRtcTaxAmounts(rtc)).toBe(true);
  });

  it('returns empty amounts when the document has no RTC data', () => {
    const rtc = buildRtcTaxAmounts({ totals: { taxes: { icms: 180, pis: 16.5 } } });
    expect(rtc).toEqual({ ibs: undefined, cbs: undefined, is: undefined });
    expect(hasRtcTaxAmounts(rtc)).toBe(false);
    expect(hasRtcTaxAmounts(null)).toBe(false);
  });

  it('ignores zeroed RTC totals and handles missing documents', () => {
    expect(buildRtcTaxAmounts(null)).toEqual({ ibs: undefined, cbs: undefined, is: undefined });
    const rtc = buildRtcTaxAmounts({
      totals: { taxes: { ibs: 0, ibsBase: 0, cbs: 0, cbsBase: 0, is: 0, isBase: 0 } },
    });
    expect(hasRtcTaxAmounts(rtc)).toBe(false);
  });

  it('reads legacy doc.taxes entries for IBS, CBS and IS', () => {
    const rtc = buildRtcTaxAmounts({
      taxes: [
        { taxType: 'IBS', amount: 12, base: 2000, rate: 0.6 },
        { taxType: 'CBS', amount: 24, base: 2000, aliquot: 1.2 },
        { taxType: 'IMPOSTO SELETIVO', amount: 30, base: 2000, rate: 1.5 },
      ],
    });
    expect(rtc.ibs).toEqual({ value: 12, base: 2000, aliq: 0.6 });
    expect(rtc.cbs).toEqual({ value: 24, base: 2000, aliq: 1.2 });
    expect(rtc.is).toEqual({ value: 30, base: 2000, aliq: 1.5 });
  });

  it('falls back to item taxes and aggregates base, value and weighted aliquot', () => {
    const rtc = buildRtcTaxAmounts({
      items: [
        { code: 'A', ibsBase: 600, ibsAliq: 0.1, ibsValue: 0.6, cbsBase: 600, cbsAliq: 0.9, cbsValue: 5.4 },
        {
          code: 'B',
          ibsBase: 400,
          ibsAliq: 0.1,
          ibsValue: 0.4,
          cbsBase: 400,
          cbsAliq: 0.9,
          cbsValue: 3.6,
          isBase: 400,
          isAliq: 2,
          isValue: 8,
        },
      ],
    });
    expect(rtc.ibs).toEqual({ value: 1, base: 1000, aliq: 0.1 });
    expect(rtc.cbs).toEqual({ value: 9, base: 1000, aliq: 0.9 });
    expect(rtc.is).toEqual({ value: 8, base: 400, aliq: 2 });
  });

  it('completes missing totals fields with item data without overriding totals', () => {
    const rtc = buildRtcTaxAmounts({
      totals: { taxes: { ibs: 10.5 } },
      items: [{ ibsBase: 1000, ibsAliq: 1.05, ibsValue: 10.5, cbsBase: 1000, cbsValue: 58.2 }],
    });
    expect(rtc.ibs).toEqual({ value: 10.5, base: 1000, aliq: 1.05 });
    expect(rtc.cbs).toEqual({ value: 58.2, base: 1000, aliq: undefined });
  });
});

describe('extractRtcItemTaxes', () => {
  it('returns only items that have RTC taxes, with positional fallback code', () => {
    const rows = extractRtcItemTaxes([
      { code: 'SEM-RTC', description: 'Normal', icmsValue: 10 },
      { description: 'Com IBS', ibsValue: 1, ibsBase: 1000 },
      { code: '003', description: 'Com IS', isValue: 5, isBase: 100, isAliq: 5 },
    ]);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ index: 1, code: '2', description: 'Com IBS' });
    expect(rows[0].ibs).toEqual({ value: 1, base: 1000, aliq: undefined });
    expect(rows[1]).toMatchObject({ index: 2, code: '003', description: 'Com IS' });
    expect(rows[1].is).toEqual({ value: 5, base: 100, aliq: 5 });
  });

  it('handles non-array input safely', () => {
    expect(extractRtcItemTaxes(undefined)).toEqual([]);
    expect(extractRtcItemTaxes('invalid' as any)).toEqual([]);
  });
});

describe('RtcTaxesSection', () => {
  it('renders nothing when there are no RTC amounts', () => {
    expect(RtcTaxesSection({ amounts: {}, items: [] })).toBeNull();
    expect(RtcTaxesSection({ amounts: null })).toBeNull();
    expect(
      RtcTaxesSection({ amounts: { ibs: { value: 0, base: 0 }, cbs: { value: 0 } } }),
    ).toBeNull();
  });

  it('renders cards only for present tributes with base, rate and value', () => {
    const html = renderToStaticMarkup(
      RtcTaxesSection({
        amounts: {
          ibs: { value: 10.5, base: 1000, aliq: 1.05 },
          is: { value: 15, base: 1000 },
        },
      }),
    );
    expect(html).toContain('data-rtc-tax="ibs"');
    expect(html).toContain('data-rtc-tax="is"');
    expect(html).not.toContain('data-rtc-tax="cbs"');
    expect(html).toContain('R$ 10,50');
    expect(html).toContain('1,05%');
    expect(html).toContain('R$ 15,00');
    // IS sem alíquota informada: alíquota efetiva = 15 / 1000 = 1,50%
    expect(html).toContain('1,50%');
    expect(html).toContain('(efetiva)');
  });

  it('shows per-item breakdown only when enabled and items carry RTC data', () => {
    const items = [{ code: 'IT-1', description: 'ITEM', cbsBase: 1000, cbsValue: 58.2 }];
    const withItems = renderToStaticMarkup(
      RtcTaxesSection({ amounts: { cbs: { value: 58.2, base: 1000 } }, items, showItems: true }),
    );
    expect(withItems).toContain('Detalhamento por item');
    expect(withItems).toContain('IT-1');
    expect(withItems).toContain('5,82%');

    const withoutItems = renderToStaticMarkup(
      RtcTaxesSection({ amounts: { cbs: { value: 58.2, base: 1000 } }, items, showItems: false }),
    );
    expect(withoutItems).not.toContain('Detalhamento por item');

    const itemsWithoutRtc = renderToStaticMarkup(
      RtcTaxesSection({
        amounts: { cbs: { value: 58.2, base: 1000 } },
        items: [{ code: 'X', description: 'Sem RTC' }],
        showItems: true,
      }),
    );
    expect(itemsWithoutRtc).not.toContain('Detalhamento por item');
  });
});
