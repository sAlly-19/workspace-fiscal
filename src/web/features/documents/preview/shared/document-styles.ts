/**
 * Classes visuais compartilhadas do "papel" dos documentos fiscais (DANFE, DACTE, DANFSE).
 * O papel é sempre branco (como no documento impresso / mockups), com texto em zinc escuro
 * para contraste >= 4.5:1; o tema claro/escuro atua apenas no canvas ao redor.
 */

export const DOC_WRAPPER_CLASS =
  'p-2 sm:p-4 md:p-8 min-h-full flex justify-center overflow-x-auto bg-[var(--preview-canvas-bg)] print:bg-white print:p-0';

export const DOC_PAPER_CLASS =
  'bg-white text-zinc-950 w-full rounded-xl shadow-2xl p-4 sm:p-6 font-sans select-text danfe-selectable cursor-text border border-zinc-200 print:shadow-none print:rounded-none print:border-0 print:max-w-none print:w-full print:min-w-0 print:p-0';

export const SECTION_CLASS = 'mb-3 last:mb-0';
export const SECTION_TITLE_CLASS =
  'text-[9px] font-bold uppercase tracking-[0.09em] text-zinc-900 mb-1.5 leading-none';

export const CARD_CLASS = 'rounded-lg border border-zinc-200 bg-white overflow-hidden';
export const CARD_HEADER_CLASS =
  'flex items-center justify-between gap-2 px-3 py-1.5 bg-zinc-50 border-b border-zinc-200 text-[7.5px] font-bold uppercase tracking-[0.08em] text-zinc-700';

export const FIELD_LABEL_CLASS =
  'text-[6.5px] font-semibold uppercase tracking-[0.06em] text-zinc-600 leading-tight';
export const FIELD_VALUE_CLASS = 'text-[9px] font-semibold text-zinc-900 leading-snug break-words';
export const FIELD_VALUE_MONO_CLASS =
  'font-mono text-[8.5px] font-semibold text-zinc-900 leading-snug break-all';

/** Apenas tabular numerals (sem trocar a família tipográfica para monoespaçada). */
export const NUMERIC_CLASS = '[font-variant-numeric:tabular-nums]';
