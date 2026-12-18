import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { DanfeDACTE } from './DanfeDACTE';
import { formatCteServiceType } from './dacte/dacte.helpers';

function buildCteDoc(overrides: Record<string, any> = {}) {
  return {
    type: 'CTE',
    number: '000.023.904',
    series: '1',
    totalAmount: 2180,
    accessKey: '41201202350640001000155000100000239041000000001',
    protocol: '147200492964126',
    issueDate: '2026-12-14T17:02:44Z',
    operationNature: 'PRESTACAO DE SERVICO DE TRANSPORTE',
    cteServiceType: '0',
    issuer: {
      name: 'EXPRESSO SUL TRANSPORTES LTDA',
      document: '02350640000155',
      ie: '9018451210',
      address: {
        street: 'Rodovia BR-116',
        number: 'Km 104',
        neighborhood: 'Portão',
        zipCode: '80300000',
        city: 'Curitiba',
        state: 'PR',
      },
      phone: '4133334444',
    },
    sender: {
      name: 'IND. DE ALIMENTOS AURORA LTDA',
      document: '04829104000184',
      ie: '90184512-10',
      address: {
        street: 'Rodovia BR-116, Km 42',
        number: '',
        neighborhood: 'Portão',
        city: 'Curitiba',
        state: 'PR',
        zipCode: '80300000',
      },
    },
    recipient: {
      name: 'CEI CONTABILIDADE LTDA',
      document: '12345678000190',
      ie: '10482910-18',
      address: {
        street: 'Rua XV de Novembro',
        number: '420',
        neighborhood: 'Centro',
        city: 'Curitiba',
        state: 'PR',
        zipCode: '80020310',
      },
    },
    cteTomador: {
      role: '3',
      name: 'CEI CONTABILIDADE LTDA',
      document: '12345678000190',
      ie: '10482910-18',
      address: { city: 'Curitiba', state: 'PR' },
      phone: '4132221111',
    },
    cteCargo: {
      predominantProduct: 'ALIMENTOS',
      otherCharacteristics: 'CARGA SECA',
      cargoValue: 14850,
      quantities: [{ measureType: 'PESO BRUTO', quantity: 12450, unit: '01' }],
    },
    cteComponents: [
      { name: 'FRETE PESO', amount: 1650 },
      { name: 'FRETE VALOR', amount: 240 },
      { name: 'PEDAGIO', amount: 180 },
      { name: 'GRIS', amount: 110 },
    ],
    cteCst: '00',
    totals: {
      total: 2180,
      icmsBase: 2180,
      taxes: { icms: 261.6, icmsAliquot: 12 },
    },
    cteDocs: [
      {
        type: 'NFE',
        series: '1',
        number: '000.084.212',
        key: '41261204829104000184550010000842121049201845',
        weight: 12450,
        amount: 14850,
      },
    ],
    cteModal: {
      rntrc: '41283940',
      ciot: 'Isento',
      vehiclePlate: 'ABC-1D23',
      vehicleUf: 'PR',
      driverName: 'Carlos Eduardo Santos',
      driverCpf: '12345678901',
    },
    additionalInfo: 'Mercadoria entregue em perfeito estado.',
    fiscoInfo: 'Reservado ao fisco.',
    ...overrides,
  };
}

describe('DanfeDACTE (server render)', () => {
  it('renders the redesigned DACTE sections with pt-BR values', () => {
    const html = renderToStaticMarkup(DanfeDACTE({ doc: buildCteDoc(), theme: 'dark' }));
    expect(html).toContain('bg-[var(--preview-canvas-bg)]');
    expect(html).toContain('DACTE');
    expect(html).toContain('EXPRESSO SUL TRANSPORTES LTDA');
    expect(html).toContain('Chave de acesso');
    expect(html).toContain('Tipo do serviço');
    expect(html).toContain('Normal');
    expect(html).toContain('Tomador do serviço');
    expect(html).toContain('Destinatário');
    expect(html).toContain('Remetente');
    expect(html).toContain('Expedidor / Recebedor / Tomador');
    expect(html).toContain('Informações da carga');
    expect(html).toContain('ALIMENTOS');
    expect(html).toContain('12.450,000 KG');
    expect(html).toContain('R$ 14.850,00');
    expect(html).toContain('Componentes do valor da prestação do serviço');
    expect(html).toContain('FRETE PESO');
    expect(html).toContain('R$ 1.650,00');
    expect(html).toContain('R$ 2.180,00');
    expect(html).toContain('Informações relativas ao imposto (ICMS)');
    expect(html).toContain('R$ 261,60');
    expect(html).toContain('12,00%');
    expect(html).toContain('Documentos originários');
    expect(html).toContain('NF-e');
    expect(html).toContain('12.450,000 kg');
    expect(html).toContain('Dados específicos do modal rodoviário');
    expect(html).toContain('41283940');
    expect(html).toContain('Carlos Eduardo Santos');
    expect(html).toContain('Mercadoria entregue em perfeito estado.');
  });

  it('does not render the RTC section when the CT-e has no IBS/CBS/IS', () => {
    const html = renderToStaticMarkup(DanfeDACTE({ doc: buildCteDoc() }));
    expect(html).not.toContain('Tributos da Reforma');
    expect(html).not.toContain('data-rtc-tax');
  });

  it('renders IBS/CBS/IS cards and per-item breakdown when present', () => {
    const base = buildCteDoc();
    const html = renderToStaticMarkup(
      DanfeDACTE({
        doc: buildCteDoc({
          totals: {
            ...base.totals,
            taxes: {
              ...base.totals.taxes,
              ibs: 21.8,
              ibsBase: 2180,
              ibsAliq: 1,
              cbs: 87.2,
              cbsBase: 2180,
              cbsAliq: 4,
            },
          },
          items: [
            {
              code: 'ITEM-1',
              description: 'SERVICO DE TRANSPORTE',
              ibsBase: 2180,
              ibsAliq: 1,
              ibsValue: 21.8,
              cbsBase: 2180,
              cbsAliq: 4,
              cbsValue: 87.2,
              isBase: 2180,
              isAliq: 0.5,
              isValue: 10.9,
            },
          ],
        }),
        theme: 'light',
      }),
    );
    expect(html).toContain('Tributos da Reforma (IBS / CBS / IS)');
    expect(html).toContain('data-rtc-tax="ibs"');
    expect(html).toContain('data-rtc-tax="cbs"');
    expect(html).toContain('data-rtc-tax="is"');
    expect(html).toContain('R$ 21,80');
    expect(html).toContain('R$ 87,20');
    expect(html).toContain('R$ 10,90');
    expect(html).toContain('0,50%');
    expect(html).toContain('Detalhamento por item');
    expect(html).toContain('ITEM-1');
  });

  it('derives RTC amounts from items when totals.taxes lacks IBS/CBS/IS', () => {
    const html = renderToStaticMarkup(
      DanfeDACTE({
        doc: buildCteDoc({
          items: [
            {
              code: 'ITEM-1',
              ibsBase: 2180,
              ibsValue: 21.8,
              cbsBase: 2180,
              cbsValue: 87.2,
            },
          ],
        }),
      }),
    );
    expect(html).toContain('Tributos da Reforma');
    expect(html).toContain('data-rtc-tax="ibs"');
    expect(html).toContain('data-rtc-tax="cbs"');
    expect(html).not.toContain('data-rtc-tax="is"');
    expect(html).toContain('R$ 21,80');
    expect(html).toContain('R$ 87,20');
    // Alíquota efetiva derivada (21,80 / 2.180 = 1,00% e 87,20 / 2.180 = 4,00%).
    expect(html).toContain('1,00%');
    expect(html).toContain('4,00%');
  });
});

describe('formatCteServiceType', () => {
  it('maps tpServ codes to readable service types', () => {
    expect(formatCteServiceType('0')).toBe('Normal');
    expect(formatCteServiceType('1')).toBe('Subcontratação');
    expect(formatCteServiceType('2')).toBe('Redespacho');
    expect(formatCteServiceType('3')).toBe('Redespacho Intermediário');
    expect(formatCteServiceType('4')).toBe('Serviço Vinculado a Multimodal');
    expect(formatCteServiceType(undefined)).toBe('Normal');
    expect(formatCteServiceType('9')).toBe('9');
  });
});
