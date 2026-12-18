import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DanfeNFSe } from './DanfeNFSe';

describe('DanfeNFSe Component', () => {
  it('renders safely when issuerCity is a standard string', () => {
    const doc = {
      type: 'NFSE',
      number: '123',
      issuerName: 'EMPRESA PRESTADORA',
      issuerCity: 'São Paulo',
      issuerState: 'SP',
    };
    expect(() => DanfeNFSe({ doc })).not.toThrow();
    const element = DanfeNFSe({ doc });
    expect(element).toBeDefined();
  });

  it('renders safely when issuerCity is undefined, null or empty document', () => {
    expect(() => DanfeNFSe({ doc: {} })).not.toThrow();
    expect(() => DanfeNFSe({ doc: { issuerCity: undefined } })).not.toThrow();
    expect(() => DanfeNFSe({ doc: { issuerCity: null } })).not.toThrow();
  });

  it('renders safely when issuerCity or address.city is an object or number from XML parser', () => {
    // fast-xml-parser can produce empty object {} for <cMun/> or numeric 3550308
    expect(() => DanfeNFSe({ doc: { issuerCity: {} } })).not.toThrow();
    expect(() => DanfeNFSe({ doc: { issuerCity: 3550308 } })).not.toThrow();
    expect(() =>
      DanfeNFSe({
        doc: {
          issuer: {
            address: {
              city: {},
            },
          },
        },
      })
    ).not.toThrow();
    expect(() =>
      DanfeNFSe({
        doc: {
          issuer: {
            address: {
              city: 3550308,
            },
          },
        },
      })
    ).not.toThrow();
  });

  describe('DANFSE layout and Reforma Tributária (server render)', () => {
    const baseTaxes = {
      iss: 42.5,
      issBase: 850,
      issAliquot: 5,
      issRetained: 0,
      pis: 5.53,
      cofins: 25.5,
      inss: 0,
      ir: 12.75,
      csll: 8.5,
      outrasRetencoes: 0,
    };

    function buildNfseDoc(taxes: Record<string, any> = baseTaxes) {
      return {
        type: 'NFSE',
        number: '002.109-431',
        series: '1',
        rpsNumber: 'RPS-001',
        rpsSeries: 'A',
        verificationCode: '9X8Y-22W3-K4J5',
        accessKey: '35261282109431000184000000002109431104920184528410',
        issueDate: '2026-12-14T10:20:14Z',
        serviceCode: '1.05',
        cnaeCode: '6110-8/01',
        serviceCity: 'Curitiba/PR',
        serviceDescription: 'SERVIÇOS DE TELECOMUNICAÇÕES E INFRAESTRUTURA DE REDE.',
        optanteSimplesNacional: false,
        additionalInfo: 'Prestador optante pelo Lucro Real.',
        issuer: {
          name: 'TELECOMUNICAÇÕES SÃO PAULO S/A',
          document: '02109431000184',
          im: '104.829-1',
          ie: '123456789',
          address: {
            street: 'Av. Paulista',
            number: '1100',
            neighborhood: 'Bela Vista',
            zipCode: '01310100',
            city: 'São Paulo',
            state: 'SP',
          },
          phone: '1130001000',
          email: 'contato@telecom.com.br',
        },
        recipient: {
          name: 'CEI CONTABILIDADE LTDA',
          document: '12345678000190',
          im: '654321',
          address: {
            street: 'Rua XV de Novembro',
            number: '420',
            neighborhood: 'Centro',
            zipCode: '80020310',
            city: 'Curitiba',
            state: 'PR',
          },
        },
        totalAmount: 850,
        totals: { products: 850, taxes },
      };
    }

    it('renders the mockup-aligned DANFSE sections with pt-BR values', () => {
      const html = renderToStaticMarkup(DanfeNFSe({ doc: buildNfseDoc(), theme: 'dark' }));
      expect(html).toContain('bg-[var(--preview-canvas-bg)]');
      expect(html).toContain('República Federativa do Brasil');
      expect(html).toContain('Ministério da Fazenda - Receita Federal do Brasil');
      expect(html).toContain('NFS-e — Nota Fiscal de Serviços Eletrônica');
      expect(html).toContain('Padrão Nacional / ABRASF');
      expect(html).toContain('002.109-431');
      expect(html).toContain('9X8Y-22W3-K4J5');
      expect(html).toContain('Prestador de serviços');
      expect(html).toContain('Tomador de serviços');
      expect(html).toContain('TELECOMUNICAÇÕES SÃO PAULO S/A');
      expect(html).toContain('CEI CONTABILIDADE LTDA');
      expect(html).toContain('Discriminação dos serviços');
      expect(html).toContain('SERVIÇOS DE TELECOMUNICAÇÕES E INFRAESTRUTURA DE REDE.');
      expect(html).toContain('Código do serviço / atividade');
      expect(html).toContain('1.05');
      expect(html).toContain('CNAE 6110-8/01');
      expect(html).toContain('Retenções na fonte');
      expect(html).toContain('Retenções federais');
      expect(html).toContain('R$ 850,00');
      expect(html).toContain('R$ 42,50');
      expect(html).toContain('5,00%');
      expect(html).toContain('R$ 5,53');
      expect(html).toContain('R$ 25,50');
      expect(html).toContain('R$ 12,75');
      expect(html).toContain('R$ 797,72');
      expect(html).toContain('Outras informações');
      expect(html).toContain('Prestador optante pelo Lucro Real.');
    });

    it('does not render the RTC section when the NFS-e has no IBS/CBS/IS', () => {
      const html = renderToStaticMarkup(DanfeNFSe({ doc: buildNfseDoc() }));
      expect(html).not.toContain('Tributos da Reforma');
      expect(html).not.toContain('data-rtc-tax');
    });

    it('renders IBS/CBS cards with base, rate and value when present', () => {
      const html = renderToStaticMarkup(
        DanfeNFSe({
          doc: buildNfseDoc({
            ...baseTaxes,
            ibs: 8.5,
            ibsBase: 850,
            ibsAliq: 1,
            cbs: 15.3,
            cbsBase: 850,
            cbsAliq: 1.8,
          }),
          theme: 'light',
        }),
      );
      expect(html).toContain('Tributos da Reforma (IBS / CBS / IS)');
      expect(html).toContain('data-rtc-tax="ibs"');
      expect(html).toContain('data-rtc-tax="cbs"');
      expect(html).not.toContain('data-rtc-tax="is"');
      expect(html).toContain('R$ 8,50');
      expect(html).toContain('R$ 15,30');
      expect(html).toContain('1,00%');
      expect(html).toContain('1,80%');
      // NFS-e não possui itens detalhados: sem tabela por item.
      expect(html).not.toContain('Detalhamento por item');
    });

    it('renders safely when issuerCity is an object or number', () => {
      const doc = buildNfseDoc();
      const html = renderToStaticMarkup(
        DanfeNFSe({
          doc: {
            ...doc,
            issuerCity: 3550308,
            issuer: {
              ...doc.issuer,
              address: { ...doc.issuer.address, city: {} },
            },
          },
        }),
      );
      expect(html).not.toContain('[object Object]');
      expect(html).toContain('TELECOMUNICAÇÕES SÃO PAULO S/A');
    });
  });
});

