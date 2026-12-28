import { describe, it, expect } from 'vitest';
import { CURRENT_APP_VERSION, WHATS_NEW_VERSIONS, type AppVersion } from './whatsNewData';

describe('whatsNewData integrity tests', () => {
  it('should define CURRENT_APP_VERSION as 4.5.1', () => {
    expect(CURRENT_APP_VERSION).toBe('4.5.1');
  });

  it('should include all supported application versions in descending order', () => {
    const expectedVersions: AppVersion[] = ['4.5.1', '4.5.0', '4.0.0', '3.5.4', '3.5.3', '3.5.2', '3.5.1', '3.5.0', '3.0.0', '2.5.3', '2.5.2', '2.5.1', '2.5.0'];
    const actualVersions = WHATS_NEW_VERSIONS.map((v) => v.id);
    expect(actualVersions).toEqual(expectedVersions);
  });

  it('should mark only version 4.5.1 as current and demote 4.5.0', () => {
    const current = WHATS_NEW_VERSIONS.filter((version) => version.isCurrent);
    expect(current).toHaveLength(1);
    expect(current[0]).toMatchObject({
      id: '4.5.1',
      label: 'v4.5.1 (Atual)',
      subtitleText: 'Lançamento mais recente',
    });

    const previous = WHATS_NEW_VERSIONS.find((version) => version.id === '4.5.0');
    expect(previous?.isCurrent).toBe(false);
    expect(previous?.label).toBe('v4.5.0');
  });

  it('should describe the 3 fixes of version 4.5.1 in its cards', () => {
    const v451 = WHATS_NEW_VERSIONS.find((version) => version.id === '4.5.1')!;
    expect(v451.cards).toHaveLength(3);

    const content = v451.cards
      .map((card) => `${card.title} ${card.description}`)
      .join(' ')
      .toLowerCase();

    expect(content).toContain('busca');
    expect(content).toContain('nf view');
    expect(content).toContain('data');
    expect(content).toContain('histórico');
    expect(content).toContain('empresa');
    expect(content).toContain('cabeçalho');
  });

  it('should ensure each version contains exactly 3 detailed cards with required visual classes', () => {
    for (const version of WHATS_NEW_VERSIONS) {
      expect(version.cards).toHaveLength(3);
      for (const card of version.cards) {
        expect(card.id).toBeTruthy();
        expect(card.title).toBeTruthy();
        expect(card.badgeText).toBeTruthy();
        expect(card.description).toBeTruthy();
        expect(card.icon).toBeDefined();
        expect(card.iconClasses).toMatch(/bg-(purple|blue|emerald)-500\/10/);
        expect(card.hoverBorderClasses).toMatch(/hover:border-(purple|blue|emerald)-300/);
        expect(card.badgeClasses).toMatch(/text-(purple|blue|emerald)/);
      }
    }
  });

  it('should preserve all bullet points and prefixes when present', () => {
    const v350 = WHATS_NEW_VERSIONS.find((v) => v.id === '3.5.0')!;
    const card1 = v350.cards[0];
    expect(card1.bullets).toBeDefined();
    expect(card1.bullets?.length).toBe(2);
    expect(card1.bullets?.[0].boldPrefix).toBe('Filtro Rápido por Modelo no Card: ');

    const v251 = WHATS_NEW_VERSIONS.find((v) => v.id === '2.5.1')!;
    for (const card of v251.cards) {
      expect(card.bullets).toBeUndefined();
    }

    const v250 = WHATS_NEW_VERSIONS.find((v) => v.id === '2.5.0')!;
    const zipCard = v250.cards.find((c) => c.id === '2.5.0-importacao-massa');
    expect(zipCard?.bullets?.some((b) => b.text.includes('.zip'))).toBe(true);
  });
});

