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
      className={`hidden lg:flex items-center gap-0.5 p-0.5 rounded-lg border border-[var(--border-app)] bg-[var(--surface-inset)] shrink-0 ${className}`}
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
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11.5px] font-semibold transition-colors select-none ${
              isActive
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-strong)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/60 border border-transparent cursor-pointer disabled:opacity-40 disabled:cursor-default'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'opacity-70'}`} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
