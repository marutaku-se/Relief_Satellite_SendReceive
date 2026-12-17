import type { ReactNode } from 'react';

export type NavSection = 'export' | 'touyu-order' | 'settings';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  isOpen: boolean;
}

interface NavItem {
  id: NavSection;
  label: string;
  icon: ReactNode;
}

const MAIN_NAV_ITEMS: NavItem[] = [
  {
    id: 'export',
    label: 'データ作成',
    icon: (
      <svg
        className="h-5 w-5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M12 18v-6" />
        <path d="M9 15l3 3 3-3" />
      </svg>
    ),
  },
  {
    id: 'touyu-order',
    label: '灯油注文受付',
    icon: (
      <svg
        className="h-5 w-5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 2c1.5 3.2 5 5.4 5 9.5a5 5 0 0 1-10 0c0-2 1-3.8 2.2-5.1.4 1.3 1.4 2.1 2.3 2.1-.6-2.2-.3-4.5.5-6.5z" />
      </svg>
    ),
  },
];

const BOTTOM_NAV_ITEMS: NavItem[] = [
  {
    id: 'settings',
    label: 'SQL Server設定',
    icon: (
      <svg
        className="h-5 w-5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <ellipse cx="12" cy="5" rx="8" ry="3" />
        <path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5" />
        <path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" />
      </svg>
    ),
  },
];

export function Sidebar({ activeSection, onSelectSection, isOpen }: SidebarProps) {
  const renderNavButton = (item: NavItem) => {
    const isActive = activeSection === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onSelectSection(item.id)}
        aria-current={isActive ? 'page' : undefined}
        title={!isOpen ? item.label : undefined}
        className={`flex w-full cursor-pointer items-center overflow-hidden rounded-lg px-[14px] py-2.5 text-left text-[13.5px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-400 ${
          isOpen ? 'gap-3' : 'gap-0'
        } ${
          isActive
            ? 'bg-blue-700 font-bold text-white shadow-xs'
            : 'font-medium text-slate-300 hover:bg-slate-800 hover:text-white'
        }`}
      >
        {item.icon}
        <span
          className={`truncate whitespace-nowrap transition-[max-width,opacity] duration-200 ease-in-out ${
            isOpen ? 'max-w-[180px] opacity-100' : 'max-w-0 opacity-0'
          }`}
        >
          {item.label}
        </span>
      </button>
    );
  };

  return (
    <aside
      id="app-sidebar"
      aria-label="メインナビゲーション"
      className={`flex shrink-0 flex-col overflow-hidden border-r border-slate-800 bg-slate-900 text-slate-200 transition-[width] duration-200 ease-in-out ${
        isOpen ? 'w-[260px]' : 'w-16'
      }`}
    >
      <div className="shrink-0 px-4 pt-3 pb-1.5">
        <span
          className={`block overflow-hidden text-[11px] font-semibold tracking-wider whitespace-nowrap text-slate-400 transition-opacity duration-150 ${
            isOpen ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden={!isOpen}
        >
          メインメニュー
        </span>
      </div>
      <nav className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-2 py-1">
          {MAIN_NAV_ITEMS.map(renderNavButton)}
        </div>
        <div className="shrink-0 border-t border-slate-800 px-2 py-2">
          {BOTTOM_NAV_ITEMS.map(renderNavButton)}
        </div>
      </nav>
    </aside>
  );
}
