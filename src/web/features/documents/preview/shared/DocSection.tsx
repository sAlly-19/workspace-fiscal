import type { ReactNode } from 'react';
import { SECTION_CLASS, SECTION_TITLE_CLASS } from './document-styles';

export interface DocSectionProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

/** Seção padrão do documento: título em caixa alta fora do card e espaçamento consistente. */
export function DocSection({ title, children, className = '' }: DocSectionProps) {
  return (
    <section className={`${SECTION_CLASS} ${className}`.trim()}>
      {title ? <h3 className={SECTION_TITLE_CLASS}>{title}</h3> : null}
      {children}
    </section>
  );
}
