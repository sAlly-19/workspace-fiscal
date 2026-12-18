import { Fragment } from 'react';
import { DocSection } from './DocSection';
import {
  CARD_CLASS,
  CARD_HEADER_CLASS,
  FIELD_LABEL_CLASS,
  NUMERIC_CLASS,
} from './document-styles';
import {
  effectiveAliquot,
  formatBrl,
  formatNumberBr,
  formatPercentBr,
  toFiniteNumber,
} from './document-formatters';

export interface RtcTaxAmount {
  value?: number;
  base?: number;
  aliq?: number;
}

export interface RtcTaxAmounts {
  ibs?: RtcTaxAmount;
  cbs?: RtcTaxAmount;
  is?: RtcTaxAmount;
}

export interface RtcItemTaxes {
  index: number;
  code: string;
  description: string;
  ibs?: RtcTaxAmount;
  cbs?: RtcTaxAmount;
  is?: RtcTaxAmount;
}

type RtcKey = 'ibs' | 'cbs' | 'is';

const RTC_KEYS: RtcKey[] = ['ibs', 'cbs', 'is'];

const RTC_META: Record<RtcKey, { abbr: string; name: string }> = {
  ibs: { abbr: 'IBS', name: 'Imposto sobre Bens e Serviços' },
  cbs: { abbr: 'CBS', name: 'Contribuição sobre Bens e Serviços' },
  is: { abbr: 'IS', name: 'Imposto Seletivo' },
};

function positive(value: unknown): number | undefined {
  const parsed = toFiniteNumber(value);
  return parsed > 0 ? parsed : undefined;
}

function normalizeTax(raw?: RtcTaxAmount | null): RtcTaxAmount | undefined {
  if (!raw) return undefined;
  const value = positive(raw.value);
  const base = positive(raw.base);
  const aliq = positive(raw.aliq);
  if (value === undefined && base === undefined && aliq === undefined) return undefined;
  return { value, base, aliq };
}

function pickTax(taxes: any, legacy: any, valueKey: string, baseKey: string, aliqKey: string): RtcTaxAmount | undefined {
  return normalizeTax({
    value: positive(taxes?.[valueKey]) ?? positive(legacy?.amount),
    base: positive(taxes?.[baseKey]) ?? positive(legacy?.base),
    aliq:
      positive(taxes?.[aliqKey]) ??
      positive(legacy?.aliq) ??
      positive(legacy?.aliquot) ??
      positive(legacy?.rate),
  });
}

function aggregateItemTax(items: any[] | undefined, key: RtcKey): RtcTaxAmount | undefined {
  const rows = extractRtcItemTaxes(items);
  let hasValue = false;
  let hasBase = false;
  let valueSum = 0;
  let baseSum = 0;
  const aliquots: Array<{ aliq: number; base?: number }> = [];
  for (const row of rows) {
    const tax = row[key];
    if (!tax) continue;
    if (tax.value !== undefined) {
      valueSum += tax.value;
      hasValue = true;
    }
    if (tax.base !== undefined) {
      baseSum += tax.base;
      hasBase = true;
    }
    if (tax.aliq !== undefined) aliquots.push({ aliq: tax.aliq, base: tax.base });
  }
  if (!hasValue && !hasBase) return undefined;
  let aliq: number | undefined;
  if (aliquots.length > 0) {
    const first = aliquots[0].aliq;
    if (aliquots.every((entry) => Math.abs(entry.aliq - first) < 1e-9)) {
      aliq = first;
    } else {
      const aliqBase = aliquots.reduce((sum, entry) => sum + (entry.base ?? 0), 0);
      if (aliqBase > 0) {
        aliq = aliquots.reduce((sum, entry) => sum + entry.aliq * (entry.base ?? 0), 0) / aliqBase;
      }
    }
  }
  return normalizeTax({
    value: hasValue ? valueSum : undefined,
    base: hasBase ? baseSum : undefined,
    aliq,
  });
}

/**
 * Lê os tributos da Reforma Tributária (IBS, CBS e IS) dos totais do documento.
 * Fontes: totals.taxes (parsers atuais), lista legada doc.taxes e, como fallback, os itens.
 * A alíquota não é inventada: quando ausente, o componente exibe a alíquota efetiva (valor ÷ base).
 */
export function buildRtcTaxAmounts(doc: any): RtcTaxAmounts {
  const taxes = doc?.totals?.taxes || {};
  const legacyList: any[] = Array.isArray(doc?.taxes) ? doc.taxes : [];
  const items: any[] | undefined = Array.isArray(doc?.items) ? doc.items : undefined;
  const findLegacy = (types: string[]) =>
    legacyList.find((tax) => types.includes(String(tax?.taxType || '').toUpperCase()));
  const resolve = (
    key: RtcKey,
    legacyTypes: string[],
    valueKey: string,
    baseKey: string,
    aliqKey: string,
  ): RtcTaxAmount | undefined => {
    const direct = pickTax(taxes, findLegacy(legacyTypes), valueKey, baseKey, aliqKey);
    const fallback = aggregateItemTax(items, key);
    if (!direct) return fallback;
    if (!fallback) return direct;
    return normalizeTax({
      value: direct.value ?? fallback.value,
      base: direct.base ?? fallback.base,
      aliq: direct.aliq ?? fallback.aliq,
    });
  };
  return {
    ibs: resolve('ibs', ['IBS'], 'ibs', 'ibsBase', 'ibsAliq'),
    cbs: resolve('cbs', ['CBS'], 'cbs', 'cbsBase', 'cbsAliq'),
    is: resolve('is', ['IS', 'IMPOSTO_SELETIVO', 'IMPOSTO SELETIVO'], 'is', 'isBase', 'isAliq'),
  };
}

export function hasRtcTaxAmounts(amounts?: RtcTaxAmounts | null): boolean {
  if (!amounts) return false;
  return RTC_KEYS.some((key) => normalizeTax(amounts[key]) !== undefined);
}

function buildTaxAmountsFromTotals(taxes: RtcTaxAmounts | null | undefined): RtcTaxAmounts {
  return {
    ibs: normalizeTax(taxes?.ibs),
    cbs: normalizeTax(taxes?.cbs),
    is: normalizeTax(taxes?.is),
  };
}

/** Detalhamento por item (disponível quando o XML destaca IBS/CBS/IS em <det><imposto>). */
export function extractRtcItemTaxes(items?: any[]): RtcItemTaxes[] {
  if (!Array.isArray(items)) return [];
  const result: RtcItemTaxes[] = [];
  items.forEach((item, index) => {
    if (!item || typeof item !== 'object') return;
    const ibs = normalizeTax({ value: item.ibsValue, base: item.ibsBase, aliq: item.ibsAliq });
    const cbs = normalizeTax({ value: item.cbsValue, base: item.cbsBase, aliq: item.cbsAliq });
    const is = normalizeTax({ value: item.isValue, base: item.isBase, aliq: item.isAliq });
    if (!ibs && !cbs && !is) return;
    result.push({
      index,
      code: item.code !== undefined && item.code !== null && String(item.code).trim() ? String(item.code) : String(index + 1),
      description: item.description ? String(item.description) : '-',
      ibs,
      cbs,
      is,
    });
  });
  return result;
}

function taxAliquot(tax: RtcTaxAmount): { text: string; derived: boolean } | null {
  if (tax.aliq !== undefined) return { text: formatPercentBr(tax.aliq), derived: false };
  const derived = effectiveAliquot(tax.value, tax.base);
  if (derived !== null) return { text: formatPercentBr(derived), derived: true };
  return null;
}

function itemAliquot(tax?: RtcTaxAmount): string {
  if (!tax) return '—';
  if (tax.aliq !== undefined) return formatPercentBr(tax.aliq);
  const derived = effectiveAliquot(tax.value, tax.base);
  return derived !== null ? formatPercentBr(derived) : '—';
}

function itemMoney(value?: number): string {
  return value !== undefined ? formatNumberBr(value, 2, 2) : '—';
}

export interface RtcTaxesSectionProps {
  amounts?: RtcTaxAmounts | null;
  items?: any[];
  showItems?: boolean;
}

/**
 * Bloco de tributos da Reforma Tributária (IBS / CBS / IS).
 * Exibe base de cálculo, alíquota (informada ou efetiva) e valor apenas para os tributos presentes.
 */
export function RtcTaxesSection({ amounts, items, showItems = false }: RtcTaxesSectionProps) {
  const normalized = buildTaxAmountsFromTotals(amounts);
  const present: Array<{ key: RtcKey; abbr: string; name: string; tax: RtcTaxAmount }> = [];
  for (const key of RTC_KEYS) {
    const tax = normalized[key];
    if (tax) present.push({ key, ...RTC_META[key], tax });
  }
  if (present.length === 0) return null;

  const cardGridClass =
    present.length >= 3 ? 'grid-cols-3' : present.length === 2 ? 'grid-cols-2' : 'grid-cols-1';

  const itemRows = showItems ? extractRtcItemTaxes(items) : [];
  const itemGroups = RTC_KEYS.filter((key) => itemRows.some((row) => row[key] !== undefined));

  return (
    <DocSection title="Tributos da Reforma (IBS / CBS / IS)">
      <div className={`grid ${cardGridClass} gap-1.5`}>
        {present.map(({ key, abbr, name, tax }) => {
          const aliq = taxAliquot(tax);
          return (
            <div key={key} data-rtc-tax={key} className={`${CARD_CLASS} flex flex-col`}>
              <div className={CARD_HEADER_CLASS}>
                <span className="text-[9px] font-bold tracking-[0.08em] text-zinc-900">{abbr}</span>
                <span className="min-w-0 truncate text-[6.5px] font-medium normal-case tracking-normal text-zinc-600">
                  {name}
                </span>
              </div>
              <div className="grid flex-1 grid-cols-3">
                <div className="border-r border-zinc-200 px-2.5 py-2">
                  <div className={FIELD_LABEL_CLASS}>Base de cálculo</div>
                  <div className={`mt-0.5 text-[8.5px] font-semibold leading-snug break-words text-zinc-900 ${NUMERIC_CLASS}`}>
                    {tax.base !== undefined ? formatBrl(tax.base) : '—'}
                  </div>
                </div>
                <div className="border-r border-zinc-200 px-2.5 py-2">
                  <div className={FIELD_LABEL_CLASS}>
                    Alíquota
                    {aliq?.derived ? (
                      <span className="font-medium normal-case tracking-normal text-zinc-500"> (efetiva)</span>
                    ) : null}
                  </div>
                  <div className={`mt-0.5 text-[8.5px] font-semibold leading-snug break-words text-zinc-900 ${NUMERIC_CLASS}`}>
                    {aliq ? aliq.text : '—'}
                  </div>
                </div>
                <div className="bg-zinc-50/70 px-2.5 py-2">
                  <div className={FIELD_LABEL_CLASS}>Valor</div>
                  <div className={`mt-0.5 text-[10px] font-bold leading-snug break-words text-zinc-900 ${NUMERIC_CLASS}`}>
                    {tax.value !== undefined ? formatBrl(tax.value) : '—'}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {itemRows.length > 0 && itemGroups.length > 0 && (
        <div className={`${CARD_CLASS} mt-1.5`}>
          <div className={CARD_HEADER_CLASS}>
            <span>Detalhamento por item</span>
            <span className="text-[6.5px] font-medium normal-case tracking-normal text-zinc-600">
              {itemRows.length} {itemRows.length === 1 ? 'item com destaque' : 'itens com destaque'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[7.5px]">
              <thead>
                <tr className="bg-zinc-50 text-zinc-600">
                  <th
                    rowSpan={2}
                    className="w-[22%] border-r border-b border-zinc-200 px-2 py-1 align-bottom text-[6.5px] font-semibold uppercase tracking-wide"
                  >
                    Item
                  </th>
                  {itemGroups.map((key, groupIdx) => (
                    <th
                      key={key}
                      colSpan={3}
                      className={`border-b border-zinc-200 px-2 py-1 text-center text-[7px] font-bold uppercase tracking-wide text-zinc-700 ${
                        groupIdx < itemGroups.length - 1 ? 'border-r' : ''
                      }`}
                    >
                      {RTC_META[key].abbr}
                    </th>
                  ))}
                </tr>
                <tr className="bg-white text-zinc-600">
                  {itemGroups.map((key) =>
                    ['Base', 'Alíq.', 'Valor'].map((label, colIdx) => (
                      <th
                        key={`${key}-${label}`}
                        className={`border-b border-zinc-200 px-2 py-1 text-right text-[6.5px] font-semibold uppercase tracking-wide ${
                          colIdx < 2 || key !== itemGroups[itemGroups.length - 1]
                            ? 'border-r'
                            : ''
                        }`}
                      >
                        {label}
                      </th>
                    ))
                  )}
                </tr>
              </thead>
              <tbody>
                {itemRows.map((row) => (
                  <tr key={row.index} className="border-b border-zinc-100 last:border-b-0">
                    <td className="border-r border-zinc-200 px-2 py-1.5 align-top">
                      <div className="font-mono text-[7px] font-bold text-zinc-900">{row.code}</div>
                      <div className="text-[7px] font-medium uppercase leading-snug text-zinc-700 break-words">
                        {row.description}
                      </div>
                    </td>
                    {itemGroups.map((key) => {
                      const tax = row[key];
                      return (
                        <Fragment key={key}>
                          <td className={`border-r border-zinc-200 px-2 py-1.5 text-right whitespace-nowrap text-zinc-900 ${NUMERIC_CLASS}`}>
                            {itemMoney(tax?.base)}
                          </td>
                          <td className={`border-r border-zinc-200 px-2 py-1.5 text-right whitespace-nowrap text-zinc-900 ${NUMERIC_CLASS}`}>
                            {itemAliquot(tax)}
                          </td>
                          <td
                            className={`px-2 py-1.5 text-right font-semibold whitespace-nowrap text-zinc-900 ${NUMERIC_CLASS} ${
                              key !== itemGroups[itemGroups.length - 1] ? 'border-r border-zinc-200' : ''
                            }`}
                          >
                            {itemMoney(tax?.value)}
                          </td>
                        </Fragment>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="mt-1.5 text-[7px] leading-snug text-zinc-600">
        IBS (subnacional) substitui ICMS e ISS; CBS (federal) substitui PIS e Cofins; IS incide sobre bens e
        serviços específicos (EC 132/2023). Valores em reais (R$). Alíquota efetiva = valor ÷ base de cálculo
        quando não informada no XML.
      </p>
    </DocSection>
  );
}
