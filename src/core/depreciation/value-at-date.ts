import type { DepreciationMonth } from './calculate';

export type AssetValueAtDateErrorStatus =
  | 'invalid_date'
  | 'before_acquisition'
  | 'after_schedule'
  | 'after_disposal';

export interface ResolveAssetValueAtDateInput {
  /** Data selecionada no formato YYYY-MM-DD. */
  selectedDate: string;
  acquisitionDate: Date | string;
  /** Valor de aquisição em centavos. */
  acquisitionValue: number;
  schedule: DepreciationMonth[];
  /** Data da baixa registrada (YYYY-MM-DD ou ISO); somente para bens baixados. */
  disposedAt?: Date | string | null;
}

export interface AssetValueAtDateOkResult {
  status: 'ok';
  selectedDate: string;
  competence: string;
  day: number;
  daysInMonth: number;
  hasScheduleRow: boolean;
  acquisitionValue: number;
  monthFullValue: number;
  monthAccruedValue: number;
  accumulatedValue: number;
  currentValue: number;
  writeOffValue: number;
}

export interface AssetValueAtDateErrorResult {
  status: AssetValueAtDateErrorStatus;
  selectedDate: string;
  acquisitionValue: number;
}

export type AssetValueAtDateResult =
  | AssetValueAtDateOkResult
  | AssetValueAtDateErrorResult;

export interface AssetValueAtDateBoundsInput {
  acquisitionDate: Date | string;
  schedule: DepreciationMonth[];
  disposedAt?: Date | string | null;
}

export interface AssetValueAtDateBounds {
  min: string;
  max: string;
}

interface CalendarDate {
  year: number;
  month: number;
  day: number;
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (month < 1 || month > 12 || day < 1) return false;
  return day <= daysInMonth(year, month);
}

function toIsoDate(parts: CalendarDate): string {
  return `${parts.year}-${pad2(parts.month)}-${pad2(parts.day)}`;
}

function competenceOf(parts: CalendarDate): string {
  return `${parts.year}-${pad2(parts.month)}`;
}

/** Interpreta a data sem deslocar o dia por fuso horário. */
function parseDateValue(value: Date | string | null | undefined): CalendarDate | null {
  if (value == null) return null;

  if (typeof value === 'string') {
    const iso = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) {
      const year = Number(iso[1]);
      const month = Number(iso[2]);
      const day = Number(iso[3]);
      return isValidCalendarDate(year, month, day) ? { year, month, day } : null;
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return null;
    return parseDateObject(parsed);
  }

  return parseDateObject(value);
}

function parseDateObject(date: Date): CalendarDate | null {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;

  if (
    date.getUTCHours() === 0 &&
    date.getUTCMinutes() === 0 &&
    date.getUTCSeconds() === 0 &&
    date.getUTCMilliseconds() === 0
  ) {
    return {
      year: date.getUTCFullYear(),
      month: date.getUTCMonth() + 1,
      day: date.getUTCDate(),
    };
  }

  if (
    date.getHours() === 0 &&
    date.getMinutes() === 0 &&
    date.getSeconds() === 0 &&
    date.getMilliseconds() === 0
  ) {
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
    };
  }

  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  };
}

function parseSelectedDate(selectedDate: string): CalendarDate | null {
  if (typeof selectedDate !== 'string') return null;
  const match = selectedDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return isValidCalendarDate(year, month, day) ? { year, month, day } : null;
}

function errorResult(
  status: AssetValueAtDateErrorStatus,
  selectedDate: string,
  acquisitionValue: number
): AssetValueAtDateErrorResult {
  return { status, selectedDate, acquisitionValue };
}

/**
 * Calcula o valor do bem em uma data específica (consulta simulatória).
 * Proporção diária: dia civil / dias do mês, incluindo o dia selecionado.
 * No mês de aquisição com regra PROPORTIONAL, os dias contam a partir da aquisição.
 * No último dia da competência o resultado coincide com a linha do cronograma.
 */
export function resolveAssetValueAtDate(input: ResolveAssetValueAtDateInput): AssetValueAtDateResult {
  const { acquisitionValue, schedule } = input;
  const selected = parseSelectedDate(input.selectedDate);
  const acquisition = parseDateValue(input.acquisitionDate);

  if (!selected || !acquisition) {
    return errorResult('invalid_date', input.selectedDate ?? '', acquisitionValue);
  }

  const selectedIso = toIsoDate(selected);
  const acquisitionIso = toIsoDate(acquisition);
  if (selectedIso < acquisitionIso) {
    return errorResult('before_acquisition', selectedIso, acquisitionValue);
  }

  const disposed = parseDateValue(input.disposedAt);
  const disposedIso = disposed ? toIsoDate(disposed) : null;
  if (disposedIso && selectedIso > disposedIso) {
    return errorResult('after_disposal', selectedIso, acquisitionValue);
  }

  const competence = competenceOf(selected);
  const lastCompetence = schedule.length > 0 ? schedule[schedule.length - 1].competence : null;
  if (!disposedIso && (!lastCompetence || competence > lastCompetence)) {
    return errorResult('after_schedule', selectedIso, acquisitionValue);
  }

  let previousAccumulated = 0;
  for (const row of schedule) {
    if (row.competence < competence) {
      previousAccumulated = row.accumulatedValue;
    } else {
      break;
    }
  }

  const row = schedule.find((m) => m.competence === competence);
  const day = selected.day;
  const dim = daysInMonth(selected.year, selected.month);
  const acquisitionCompetence = competenceOf(acquisition);

  let monthFullValue = 0;
  let monthAccruedValue = 0;
  let hasScheduleRow = false;

  if (row) {
    hasScheduleRow = true;
    monthFullValue = row.depreciationValue;

    if (row.isFirstProportional && competence === acquisitionCompetence) {
      const totalDays = dim - acquisition.day + 1;
      const elapsedDays = Math.min(Math.max(day - acquisition.day + 1, 0), totalDays);
      if (elapsedDays >= totalDays) {
        monthAccruedValue = row.depreciationValue;
      } else if (elapsedDays > 0) {
        monthAccruedValue = Math.round((row.depreciationValue * elapsedDays) / totalDays);
      }
    } else if (day >= dim) {
      monthAccruedValue = row.depreciationValue;
    } else {
      monthAccruedValue = Math.round((row.depreciationValue * day) / dim);
    }
  }

  const accumulatedValue = Math.min(acquisitionValue, previousAccumulated + monthAccruedValue);
  const currentValue = Math.max(0, acquisitionValue - accumulatedValue);

  return {
    status: 'ok',
    selectedDate: selectedIso,
    competence,
    day,
    daysInMonth: dim,
    hasScheduleRow,
    acquisitionValue,
    monthFullValue,
    monthAccruedValue,
    accumulatedValue,
    currentValue,
    writeOffValue: currentValue,
  };
}

/**
 * Limites do campo de data: aquisição até a data da baixa (bem baixado)
 * ou até o último dia da última competência do cronograma (bem ativo).
 */
export function getAssetValueAtDateBounds(input: AssetValueAtDateBoundsInput): AssetValueAtDateBounds {
  const acquisition = parseDateValue(input.acquisitionDate);
  const min = acquisition ? toIsoDate(acquisition) : '';

  const disposed = parseDateValue(input.disposedAt);
  if (disposed) {
    return { min, max: toIsoDate(disposed) };
  }

  const last = input.schedule[input.schedule.length - 1];
  if (last) {
    const match = last.competence.match(/^(\d{4})-(\d{2})$/);
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      if (month >= 1 && month <= 12) {
        return { min, max: toIsoDate({ year, month, day: daysInMonth(year, month) }) };
      }
    }
  }

  return { min, max: min };
}
