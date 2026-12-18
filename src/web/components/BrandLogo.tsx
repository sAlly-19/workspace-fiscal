import React from 'react';

export interface BrandLogoProps {
  /** Tamanho predefinido do ícone e da tipografia */
  size?: 'sm' | 'md' | 'lg';
  /** Exibe o texto "Workspace Fiscal" ao lado do ícone */
  showText?: boolean;
  /** Encapsula o ícone em um container quadrado com borda sutil */
  withBadge?: boolean;
  /** Classes adicionais opcionalmente aplicadas ao wrapper */
  className?: string;
}

const SIZE_CONFIG = {
  sm: {
    icon: 20,
    badge: 'w-7 h-7 rounded-lg',
    text: 'text-sm font-semibold tracking-tight',
    gap: 'gap-2',
  },
  md: {
    icon: 24,
    badge: 'w-9 h-9 rounded-xl',
    text: 'text-base font-semibold tracking-tight',
    gap: 'gap-2.5',
  },
  lg: {
    icon: 36,
    badge: 'w-12 h-12 rounded-2xl',
    text: 'text-xl font-bold tracking-tight',
    gap: 'gap-3',
  },
} as const;

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showText = false,
  withBadge = false,
  className = '',
}) => {
  const config = SIZE_CONFIG[size];

  const svgIcon = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={config.icon}
      height={config.icon}
      fill="none"
      aria-hidden="true"
      className="shrink-0 select-none"
    >
      {/* Segmentos neutros: zinc-900 no tema claro, zinc-50 no tema escuro */}
      <polygon
        points="242,64 184,64 64,184 64,242 152,242 242,152"
        className="fill-[var(--brand-ink)] transition-colors duration-150"
      />
      {/* Segmentos de destaque: emerald-500 (#10B981) */}
      <polygon
        points="270,64 328,64 448,184 448,242 360,242 270,152"
        className="fill-emerald-500"
      />
      <polygon
        points="64,270 152,270 242,360 242,448 184,448 64,328"
        className="fill-emerald-500"
      />
      <polygon
        points="448,270 360,270 270,360 270,448 328,448 448,328"
        className="fill-[var(--brand-ink)] transition-colors duration-150"
      />
    </svg>
  );

  return (
    <div
      data-testid="brand-logo"
      className={`inline-flex items-center ${config.gap} ${className}`}
    >
      {withBadge ? (
        <div
          className={`${config.badge} inline-flex shrink-0 items-center justify-center border border-[var(--brand-badge-border)] bg-[var(--brand-badge-bg)] transition-colors duration-150`}
        >
          {svgIcon}
        </div>
      ) : (
        svgIcon
      )}

      {showText && (
        <span
          className={`${config.text} whitespace-nowrap text-[var(--brand-ink)] transition-colors duration-150`}
        >
          Workspace Fiscal
        </span>
      )}
    </div>
  );
};

export default BrandLogo;
