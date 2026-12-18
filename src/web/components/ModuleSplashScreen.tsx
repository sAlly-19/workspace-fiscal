import { useEffect, useRef, useState } from 'react';
import { BrandLogo } from './BrandLogo';
import { useWorkspaceStore } from '../stores/workspace.store';

export type ModuleSplashKey = 'nfview' | 'depreciation' | 'buscador';

export interface ModuleSplashMessages {
  line1?: string;
  line2?: string | null;
}

export interface ModuleSplashScreenProps {
  module: ModuleSplashKey;
  /** Usa overlay em tela cheia (boot inicial do app). Em módulos, ocupa apenas a área de conteúdo. */
  fullScreen?: boolean;
  /** Atraso anti-flicker: se o carregamento terminar antes, o splash nunca é exibido. */
  delayMs?: number;
  messages?: ModuleSplashMessages;
  className?: string;
  /** Disparado quando o atraso termina e o splash torna-se visível. */
  onFinish?: () => void;
}

const MODULE_CONTENT: Record<
  ModuleSplashKey,
  { title: string; line1: string; line2: string }
> = {
  nfview: {
    title: 'NF View',
    line1: 'Carregando repositório de documentos XML...',
    line2: 'Indexando notas fiscais locais...',
  },
  depreciation: {
    title: 'Depreciação Fiscal',
    line1: 'Sincronizando ativos e quotas da competência...',
    line2: 'Calculando depreciação linear em centavos...',
  },
  buscador: {
    title: 'Buscador NF',
    line1: 'Verificando certificado A1 e fila SEFAZ...',
    line2: 'Sincronizando cursores NSU e ambiente nacional...',
  },
};

export function ModuleSplashScreen({
  module,
  fullScreen = false,
  delayMs = 150,
  messages,
  className = '',
  onFinish,
}: ModuleSplashScreenProps) {
  const [isVisible, setIsVisible] = useState(delayMs <= 0);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const theme = useWorkspaceStore((state) => state.settings?.theme || 'dark');

  useEffect(() => {
    if (delayMs <= 0) {
      setIsVisible(true);
      onFinishRef.current?.();
      return;
    }

    const timer = setTimeout(() => {
      setIsVisible(true);
      onFinishRef.current?.();
    }, delayMs);

    return () => clearTimeout(timer);
  }, [delayMs]);

  if (!isVisible) return null;

  const content = MODULE_CONTENT[module];
  const line1 = messages?.line1 ?? content.line1;
  const line2 = messages?.line2 === undefined ? content.line2 : messages.line2;

  const containerClasses = fullScreen
    ? `theme-${theme} fixed inset-0 z-[100] pd-grid-bg bg-[var(--surface-workspace)] text-[var(--text-primary)]`
    : 'flex-1 min-h-0 w-full pd-grid-bg bg-[var(--surface-workspace)] text-[var(--text-primary)]';

  return (
    <div
      data-testid="module-splash"
      data-module={module}
      role="status"
      aria-live="polite"
      aria-label={`${content.title}: ${line1}`}
      className={`${containerClasses} flex select-none flex-col items-center justify-center px-6 text-center ${className}`}
    >
      <div className="mb-5 rounded-2xl shadow-[0_0_32px_rgba(16,185,129,0.12)]">
        <BrandLogo size="lg" withBadge />
      </div>

      <h1 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
        {content.title}
      </h1>

      <div
        className="mt-5 h-0.5 w-[180px] overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
        aria-hidden="true"
      >
        <div className="module-splash-indicator h-full w-14 rounded-full bg-emerald-500" />
      </div>

      <div className="mt-3 flex max-w-[420px] flex-col items-center gap-1">
        <p className="font-mono text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          {line1}
        </p>
        {line2 && (
          <p className="font-mono text-xs leading-relaxed text-zinc-400 dark:text-zinc-500">
            {line2}
          </p>
        )}
      </div>
    </div>
  );
}

export default ModuleSplashScreen;
