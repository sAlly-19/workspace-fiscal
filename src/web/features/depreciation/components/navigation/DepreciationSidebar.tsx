import React from 'react';
import { Home, Package, Building2, Tag, BarChart3 } from 'lucide-react';

export type DepreciationTab = 'dashboard' | 'assets' | 'companies' | 'categories';

export interface DepreciationSidebarProps {
  tab: DepreciationTab;
  onSelectTab: (tab: DepreciationTab) => void;
  isLight: boolean;
}

export function DepreciationSidebar({
  tab,
  onSelectTab,
  isLight,
}: DepreciationSidebarProps) {
  return (
    <aside className={`w-[200px] border-r flex flex-col shrink-0 ${isLight ? 'bg-[#fafafa] border-[#e4e4e7]' : 'bg-[#111114] border-[#27272a]'}`}>
      <nav className="flex-1 p-2.5 space-y-0.5">
        {[
          { id: 'dashboard' as const, label: 'Início', icon: Home },
          { id: 'assets' as const, label: 'Bens', icon: Package },
          { id: 'companies' as const, label: 'Empresas', icon: Building2 },
          { id: 'categories' as const, label: 'Categorias', icon: Tag },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => onSelectTab(item.id)}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
              tab === item.id
                ? isLight
                  ? 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20'
                  : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                : isLight
                  ? 'text-[#52525b] hover:bg-white hover:text-[#09090b] border border-transparent'
                  : 'text-[#a1a1aa] hover:bg-[#18181b] hover:text-white border border-transparent'
            }`}
          >
            <item.icon className="w-3.5 h-3.5 shrink-0" /> {item.label}
          </button>
        ))}
      </nav>
      <div className={`p-3 border-t text-[10.5px] leading-relaxed ${isLight ? 'border-[#e4e4e7] text-[#71717a]' : 'border-[#27272a] text-[#71717a]'}`}>
        <div className="flex items-center gap-1.5">
          <BarChart3 className="w-3 h-3 shrink-0" /> Depreciação proporcional
        </div>
        <div className="mt-1">Cálculo em centavos · CSV UTF-8</div>
      </div>
    </aside>
  );
}
