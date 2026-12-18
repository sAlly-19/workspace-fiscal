import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { BrandLogo } from './BrandLogo';

describe('BrandLogo', () => {
  it('renders the 88px animated mark with four staggered blocks', () => {
    const html = renderToStaticMarkup(
      <BrandLogo size="xl" withBadge animated showText />
    );

    expect(html).toContain('data-size="xl"');
    expect(html).toContain('data-animated="true"');
    expect(html).toContain('width="88"');
    expect(html).toContain('height="88"');
    expect(html).toContain('rounded-[18px]');
    expect(html).toContain('brand-badge--animated');
    expect((html.match(/brand-block /g) || []).length).toBe(4);

    expect(html).toContain('animation-delay:0ms');
    expect(html).toContain('animation-delay:70ms');
    expect(html).toContain('animation-delay:140ms');
    expect(html).toContain('animation-delay:210ms');
  });

  it('keeps the mark static by default (sm headers)', () => {
    const html = renderToStaticMarkup(<BrandLogo size="sm" withBadge />);

    expect(html).toContain('data-animated="false"');
    expect(html).not.toContain('brand-block');
    expect(html).not.toContain('brand-badge--animated');
  });
});
