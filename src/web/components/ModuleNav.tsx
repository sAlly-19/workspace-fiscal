import { FileText, TrendingDown, Radar } from 'lucide-react';

export type ModuleNavKey = 'nfview' | 'depreciation' | 'buscador';

export interface ModuleNavProps {
  active: ModuleNavKey;
  onNavigateNfView?: () => void;
  onNavigateDepreciation?: () => void;
  onNavigateBuscador?: () => void;
  className?: string;
}

const ITEMS: Array<{
  key: ModuleNavKey;
  label: string;
  icon: typeof FileText;
}> = [
  { key: 'nfview', label: 'NF View', icon: FileText },
  { key: 'depreciation', label: 'Depreciação', icon: TrendingDown },
  { key: 'buscador', label: 'Buscador NF', icon: Radar },
];

export function ModuleNav({
  active,
  onNavigateNfView,
  onNavigateDepreciation,
  onNavigateBuscador,
  className = '',
}: ModuleNavProps) {
  const handlers: Record<ModuleNavKey, (() => void) | undefined> = {
    nfview: onNavigateNfView,
    depreciation: onNavigateDepreciation,
    buscador: onNavigateBuscador,
  };

  return (
    <nav
      aria-label="Módulos do Workspace Fiscal"
      className={`grid grid-cols-3 items-center gap-0.5 rounded-lg border border-[var(--border-app)] bg-[var(--surface-inset)] p-0.5 shrink-0 ${className}`}
    >
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = active === item.key;
        const handler = handlers[item.key];
        return (
          <button
            key={item.key}
            type="button"
            onClick={handler}
            disabled={!handler && !isActive}
            aria-current={isActive ? 'page' : undefined}
            className={`flex h-7 w-[108px] items-center justify-center gap-1.5 rounded-md border px-2 text-[11.5px] font-semibold transition-colors select-none ${
              isActive
                ? 'border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                : 'border-transparent text-[var(--text-secondary)] hover:border-transparent hover:bg-[var(--bg-card)]/60 hover:text-[var(--text-primary)] cursor-pointer disabled:opacity-40 disabled:cursor-default'
            }`}
          >
            <Icon
              className={`w-3.5 h-3.5 shrink-0 ${
                isActive ? 'text-[var(--primary)]' : 'opacity-70'
              }`}
            />
            <span className="whitespace-nowrap">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
