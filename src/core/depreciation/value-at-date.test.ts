import { describe, it, expect } from 'vitest';
import { generateSchedule, type DepreciationMonth } from './calculate';
import {
  resolveAssetValueAtDate,
  getAssetValueAtDateBounds,
  type ResolveAssetValueAtDateInput,
} from './value-at-date';

const baseSchedule: DepreciationMonth[] = generateSchedule({
  acquisitionValue: 120_000,
  annualRate: 10,
  acquisitionDate: '2026-01-01',
  depreciationRule: 'PROPORTIONAL',
});

function resolve(overrides: Partial<ResolveAssetValueAtDateInput>) {
  return resolveAssetValueAtDate({
    selectedDate: '2026-02-15',
    acquisitionDate: '2026-01-01',
    acquisitionValue: 120_000,
    schedule: baseSchedule,
    ...overrides,
  });
}

describe('resolveAssetValueAtDate — cálculo proporcional por dia', () => {
  it('calcula fração linear no meio de um mês de 28 dias', () => {
    const result = resolve({ selectedDate: '2026-02-15' });

    expect(result.status).toBe('ok');
    if (result.status !== 'ok') return;

    expect(result.competence).toBe('2026-02');
    expect(result.day).toBe(15);
    expect(result.daysInMonth).toBe(28);
    expect(result.hasScheduleRow).toBe(true);
    expect(result.monthFullValue).toBe(1000);
    // 1000 * 15 / 28 = 535.714... -> 536
    expect(result.monthAccruedValue).toBe(536);
    // acumulado anterior (jan/2026) = 1000
    expect(result.accumulatedValue).toBe(1536);
    expect(result.currentValue).toBe(118_464);
    expect(result.writeOffValue).toBe(118_464);
  });

  it('fecha exatamente com a linha do cronograma no último dia do mês', () => {
    const lastDay = resolve({ selectedDate: '2026-02-28' });
    const row = baseSchedule.find((m) => m.competence === '2026-02')!;

    expect(lastDay.status).toBe('ok');
    if (lastDay.status !== 'ok') return;

    expect(lastDay.monthAccruedValue).toBe(row.depreciationValue);
    expect(lastDay.accumulatedValue).toBe(row.accumulatedValue);
    expect(lastDay.currentValue).toBe(row.currentValue);
    expect(lastDay.accumulatedValue).toBe(2000);
    expect(lastDay.currentValue).toBe(118_000);
  });

  it('usa a quantidade real de dias em mês de 31 dias', () => {
    const result = resolve({ selectedDate: '2026-03-15' });

    expect(result.status).toBe('ok');
    if (result.status !== 'ok') return;

    // 1000 * 15 / 31 = 483.870... -> 484
    expect(result.monthAccruedValue).toBe(484);
    // acumulado anterior (jan + fev) = 2000
    expect(result.accumulatedValue).toBe(2484);
    expect(result.currentValue).toBe(117_516);
  });

  it('considera fevereiro bissexto com 29 dias', () => {
    const midMonth = resolve({ selectedDate: '2028-02-15' });
    const lastDay = resolve({ selectedDate: '2028-02-29' });

    expect(midMonth.status).toBe('ok');
    if (midMonth.status !== 'ok') return;

    expect(midMonth.daysInMonth).toBe(29);
    // 1000 * 15 / 29 = 517.241... -> 517
    expect(midMonth.monthAccruedValue).toBe(517);
    // jan/2026 .. jan/2028 = 25 competências * 1000
    expect(midMonth.accumulatedValue).toBe(25_517);

    expect(lastDay.status).toBe('ok');
    if (lastDay.status !== 'ok') return;
    expect(lastDay.monthAccruedValue).toBe(1000);
    expect(lastDay.accumulatedValue).toBe(26_000);
  });

  it('aceita data de aquisição em ISO com horário e em Date UTC sem deslocar o dia', () => {
    const fromIso = resolve({
      selectedDate: '2026-02-15',
      acquisitionDate: '2026-01-01T00:00:00.000Z',
    });
    const fromDate = resolve({
      selectedDate: '2026-02-15',
      acquisitionDate: new Date(Date.UTC(2026, 0, 1)),
    });

    expect(fromIso.status).toBe('ok');
    expect(fromDate.status).toBe('ok');
    if (fromIso.status !== 'ok' || fromDate.status !== 'ok') return;

    expect(fromIso.accumulatedValue).toBe(1536);
    expect(fromDate.accumulatedValue).toBe(1536);
  });

  describe('regra PROPORTIONAL no mês de aquisição', () => {
    const schedule = generateSchedule({
      acquisitionValue: 120_000,
      annualRate: 10,
      acquisitionDate: '2026-01-15',
      depreciationRule: 'PROPORTIONAL',
    });
    // Jan/2026 (31 dias, aquisição dia 15): 17 dias restantes => 1000 * 17/31 = 548
    const params = {
      acquisitionDate: '2026-01-15',
      acquisitionValue: 120_000,
      schedule,
    };

    it('conta os dias a partir da aquisição, inclusive', () => {
      const result = resolve({ ...params, selectedDate: '2026-01-15' });

      expect(result.status).toBe('ok');
      if (result.status !== 'ok') return;

      expect(result.monthFullValue).toBe(548);
      // 548 * 1/17 = 32.235... -> 32
      expect(result.monthAccruedValue).toBe(32);
      expect(result.accumulatedValue).toBe(32);
      expect(result.currentValue).toBe(119_968);
    });

    it('distribui proporcionalmente os dias restantes do mês', () => {
      const result = resolve({ ...params, selectedDate: '2026-01-23' });

      expect(result.status).toBe('ok');
      if (result.status !== 'ok') return;

      // 9 dias decorridos de 17 => 548 * 9/17 = 290.117... -> 290
      expect(result.monthAccruedValue).toBe(290);
      expect(result.accumulatedValue).toBe(290);
    });

    it('fecha em 100% no último dia do mês de aquisição', () => {
      const result = resolve({ ...params, selectedDate: '2026-01-31' });
      const firstRow = schedule[0];

      expect(result.status).toBe('ok');
      if (result.status !== 'ok') return;

      expect(result.monthAccruedValue).toBe(firstRow.depreciationValue);
      expect(result.accumulatedValue).toBe(firstRow.accumulatedValue);
      expect(result.currentValue).toBe(firstRow.currentValue);
    });

    it('continua proporcional por dia nos meses seguintes', () => {
      const result = resolve({ ...params, selectedDate: '2026-02-15' });

      expect(result.status).toBe('ok');
      if (result.status !== 'ok') return;

      // acumulado jan = 548; fev (28 dias): 15/28 de 1000 = 536
      expect(result.monthAccruedValue).toBe(536);
      expect(result.accumulatedValue).toBe(1084);
      expect(result.currentValue).toBe(118_916);
    });
  });

  describe('regra MONTH_OF_ACQUISITION', () => {
    const schedule = generateSchedule({
      acquisitionValue: 120_000,
      annualRate: 10,
      acquisitionDate: '2026-03-10',
      depreciationRule: 'MONTH_OF_ACQUISITION',
    });
    const params = {
      acquisitionDate: '2026-03-10',
      acquisitionValue: 120_000,
      schedule,
    };

    it('deprecia o mês inteiro proporcionalmente aos dias corridos', () => {
      const result = resolve({ ...params, selectedDate: '2026-03-10' });

      expect(result.status).toBe('ok');
      if (result.status !== 'ok') return;

      // 1000 * 10/31 = 322.580... -> 323
      expect(result.monthAccruedValue).toBe(323);
      expect(result.accumulatedValue).toBe(323);
      expect(result.currentValue).toBe(119_677);
    });

    it('fecha no último dia do mês com o valor cheio da linha', () => {
      const result = resolve({ ...params, selectedDate: '2026-03-31' });
      const row = schedule[0];

      expect(result.status).toBe('ok');
      if (result.status !== 'ok') return;

      expect(result.accumulatedValue).toBe(row.accumulatedValue);
      expect(result.currentValue).toBe(row.currentValue);
    });
  });

  describe('regra NEXT_MONTH', () => {
    const schedule = generateSchedule({
      acquisitionValue: 120_000,
      annualRate: 10,
      acquisitionDate: '2026-03-10',
      depreciationRule: 'NEXT_MONTH',
    });
    const params = {
      acquisitionDate: '2026-03-10',
      acquisitionValue: 120_000,
      schedule,
    };

    it('retorna acumulado zero no mês de aquisição sem linha no cronograma', () => {
      const result = resolve({ ...params, selectedDate: '2026-03-20' });

      expect(result.status).toBe('ok');
      if (result.status !== 'ok') return;

      expect(result.competence).toBe('2026-03');
      expect(result.hasScheduleRow).toBe(false);
      expect(result.monthFullValue).toBe(0);
      expect(result.monthAccruedValue).toBe(0);
      expect(result.accumulatedValue).toBe(0);
      expect(result.currentValue).toBe(120_000);
      expect(result.writeOffValue).toBe(120_000);
    });

    it('calcula proporcionalmente no primeiro mês efetivo de depreciação', () => {
      const midMonth = resolve({ ...params, selectedDate: '2026-04-15' });
      const lastDay = resolve({ ...params, selectedDate: '2026-04-30' });

      expect(midMonth.status).toBe('ok');
      if (midMonth.status !== 'ok') return;

      expect(midMonth.competence).toBe('2026-04');
      expect(midMonth.hasScheduleRow).toBe(true);
      // abril/2026 tem 30 dias: 1000 * 15/30 = 500
      expect(midMonth.monthAccruedValue).toBe(500);
      expect(midMonth.accumulatedValue).toBe(500);

      expect(lastDay.status).toBe('ok');
      if (lastDay.status !== 'ok') return;
      expect(lastDay.accumulatedValue).toBe(schedule[0].accumulatedValue);
    });
  });

  it('na linha residual final usa o próprio valor residual como base diária e zera no último dia', () => {
    const schedule: DepreciationMonth[] = [
      { competence: '2026-01', depreciationValue: 833, accumulatedValue: 833, currentValue: 167 },
      { competence: '2026-02', depreciationValue: 167, accumulatedValue: 1000, currentValue: 0, isLastResidual: true },
    ];

    const midMonth = resolve({
      selectedDate: '2026-02-14',
      acquisitionValue: 1000,
      schedule,
    });

    expect(midMonth.status).toBe('ok');
    if (midMonth.status !== 'ok') return;

    // 167 * 14/28 = 83.5 -> 84
    expect(midMonth.monthFullValue).toBe(167);
    expect(midMonth.monthAccruedValue).toBe(84);
    expect(midMonth.accumulatedValue).toBe(917);
    expect(midMonth.currentValue).toBe(83);
    expect(midMonth.writeOffValue).toBe(83);

    const lastDay = resolve({
      selectedDate: '2026-02-28',
      acquisitionValue: 1000,
      schedule,
    });

    expect(lastDay.status).toBe('ok');
    if (lastDay.status !== 'ok') return;
    expect(lastDay.accumulatedValue).toBe(1000);
    expect(lastDay.currentValue).toBe(0);
    expect(lastDay.writeOffValue).toBe(0);
  });

  it('valida datas fora do intervalo permitido', () => {
    expect(resolve({ selectedDate: '2025-12-31' }).status).toBe('before_acquisition');
    expect(resolve({ selectedDate: '2026-01-01' }).status).toBe('ok');
    expect(resolve({ selectedDate: '2035-12-31' }).status).toBe('ok');
    expect(resolve({ selectedDate: '2036-01-01' }).status).toBe('after_schedule');
  });

  it('rejeita datas inexistentes ou malformadas', () => {
    expect(resolve({ selectedDate: '2026-02-30' }).status).toBe('invalid_date');
    expect(resolve({ selectedDate: '2026-13-01' }).status).toBe('invalid_date');
    expect(resolve({ selectedDate: '15/02/2026' }).status).toBe('invalid_date');
    expect(resolve({ selectedDate: '' }).status).toBe('invalid_date');
  });

  describe('bem baixado (DISPOSED)', () => {
    const disposedSchedule = baseSchedule.filter((m) => m.competence <= '2026-06');
    const params = {
      acquisitionDate: '2026-01-01',
      acquisitionValue: 120_000,
      schedule: disposedSchedule,
      disposedAt: '2026-06-20',
    };

    it('calcula o valor proporcional na data da baixa', () => {
      const result = resolve({ ...params, selectedDate: '2026-06-20' });

      expect(result.status).toBe('ok');
      if (result.status !== 'ok') return;

      // jun/2026 tem 30 dias: 1000 * 20/30 = 666.666... -> 667
      expect(result.monthAccruedValue).toBe(667);
      // acumulado jan..mai = 5000
      expect(result.accumulatedValue).toBe(5667);
      expect(result.currentValue).toBe(114_333);
      expect(result.writeOffValue).toBe(114_333);
    });

    it('rejeita datas posteriores à baixa registrada', () => {
      expect(resolve({ ...params, selectedDate: '2026-06-21' }).status).toBe('after_disposal');
      expect(resolve({ ...params, selectedDate: '2026-07-01' }).status).toBe('after_disposal');
    });

    it('mantém valor zerado após o fim do cronograma desde que antes da baixa', () => {
      const fullSchedule = baseSchedule.slice(0, 3); // jan..mar/2026, totalmente depreciado se ajustarmos o valor
      const customSchedule: DepreciationMonth[] = [
        { competence: '2026-01', depreciationValue: 60_000, accumulatedValue: 60_000, currentValue: 60_000 },
        { competence: '2026-02', depreciationValue: 60_000, accumulatedValue: 120_000, currentValue: 0 },
      ];
      const result = resolve({
        selectedDate: '2026-05-10',
        acquisitionDate: '2026-01-01',
        acquisitionValue: 120_000,
        schedule: customSchedule,
        disposedAt: '2026-06-20',
      });

      expect(result.status).toBe('ok');
      if (result.status !== 'ok') return;

      expect(result.competence).toBe('2026-05');
      expect(result.hasScheduleRow).toBe(false);
      expect(result.monthFullValue).toBe(0);
      expect(result.monthAccruedValue).toBe(0);
      expect(result.accumulatedValue).toBe(120_000);
      expect(result.currentValue).toBe(0);
      expect(fullSchedule.length).toBe(3);
    });

    it('limita a data máxima à data exata da baixa', () => {
      const bounds = getAssetValueAtDateBounds(params);

      expect(bounds).toEqual({ min: '2026-01-01', max: '2026-06-20' });
    });
  });
});

describe('getAssetValueAtDateBounds', () => {
  it('usa a aquisição como mínimo e o último dia da última competência como máximo', () => {
    const bounds = getAssetValueAtDateBounds({
      acquisitionDate: '2026-01-15T00:00:00.000Z',
      schedule: [
        { competence: '2026-01', depreciationValue: 100, accumulatedValue: 100, currentValue: 900 },
        { competence: '2026-02', depreciationValue: 100, accumulatedValue: 200, currentValue: 800 },
      ],
    });

    expect(bounds).toEqual({ min: '2026-01-15', max: '2026-02-28' });
  });

  it('considera ano bissexto no último dia do cronograma', () => {
    const bounds = getAssetValueAtDateBounds({
      acquisitionDate: new Date(Date.UTC(2028, 0, 1)),
      schedule: [
        { competence: '2028-02', depreciationValue: 100, accumulatedValue: 100, currentValue: 900 },
      ],
    });

    expect(bounds).toEqual({ min: '2028-01-01', max: '2028-02-29' });
  });
});
