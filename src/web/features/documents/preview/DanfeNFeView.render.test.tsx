import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { DanfeNFeView } from './DanfeNFeView';
import { DanfeView } from './DanfeView';

function buildNfeDoc(overrides: Record<string, any> = {}) {
  return {
    type: 'NFE',
    number: '000.084.212',
    series: '1',
    operationNature: 'VENDA DE MERCADORIA',
    protocol: '135260000000000',
    issueDate: '2026-12-15T14:32:11Z',
    exitDate: '2026-12-15T14:32:11Z',
    exitTime: '14:32:11',
    totalAmount: 14850,
    accessKey: '35261234567800019055001000123456100000001845',
    issuer: {
      name: 'IND. DE ALIMENTOS AURORA LTDA',
      document: '12345678000190',
      ie: '9018451210',
      im: '98765',
      address: {
        street: 'Rodovia BR-116',
        number: 'Km 42',
        neighborhood: 'Portão',
        zipCode: '80300000',
        city: 'Curitiba',
        state: 'PR',
      },
      phone: '4133334444',
    },
    recipient: {
      name: 'CEI CONTABILIDADE LTDA',
      document: '98765432000110',
      ie: '1048291018',
      address: {
        street: 'Rua XV de Novembro',
        number: '420',
        neighborhood: 'Centro',
        zipCode: '80020310',
        city: 'Curitiba',
        state: 'PR',
      },
      phone: '4132221111',
    },
    billing: {
      invoice: { number: '000.084.212', originalAmount: 14850, discountAmount: 0, netAmount: 14850 },
      duplicates: [{ number: '001', dueDate: '2026-12-30', amount: 14850 }],
    },
    totals: {
      products: 14850,
      freight: 0,
      insurance: 0,
      discount: 0,
      otherExpenses: 0,
      totalTaxes: 2500,
      icmsBase: 14850,
      taxes: {
        icms: 2673,
        icmsSt: 0,
        ii: 0,
        ipi: 0,
        pis: 245.02,
        cofins: 1129.55,
        icmsUfRemet: 0,
        icmsUfDest: 0,
        fcpUfDest: 0,
      },
    },
    transport: {
      modFrete: '0',
      name: 'TRANSPORTADORA VELOZ LTDA',
      document: '11222333000144',
      ie: '11223344',
      address: 'Rua do Transporte, 50',
      city: 'Campinas',
      state: 'SP',
      anttCode: 'ANTT-12345',
      vehiclePlate: 'ABC1D23',
      vehicleUf: 'SP',
      volumeQuantity: 5,
      volumeSpecies: 'VOLUMES',
      volumeBrand: 'MARCA',
      volumeNumber: '1-5',
      grossWeight: 50.5,
      netWeight: 48.2,
    },
    items: [
      {
        id: 'item-1',
        code: '000001',
        description: 'ARROZ TIPO 1 PACOTE 5KG',
        ncm: '10063021',
        cst: '000',
        cfop: '5102',
        unit: 'UN',
        quantity: 1,
        unitPrice: 14850,
        totalPrice: 14850,
        discount: 0,
        icmsBase: 14850,
        icmsValue: 2673,
        icmsAliq: 18,
      },
    ],
    additionalInfo: 'Pedido de compra 4587.',
    fiscoInfo: 'Uso fiscal.',
    ...overrides,
  };
}

const rtcTaxes = {
  ibs: 14.85,
  ibsBase: 14850,
  ibsAliq: 0.1,
  cbs: 133.65,
  cbsBase: 14850,
  cbsAliq: 0.9,
};

describe('DanfeNFeView (server render)', () => {
  it('renders the redesigned paper and sections with pt-BR values', () => {
    const doc = buildNfeDoc();
    const html = renderToStaticMarkup(DanfeNFeView({ doc, theme: 'dark' }));
    expect(html).toContain('bg-[var(--preview-canvas-bg)]');
    expect(html).toContain('bg-white');
    expect(html).toContain('DANFE');
    expect(html).toContain('IND. DE ALIMENTOS AURORA LTDA');
    expect(html).toContain('CEI CONTABILIDADE LTDA');
    expect(html).toContain('Cálculo do imposto');
    expect(html).toContain('R$ 14.850,00');
    expect(html).toContain('Transportador');
    expect(html).toContain('Dados dos produtos / serviços');
    expect(html).toContain('ARROZ TIPO 1 PACOTE 5KG');
    expect(html).toContain('Dados adicionais / informações complementares');
    expect(html).toContain('Pedido de compra 4587.');
  });

  it('does not render the RTC section when the document has no IBS/CBS/IS', () => {
    const doc = buildNfeDoc();
    const html = renderToStaticMarkup(DanfeNFeView({ doc, theme: 'light' }));
    expect(html).not.toContain('Tributos da Reforma');
    expect(html).not.toContain('data-rtc-tax');
  });

  it('renders IBS/CBS cards, rates, values and per-item breakdown from totals + items', () => {
    const base = buildNfeDoc();
    const doc = buildNfeDoc({
      totals: { ...base.totals, taxes: { ...base.totals.taxes, ...rtcTaxes } },
      items: [
        {
          ...base.items[0],
          ibsBase: 14850,
          ibsAliq: 0.1,
          ibsValue: 14.85,
          cbsBase: 14850,
          cbsAliq: 0.9,
          cbsValue: 133.65,
        },
      ],
    });
    const html = renderToStaticMarkup(DanfeNFeView({ doc, theme: 'dark' }));
    expect(html).toContain('Tributos da Reforma (IBS / CBS / IS)');
    expect(html).toContain('data-rtc-tax="ibs"');
    expect(html).toContain('data-rtc-tax="cbs"');
    expect(html).not.toContain('data-rtc-tax="is"');
    expect(html).toContain('R$ 14,85');
    expect(html).toContain('R$ 133,65');
    expect(html).toContain('0,10%');
    expect(html).toContain('0,90%');
    expect(html).toContain('Detalhamento por item');
    expect(html).toContain('000001');
  });

  it('derives RTC amounts from items when totals.taxes does not carry IBS/CBS/IS', () => {
    const base = buildNfeDoc();
    const doc = buildNfeDoc({
      items: [
        {
          ...base.items[0],
          ibsBase: 14850,
          ibsAliq: 0.1,
          ibsValue: 14.85,
          cbsBase: 14850,
          cbsAliq: 0.9,
          cbsValue: 133.65,
        },
      ],
    });
    const html = renderToStaticMarkup(DanfeNFeView({ doc, theme: 'dark' }));
    expect(html).toContain('Tributos da Reforma');
    expect(html).toContain('data-rtc-tax="ibs"');
    expect(html).toContain('data-rtc-tax="cbs"');
    expect(html).toContain('R$ 14,85');
    expect(html).toContain('R$ 133,65');
    expect(html).toContain('Detalhamento por item');
  });

  it('routes documents through DanfeView with the theme prop', () => {
    const nfe = renderToStaticMarkup(DanfeView({ doc: buildNfeDoc(), theme: 'dark' }));
    expect(nfe).toContain('DANFE');

    const nfse = renderToStaticMarkup(
      DanfeView({
        doc: {
          type: 'NFSE',
          number: '100',
          series: '1',
          issuerName: 'PRESTADORA TESTE LTDA',
          totals: { products: 100, taxes: {} },
        },
        theme: 'light',
      }),
    );
    expect(nfse).toContain('NFS-e');

    const cte = renderToStaticMarkup(
      DanfeView({
        doc: {
          type: 'CTE',
          number: '200',
          series: '1',
          totalAmount: 500,
          issuer: { name: 'TRANSPORTADORA TESTE LTDA' },
          totals: { total: 500, taxes: {} },
          cteModal: { rntrc: '12345678' },
        },
        theme: 'dark',
      }),
    );
    expect(cte).toContain('DACTE');
  });
});
