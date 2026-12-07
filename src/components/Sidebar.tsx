import { useState } from 'react';
import {
  LayoutDashboard, Target, Network, FlaskConical, ShieldAlert, Lightbulb,
  FileSearch, Settings, Sun, Moon, GitCompare, PanelLeftClose,
  PanelLeftOpen, Menu, X,
} from 'lucide-react';
import { useFinancial } from '@/context/FinancialContext';

export type PageId =
  | 'overview'
  | 'goals'
  | 'twin'
  | 'whatif'
  | 'stress'
  | 'insights'
  | 'autopsy'
  | 'settings'
  | 'decision';

interface SidebarProps {
  current: PageId;
  onNavigate: (page: PageId) => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

const navGroups: {
  title: string;
  items: { id: PageId; label: string; shortLabel: string; icon: typeof LayoutDashboard }[];
}[] = [
  {
    title: 'Command',
    items: [
      { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard },
      { id: 'twin', label: 'Financial Twin', shortLabel: 'Twin', icon: Network },
      { id: 'goals', label: 'Goals & Capital', shortLabel: 'Goals', icon: Target },
    ],
  },
  {
    title: 'Simulation',
    items: [
      { id: 'whatif', label: 'What-If Lab', shortLabel: 'What-If', icon: FlaskConical },
      { id: 'decision', label: 'Decision Lab', shortLabel: 'Decision', icon: GitCompare },
      { id: 'stress', label: 'Stress Test', shortLabel: 'Stress', icon: ShieldAlert },
    ],
  },
  {
    title: 'Intelligence',
    items: [
      { id: 'insights', label: 'Insights', shortLabel: 'Insights', icon: Lightbulb },
      { id: 'autopsy', label: 'Financial Autopsy', shortLabel: 'Autopsy', icon: FileSearch },
      { id: 'settings', label: 'Ledger & Settings', shortLabel: 'Settings', icon: Settings },
    ],
  },
];

const allItems = navGroups.flatMap((group) => group.items);
const mobileItems = allItems.filter((item) =>
  ['overview', 'twin', 'goals', 'whatif'].includes(item.id),
);

export function Sidebar({ current, onNavigate, theme = 'light', onToggleTheme }: SidebarProps) {
  const { financialMetrics, apiError } = useFinancial();
  const [collapsed, setCollapsed] = useState(false);

  const profileComplete =
    financialMetrics.monthly_income !== null &&
    financialMetrics.monthly_expenses !== null &&
    financialMetrics.cash_balances !== null &&
    financialMetrics.total_assets !== null &&
    financialMetrics.total_liabilities !== null;
  const statusLabel = apiError
    ? 'API Offline'
    : profileComplete
      ? 'Twin Verified'
      : 'Data Incomplete';
  const statusColor = apiError
    ? 'bg-rose-400 text-rose-400'
    : profileComplete
      ? 'bg-emerald-400 text-emerald-400'
      : 'bg-amber-400 text-amber-400';
  const isDark = theme === 'dark';

  return (
    <aside
      className={`hidden lg:flex flex-col shrink-0 sidebar-glass h-screen sticky top-0 z-40 transition-all duration-300 ${
        collapsed ? 'w-[84px]' : 'w-[272px]'
      }`}
    >
      <div className="px-4 pt-5 pb-4 flex items-center justify-between gap-2 border-b border-sand-200/60 dark:border-obsidian-700/60">
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="flex items-center gap-3 min-w-0 text-left"
          aria-label="FinTwin overview"
        >
          <div className="brand-mark shrink-0">
            <span className="text-white font-bold text-base tracking-tight">F</span>
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-sm font-bold text-ink-900 dark:text-white tracking-tight flex items-center gap-1.5">
                FinTwin
                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-700 dark:text-violet-300">
                  PRO
                </span>
              </div>
              <div className="text-2xs text-sand-500 truncate">Financial Intelligence</div>
            </div>
          )}
        </button>
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          className="icon-button shrink-0"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
        >
          {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto" aria-label="Main navigation">
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            {!collapsed && <div className="label px-3 mb-2">{group.title}</div>}
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = current === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center ${collapsed ? 'justify-center px-2' : 'gap-3 px-3.5'} py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    active
                      ? 'nav-item-active font-semibold'
                      : 'text-sand-600 dark:text-sand-400 hover:bg-violet-500/10 hover:text-ink-900 dark:hover:text-white'
                  }`}
                >
                  <Icon size={17} strokeWidth={active ? 2.2 : 1.8} className="shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-3.5 border-t border-sand-200/60 dark:border-obsidian-700/60 space-y-3">
        {!collapsed ? (
          <div className="glass-inner p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="label">Model Integrity</span>
              <span className={`status-dot ${statusColor}`} />
            </div>
            <div className="text-xs font-semibold text-ink-900 dark:text-white mt-1.5">{statusLabel}</div>
            <p className="text-2xs text-sand-500 mt-1 leading-relaxed">
              {profileComplete
                ? 'Core balance sheet and cash-flow records are confirmed.'
                : 'Confirm remaining records in Ledger & Settings.'}
            </p>
          </div>
        ) : (
          <div className="flex justify-center py-1" title={statusLabel}>
            <span className={`status-dot ${statusColor}`} />
          </div>
        )}
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-end'} gap-2`}>
          <button
            type="button"
            onClick={onToggleTheme}
            className="icon-button"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>
    </aside>
  );
}

export function MobileNav({ current, onNavigate, theme = 'light', onToggleTheme }: SidebarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navigate = (page: PageId) => {
    onNavigate(page);
    setDrawerOpen(false);
  };

  return (
    <>
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-[60] bg-slate-950/60 backdrop-blur-sm animate-fade-in"
          onClick={() => setDrawerOpen(false)}
        >
          <section
            className="absolute bottom-20 left-3 right-3 panel-elevated p-4 space-y-3"
            role="dialog"
            aria-modal="true"
            aria-label="All FinTwin workspaces"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-sand-200/70 dark:border-obsidian-700/70">
              <span className="text-xs font-semibold uppercase tracking-wider text-sand-500">All workspaces</span>
              <button type="button" onClick={() => setDrawerOpen(false)} className="icon-button" aria-label="Close navigation menu">
                <X size={16} />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {allItems.map((item) => {
                const Icon = item.icon;
                const active = current === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl text-center transition-all ${
                      active ? 'nav-item-active font-semibold' : 'glass-inner text-sand-600 dark:text-sand-300'
                    }`}
                  >
                    <Icon size={18} />
                    <span className="text-2xs leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="pt-2 border-t border-sand-200/70 dark:border-obsidian-700/70 flex justify-between items-center">
              <span className="text-xs text-sand-500">Appearance</span>
              <button type="button" onClick={onToggleTheme} className="btn-secondary text-xs py-1.5 px-3">
                {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                {theme === 'dark' ? 'Light mode' : 'Dark mode'}
              </button>
            </div>
          </section>
        </div>
      )}

      <nav className="lg:hidden mobile-nav fixed bottom-0 left-0 right-0 z-50 px-2 py-1.5 flex items-center justify-around" aria-label="Mobile navigation">
        {mobileItems.map((item) => {
          const Icon = item.icon;
          const active = current === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl transition-colors ${
                active ? 'text-violet-700 dark:text-violet-300 font-semibold' : 'text-sand-500'
              }`}
            >
              <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
              <span className="text-2xs">{item.shortLabel}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen((open) => !open)}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl transition-colors ${drawerOpen ? 'text-violet-700 dark:text-violet-300 font-semibold' : 'text-sand-500'}`}
          aria-expanded={drawerOpen}
          aria-label="Open all workspaces"
        >
          <Menu size={18} />
          <span className="text-2xs">More</span>
        </button>
      </nav>
    </>
  );
}
