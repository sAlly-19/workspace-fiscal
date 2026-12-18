import React from 'react';

export interface BrandLogoProps {
  /** Tamanho predefinido do ícone e da tipografia */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Exibe o texto "Workspace Fiscal" ao lado do ícone */
  showText?: boolean;
  /** Encapsula o ícone em um container quadrado com borda sutil */
  withBadge?: boolean;
  /** Executa a animação "Montagem de blocos" nos segmentos do logotipo */
  animated?: boolean;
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
  xl: {
    icon: 88,
    badge: 'w-[104px] h-[104px] rounded-[18px] p-2',
    text: 'text-2xl font-bold tracking-tight',
    gap: 'gap-4',
  },
} as const;

type BrandSegment = {
  points: string;
  accent: boolean;
  dx: number;
  dy: number;
  delay: number;
};

/**
 * Sequência da animação "Montagem de blocos" (loop contínuo, 1x):
 * superior esquerdo (0ms), superior direito (70ms),
 * inferior direito (140ms), inferior esquerdo (210ms).
 */
const SEGMENTS: BrandSegment[] = [
  {
    points: '242,64 184,64 64,184 64,242 152,242 242,152',
    accent: false,
    dx: -16,
    dy: -16,
    delay: 0,
  },
  {
    points: '270,64 328,64 448,184 448,242 360,242 270,152',
    accent: true,
    dx: 16,
    dy: -16,
    delay: 70,
  },
  {
    points: '448,270 360,270 270,360 270,448 328,448 448,328',
    accent: false,
    dx: 16,
    dy: 16,
    delay: 140,
  },
  {
    points: '64,270 152,270 242,360 242,448 184,448 64,328',
    accent: true,
    dx: -16,
    dy: 16,
    delay: 210,
  },
];

type BrandStyle = React.CSSProperties & {
  '--brand-shift-x'?: string;
  '--brand-shift-y'?: string;
  '--brand-hover-x'?: string;
  '--brand-hover-y'?: string;
};

function segmentClass(accent: boolean): string {
  return accent
    ? 'fill-emerald-500'
    : 'fill-[var(--brand-ink)] transition-colors duration-150';
}

function StaticMark({ size }: { size: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className="shrink-0 select-none"
    >
      {SEGMENTS.map((segment) => (
        <polygon
          key={segment.points}
          points={segment.points}
          className={segmentClass(segment.accent)}
        />
      ))}
    </svg>
  );
}

function AnimatedMark({ size }: { size: number }) {
  return (
    <span
      aria-hidden="true"
      className="brand-mark relative inline-block shrink-0 select-none"
      style={{ width: size, height: size }}
    >
      {SEGMENTS.map((segment) => (
        <span
          key={segment.points}
          className="brand-block absolute inset-0 block"
          style={
            {
              animationDelay: `${segment.delay}ms`,
              '--brand-shift-x': `${segment.dx}px`,
              '--brand-shift-y': `${segment.dy}px`,
            } as BrandStyle
          }
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 512 512"
            width={size}
            height={size}
            fill="none"
            aria-hidden="true"
            className={`block h-full w-full select-none ${
              segment.accent ? 'brand-segment brand-segment--accent' : ''
            }`}
            style={
              segment.accent
                ? ({
                    '--brand-hover-x': `${segment.dx > 0 ? 2 : -2}px`,
                    '--brand-hover-y': `${segment.dy > 0 ? 2 : -2}px`,
                  } as BrandStyle)
                : undefined
            }
          >
            <polygon points={segment.points} className={segmentClass(segment.accent)} />
          </svg>
        </span>
      ))}
    </span>
  );
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showText = false,
  withBadge = false,
  animated = false,
  className = '',
}) => {
  const config = SIZE_CONFIG[size];
  const icon = animated ? (
    <AnimatedMark size={config.icon} />
  ) : (
    <StaticMark size={config.icon} />
  );

  const badgeTone =
    size === 'xl'
      ? 'border-zinc-200 bg-zinc-100/80 dark:border-zinc-800 dark:bg-zinc-900/90'
      : 'border-[var(--brand-badge-border)] bg-[var(--brand-badge-bg)]';

  return (
    <div
      data-testid="brand-logo"
      data-size={size}
      data-animated={animated ? 'true' : 'false'}
      className={`inline-flex items-center ${config.gap} ${className}`}
    >
      {withBadge ? (
        <div
          className={`${config.badge} ${badgeTone} inline-flex shrink-0 items-center justify-center border transition-colors duration-150 ${
            animated ? 'brand-badge brand-badge--animated' : ''
          }`}
        >
          {icon}
        </div>
      ) : (
        icon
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
