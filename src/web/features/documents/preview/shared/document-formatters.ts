/**
 * Formatação de exibição (pt-BR) e derivações visuais para os documentos fiscais.
 * Não altera cálculos fiscais: apenas converte valores já extraídos para leitura humana.
 */

export function toFiniteNumber(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const raw = value.trim();
    if (!raw) return 0;
    const normalized = raw.includes(',') ? raw.replace(/\./g, '').replace(',', '.') : raw;
    const parsed = Number.parseFloat(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function formatNumberBr(value: unknown, minDigits = 2, maxDigits = minDigits): string {
  const parsed = toFiniteNumber(value);
  const safe = Object.is(parsed, -0) ? 0 : parsed;
  return safe.toLocaleString('pt-BR', {
    minimumFractionDigits: minDigits,
    maximumFractionDigits: maxDigits,
  });
}

export function formatBrl(value: unknown): string {
  const parsed = toFiniteNumber(value);
  const abs = Math.abs(parsed);
  return `${parsed < 0 ? '-' : ''}R$ ${formatNumberBr(abs, 2, 2)}`;
}

export function formatPercentBr(value: unknown, digits = 2): string {
  const parsed = toFiniteNumber(value);
  return `${formatNumberBr(parsed, digits, digits)}%`;
}

/** Quantidades/valores unitários preservam até 4 casas, sem zeros supérfluos. */
export function formatQuantityBr(value: unknown): string {
  return formatNumberBr(value, 2, 4);
}

/** Peso com 3 casas decimais (padrão dos documentos de transporte). */
export function formatWeightBr(value: unknown): string {
  return formatNumberBr(value, 3, 3);
}

/** Alíquota efetiva derivada (valor ÷ base), usada quando o XML não traz a alíquota no total. */
export function effectiveAliquot(value: unknown, base: unknown): number | null {
  const v = toFiniteNumber(value);
  const b = toFiniteNumber(base);
  if (v <= 0 || b <= 0) return null;
  return (v / b) * 100;
}

export function formatAccessKey(key: unknown): string {
  if (key === undefined || key === null) return '';
  let raw: string;
  if (typeof key === 'string') raw = key;
  else if (typeof key === 'number') raw = Number.isFinite(key) ? String(key) : '';
  else if (typeof key === 'object') {
    const record = key as Record<string, unknown>;
    const candidate = record['#text'] ?? record._text ?? record.accessKey;
    raw = typeof candidate === 'string' || typeof candidate === 'number' ? String(candidate) : '';
  } else {
    raw = '';
  }
  const clean = raw.replace(/\s+/g, '');
  if (!clean) return '';
  return clean.match(/.{1,4}/g)?.join(' ') || clean;
}
