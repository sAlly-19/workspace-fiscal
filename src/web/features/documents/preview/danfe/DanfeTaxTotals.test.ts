import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { DanfeTaxTotals } from './DanfeTaxTotals';

describe('DanfeTaxTotals - Cálculo do imposto e Reforma Tributária', () => {
  const baseProps = {
    baseIcms: 1000,
    valorIcms: 180,
    baseIcmsSt: 0,
    valorIcmsSt: 0,
    impImportacao: 0,
    icmsUfRemet: 0,
    fcpUfDest: 0,
    pis: 16.5,
    valorProdutos: 1000,
    valorFrete: 0,
    valorSeguro: 0,
    valorDesconto: 0,
    outrasDespesas: 0,
    valorIpi: 0,
    icmsUfDest: 0,
    totalTrib: 250,
    cofins: 76,
    valorTotalNota: 1000,
  };

  it('renders the tax calculation card with pt-BR formatted values', () => {
    const html = renderToStaticMarkup(DanfeTaxTotals(baseProps));
    expect(html).toContain('Cálculo do imposto');
    expect(html).toContain('Base de cálculo ICMS');
    expect(html).toContain('1.000,00');
    expect(html).toContain('180,00');
    expect(html).toContain('Valor do PIS');
    expect(html).toContain('16,50');
    expect(html).toContain('Valor da COFINS');
    expect(html).toContain('76,00');
    expect(html).toContain('V. tot. trib.');
    expect(html).toContain('250,00');
    expect(html).toContain('V. total da nota');
  });

  it('does NOT render the RTC section when RTC taxes are absent', () => {
    const html = renderToStaticMarkup(DanfeTaxTotals(baseProps));
    expect(html).not.toContain('Tributos da Reforma');
    expect(html).not.toContain('data-rtc-tax');
  });

  it('renders RTC cards for IBS, CBS and IS when values are provided', () => {
    const html = renderToStaticMarkup(
      DanfeTaxTotals({
        ...baseProps,
        valorIbs: 10.5,
        baseIbs: 1000,
        aliqIbs: 1.05,
        valorCbs: 58.2,
        baseCbs: 1000,
        aliqCbs: 5.82,
        valorIs: 15.0,
        baseIs: 1000,
        aliqIs: 1.5,
      }),
    );
    expect(html).toContain('Tributos da Reforma (IBS / CBS / IS)');
    expect(html).toContain('data-rtc-tax="ibs"');
    expect(html).toContain('data-rtc-tax="cbs"');
    expect(html).toContain('data-rtc-tax="is"');
    expect(html).toContain('Imposto sobre Bens e Serviços');
    expect(html).toContain('Contribuição sobre Bens e Serviços');
    expect(html).toContain('Imposto Seletivo');
    expect(html).toContain('R$ 10,50');
    expect(html).toContain('R$ 58,20');
    expect(html).toContain('R$ 15,00');
    expect(html).toContain('1,05%');
    expect(html).toContain('5,82%');
    expect(html).toContain('1,50%');
    expect(html).toContain('R$ 1.000,00');
  });

  it('renders only the tributes that are present', () => {
    const html = renderToStaticMarkup(
      DanfeTaxTotals({
        ...baseProps,
        valorIbs: 10.5,
        baseIbs: 1000,
      }),
    );
    expect(html).toContain('data-rtc-tax="ibs"');
    expect(html).not.toContain('data-rtc-tax="cbs"');
    expect(html).not.toContain('data-rtc-tax="is"');
    expect(html).not.toContain('R$ 58,20');
    expect(html).not.toContain('R$ 15,00');
  });

  it('derives the effective aliquot (valor ÷ base) when the XML omits the rate', () => {
    const html = renderToStaticMarkup(
      DanfeTaxTotals({
        ...baseProps,
        valorIbs: 10.5,
        baseIbs: 1000,
        valorCbs: 58.2,
        baseCbs: 1000,
      }),
    );
    expect(html).toContain('1,05%');
    expect(html).toContain('5,82%');
  });

  it('falls back to RTC values from items and shows the per-item breakdown', () => {
    const html = renderToStaticMarkup(
      DanfeTaxTotals({
        ...baseProps,
        items: [
          {
            code: 'PRD-01',
            description: 'PRODUTO TESTE',
            ibsBase: 600,
            ibsAliq: 1.05,
            ibsValue: 6.3,
            cbsBase: 600,
            cbsAliq: 5.82,
            cbsValue: 34.92,
          },
          {
            code: 'PRD-02',
            description: 'SERVIÇO TESTE',
            ibsBase: 400,
            ibsAliq: 1.05,
            ibsValue: 4.2,
            cbsBase: 400,
            cbsAliq: 5.82,
            cbsValue: 23.28,
          },
        ],
      }),
    );
    expect(html).toContain('Tributos da Reforma');
    expect(html).toContain('data-rtc-tax="ibs"');
    expect(html).toContain('data-rtc-tax="cbs"');
    expect(html).not.toContain('data-rtc-tax="is"');
    expect(html).toContain('Detalhamento por item');
    expect(html).toContain('R$ 10,50');
    expect(html).toContain('R$ 58,20');
    expect(html).toContain('6,30');
    expect(html).toContain('34,92');
    expect(html).toContain('PRD-01');
    expect(html).toContain('SERVIÇO TESTE');
  });
});
